import { SPEECH_LANG_MAP } from '../i18n';
import type { Language } from '../types';

export interface SpeakCallbacks {
  onLoading?: () => void;
  onStart?: () => void;
  onEnd?: () => void;
}

const MAX_TTS_CACHE_ENTRIES = 20;
const ttsAudioCache = new Map<string, { audioBase64: string; mimeType: string }>();

let playbackToken = 0;
let activeAbortController: AbortController | null = null;
let activeAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;

function cleanupActiveAudio(): void {
  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    try {
      activeAudio.pause();
      activeAudio.src = '';
    } catch {
      // ignore
    }
    activeAudio = null;
  }
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binaryStr = atob(base64);
  const len = binaryStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

function pickWarmMaleVoice(voices: SpeechSynthesisVoice[], langCode: string): SpeechSynthesisVoice | null {
  const prefix = langCode.split('-')[0].toLowerCase();
  const exactMatches = voices.filter((v) => v.lang.toLowerCase() === langCode.toLowerCase());
  const prefixMatches = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  const pool = exactMatches.length > 0 ? exactMatches : prefixMatches;

  if (pool.length === 0) return null;

  const maleKeywords = ['male', 'rishi', 'prabhat', 'madhur', 'valluvar', 'gagan', 'ravi', 'hemant', 'daniel'];
  const preferredMale = pool.find((v) =>
    maleKeywords.some((kw) => v.name.toLowerCase().includes(kw))
  );
  if (preferredMale) return preferredMale;

  const nonFemale = pool.find(
    (v) => !['female', 'kalpana', 'heera', 'swara', 'sapna', 'pallavi', 'kanya', 'lekha', 'veena'].some((kw) =>
      v.name.toLowerCase().includes(kw)
    )
  );
  return nonFemale ?? pool[0];
}

function speakWithBrowserFallback(
  text: string,
  language: Language,
  token: number,
  callbacks?: SpeakCallbacks
): void {
  if (token !== playbackToken) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
    if (token === playbackToken) callbacks?.onEnd?.();
    return;
  }

  const synth = window.speechSynthesis;
  synth.cancel();

  const targetLang = SPEECH_LANG_MAP[language];
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = targetLang;
  utterance.pitch = 0.92;
  utterance.rate = 0.94;

  const voices = synth.getVoices();
  const selectedVoice = pickWarmMaleVoice(voices, targetLang);
  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  utterance.onstart = () => {
    if (token === playbackToken) callbacks?.onStart?.();
  };
  utterance.onend = () => {
    if (token === playbackToken) callbacks?.onEnd?.();
  };
  utterance.onerror = () => {
    if (token === playbackToken) callbacks?.onEnd?.();
  };

  synth.speak(utterance);
}

export function stopSpeaking(): void {
  playbackToken += 1;
  if (activeAbortController) {
    activeAbortController.abort();
    activeAbortController = null;
  }
  cleanupActiveAudio();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function speakText(
  text: string,
  language: Language,
  callbacks?: SpeakCallbacks
): Promise<void> {
  stopSpeaking();
  const myToken = playbackToken;
  const trimmed = text.trim();

  if (!trimmed) {
    callbacks?.onEnd?.();
    return;
  }

  const cacheKey = `${language}::${trimmed}`;
  let cached = ttsAudioCache.get(cacheKey);

  if (!cached) {
    callbacks?.onLoading?.();
    const controller = new AbortController();
    activeAbortController = controller;

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmed, language }),
        signal: controller.signal,
      });

      if (myToken !== playbackToken) return;

      if (!res.ok) {
        throw new Error(`TTS HTTP ${res.status}`);
      }

      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (!data.audioBase64) {
        throw new Error('Missing audioBase64');
      }

      cached = {
        audioBase64: data.audioBase64,
        mimeType: data.mimeType || 'audio/wav',
      };

      if (ttsAudioCache.size >= MAX_TTS_CACHE_ENTRIES) {
        const oldestKey = ttsAudioCache.keys().next().value;
        if (oldestKey) ttsAudioCache.delete(oldestKey);
      }
      ttsAudioCache.set(cacheKey, cached);
    } catch (err) {
      if (activeAbortController === controller) {
        activeAbortController = null;
      }
      if (myToken !== playbackToken || (err instanceof Error && err.name === 'AbortError')) {
        return;
      }
      // Graceful fallback to browser speechSynthesis only when /api/tts fails
      speakWithBrowserFallback(trimmed, language, myToken, callbacks);
      return;
    } finally {
      if (activeAbortController === controller) {
        activeAbortController = null;
      }
    }
  }

  if (myToken !== playbackToken) return;

  try {
    const blob = base64ToBlob(cached.audioBase64, cached.mimeType);
    const objectUrl = URL.createObjectURL(blob);
    const audio = new Audio(objectUrl);

    activeObjectUrl = objectUrl;
    activeAudio = audio;

    audio.onended = () => {
      if (activeAudio === audio) {
        cleanupActiveAudio();
      }
      if (myToken === playbackToken) {
        callbacks?.onEnd?.();
      }
    };

    audio.onerror = () => {
      if (activeAudio === audio) {
        cleanupActiveAudio();
      }
      if (myToken === playbackToken) {
        callbacks?.onEnd?.();
      }
    };

    await audio.play();
    if (myToken !== playbackToken) {
      if (activeAudio === audio) {
        cleanupActiveAudio();
      }
      return;
    }
    callbacks?.onStart?.();
  } catch {
    cleanupActiveAudio();
    if (myToken === playbackToken) {
      callbacks?.onEnd?.();
    }
  }
}

export async function compressImageFile(
  file: Blob,
  maxDim = 1150,
  quality = 0.85
): Promise<{ dataUrl: string; base64: string; mimeType: string; thumbnailDataUrl: string }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to load image'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const base64 = dataUrl.split(',')[1] ?? '';

    const thumbScale = Math.min(1, 240 / Math.max(img.width, img.height));
    const thumbCanvas = document.createElement('canvas');
    thumbCanvas.width = Math.max(1, Math.round(img.width * thumbScale));
    thumbCanvas.height = Math.max(1, Math.round(img.height * thumbScale));
    const thumbCtx = thumbCanvas.getContext('2d');
    thumbCtx?.drawImage(img, 0, 0, thumbCanvas.width, thumbCanvas.height);
    const thumbnailDataUrl = thumbCanvas.toDataURL('image/jpeg', 0.72);

    return {
      dataUrl,
      base64,
      mimeType: 'image/jpeg',
      thumbnailDataUrl,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function urlToCompressedImage(url: string) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Could not fetch sample photo');
  }
  const blob = await response.blob();
  return compressImageFile(blob);
}
