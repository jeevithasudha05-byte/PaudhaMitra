import { useEffect, useRef, useState } from 'react';
import { Loader2, Mic, RefreshCw, Send, Square, Volume2, VolumeX, X } from 'lucide-react';
import { SPEECH_LANG_MAP, UI_STRINGS } from '../i18n';
import type { ChatMessage, DiagnosisResult, Language } from '../types';
import { speakText, stopSpeaking } from '../utils/speech';

const FARMER_AVATAR_URL = '/src/assets/images/farmer_namaste_badge_1795758594422.jpg';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface FarmerChatbotProps {
  language: Language;
  diagnosisContext: DiagnosisResult | null;
}

export function FarmerChatbot({ language, diagnosisContext }: FarmerChatbotProps) {
  const t = UI_STRINGS[language];
  const [isOpen, setIsOpen] = useState(false);
  const [autoVoice, setAutoVoice] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [failedPrompt, setFailedPrompt] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [speechState, setSpeechState] = useState<{
    msgId: string;
    status: 'loading' | 'playing';
  } | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const isRecordingRef = useRef(false);
  const finalTranscriptRef = useRef('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  useEffect(() => {
    return () => {
      isRecordingRef.current = false;
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      stopSpeaking();
    };
  }, []);

  const sendMessage = async (rawText: string, isRetry = false) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    setChatError(null);
    setFailedPrompt(null);

    let nextHistory = messages;
    if (!isRetry) {
      const userMsg: ChatMessage = {
        id: `user_${Date.now()}`,
        role: 'user',
        text: trimmed,
        timestamp: Date.now(),
      };
      nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      setInputText('');
      finalTranscriptRef.current = '';
    }

    setIsSending(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language,
          diagnosisContext,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as { reply?: string };
      const replyText = data.reply?.trim();
      if (!replyText) {
        throw new Error('Empty reply');
      }

      const botMsg: ChatMessage = {
        id: `bot_${Date.now()}`,
        role: 'model',
        text: replyText,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, botMsg]);

      if (autoVoice) {
        void speakText(replyText, language, {
          onLoading: () => setSpeechState({ msgId: botMsg.id, status: 'loading' }),
          onStart: () => setSpeechState({ msgId: botMsg.id, status: 'playing' }),
          onEnd: () => setSpeechState(null),
        });
      }
    } catch {
      setChatError(t.chatNetworkError);
      setFailedPrompt(trimmed);
    } finally {
      setIsSending(false);
    }
  };

  const startContinuousRecording = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setInputText((prev) => (prev ? prev : t.voiceUnsupported));
      return;
    }

    stopSpeaking();
    setSpeechState(null);

    finalTranscriptRef.current = inputText.trim();
    isRecordingRef.current = true;
    setIsRecording(true);

    const createAndStart = () => {
      if (!isRecordingRef.current) return;
      const recognition = new SpeechRec();
      recognition.lang = SPEECH_LANG_MAP[language];
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        let newFinals = '';
        let interim = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            newFinals += `${transcript} `;
          } else {
            interim += transcript;
          }
        }

        if (newFinals.trim()) {
          finalTranscriptRef.current = `${finalTranscriptRef.current} ${newFinals}`.trim();
        }

        const combined = `${finalTranscriptRef.current} ${interim}`.trim();
        setInputText(combined);
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          isRecordingRef.current = false;
          setIsRecording(false);
        }
      };

      recognition.onend = () => {
        if (isRecordingRef.current) {
          try {
            createAndStart();
          } catch {
            // Retry shortly on mobile Chrome pause timeout
            window.setTimeout(() => {
              if (isRecordingRef.current) {
                try {
                  createAndStart();
                } catch {
                  isRecordingRef.current = false;
                  setIsRecording(false);
                }
              }
            }, 120);
          }
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch {
        isRecordingRef.current = false;
        setIsRecording(false);
      }
    };

    createAndStart();
  };

  const stopAndSendRecording = () => {
    isRecordingRef.current = false;
    setIsRecording(false);
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }

    const accumulated = (inputText || finalTranscriptRef.current).trim();
    if (accumulated) {
      void sendMessage(accumulated);
    }
  };

  const handleToggleReplay = (msg: ChatMessage) => {
    if (speechState?.msgId === msg.id) {
      stopSpeaking();
      setSpeechState(null);
      return;
    }
    void speakText(msg.text, language, {
      onLoading: () => setSpeechState({ msgId: msg.id, status: 'loading' }),
      onStart: () => setSpeechState({ msgId: msg.id, status: 'playing' }),
      onEnd: () => setSpeechState(null),
    });
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={t.chatBadgeLabel}
          className="fixed right-4 bottom-4 z-40 flex min-h-[52px] items-center gap-2.5 rounded-full border border-emerald-300/40 bg-[#1B4332] py-1.5 pr-4 pl-1.5 text-white shadow-lg transition-transform hover:bg-[#143D29] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
        >
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-amber-200/70 bg-amber-50">
            {!avatarFailed ? (
              <img
                src={FARMER_AVATAR_URL}
                alt="Namaste Indian farmer"
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-lg">🙏</div>
            )}
          </div>
          <span className="text-sm font-bold whitespace-nowrap">
            🙏 {t.chatBadgeLabel}
          </span>
        </button>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-label={t.chatHeaderTitle}
          className="fixed inset-x-3 bottom-3 z-50 flex max-h-[82vh] flex-col overflow-hidden rounded-2xl border border-emerald-900/20 bg-white shadow-2xl sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-[400px]"
        >
          {/* Chat Header */}
          <div className="flex items-center justify-between gap-2 bg-[#1B4332] px-4 py-3 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-amber-200/60 bg-amber-50">
                {!avatarFailed ? (
                  <img
                    src={FARMER_AVATAR_URL}
                    alt="Namaste Farmer Advisor"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-lg">🙏</div>
                )}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-extrabold">{t.chatHeaderTitle}</h2>
                <p className="truncate text-[11px] text-emerald-100">{t.chatHeaderSubtitle}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const next = !autoVoice;
                  setAutoVoice(next);
                  if (!next) {
                    stopSpeaking();
                    setSpeechState(null);
                  }
                }}
                aria-pressed={autoVoice}
                className={`inline-flex min-h-[34px] items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  autoVoice
                    ? 'bg-emerald-300 text-[#143D29]'
                    : 'bg-white/15 text-emerald-100 hover:bg-white/25'
                }`}
              >
                {autoVoice ? (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{autoVoice ? t.chatAutoVoiceOn : t.chatAutoVoiceOff}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  isRecordingRef.current = false;
                  setIsRecording(false);
                  try {
                    recognitionRef.current?.stop();
                  } catch {
                    // ignore
                  }
                  stopSpeaking();
                  setSpeechState(null);
                  setIsOpen(false);
                }}
                aria-label="Close chat"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Active Diagnosis Context Strip */}
          {diagnosisContext && (
            <div className="border-b border-emerald-900/10 bg-[#F4FBF7] px-3.5 py-2 text-xs font-medium text-[#143D29]">
              <span className="font-bold">{t.chatActiveContextPrefix}: </span>
              <span>
                {diagnosisContext.cropOrSampleName} — {diagnosisContext.issueName}
              </span>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAFDFB] p-3.5">
            <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-emerald-900/10 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#143D29] shadow-xs">
              <p>{t.chatWelcomeMessage}</p>
              <button
                type="button"
                onClick={() =>
                  handleToggleReplay({
                    id: 'welcome',
                    role: 'model',
                    text: t.chatWelcomeMessage,
                    timestamp: 0,
                  })
                }
                className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-[#1B4332] hover:underline"
              >
                {speechState?.msgId === 'welcome' && speechState.status === 'loading' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : speechState?.msgId === 'welcome' && speechState.status === 'playing' ? (
                  <VolumeX className="h-3.5 w-3.5 text-rose-700" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {speechState?.msgId === 'welcome'
                    ? speechState.status === 'loading'
                      ? t.generatingVoiceBtn
                      : t.stopListenBtn
                    : t.chatReplayBtn}
                </span>
              </button>
            </div>

            {/* 3 Quick Question Chips */}
            {messages.length === 0 && (
              <div className="flex flex-wrap gap-1.5">
                {t.chatQuickQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="rounded-xl border border-emerald-900/15 bg-white px-3 py-1.5 text-left text-xs font-semibold text-[#143D29] transition-colors hover:bg-[#E6F4EA]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      isUser
                        ? 'rounded-tr-sm bg-[#1B4332] text-white'
                        : 'rounded-tl-sm border border-emerald-900/10 bg-white text-[#143D29] shadow-xs'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {!isUser && (
                      <button
                        type="button"
                        onClick={() => handleToggleReplay(msg)}
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-[#1B4332] hover:underline"
                      >
                        {speechState?.msgId === msg.id && speechState.status === 'loading' ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : speechState?.msgId === msg.id && speechState.status === 'playing' ? (
                          <VolumeX className="h-3.5 w-3.5 text-rose-700" aria-hidden="true" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {speechState?.msgId === msg.id
                            ? speechState.status === 'loading'
                              ? t.generatingVoiceBtn
                              : t.stopListenBtn
                            : t.chatReplayBtn}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-emerald-900/10 bg-white px-3.5 py-2 text-xs font-semibold text-[#143D29]/75">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1B4332]" aria-hidden="true" />
                  <span>{t.chatSendingText}</span>
                </div>
              </div>
            )}

            {chatError && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
              >
                <span>{t.chatNetworkError}</span>
                {failedPrompt && (
                  <button
                    type="button"
                    disabled={isSending}
                    onClick={() => void sendMessage(failedPrompt, true)}
                    className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg bg-rose-700 px-2.5 py-1 text-xs font-bold text-white hover:bg-rose-800 disabled:opacity-60"
                  >
                    <RefreshCw className="h-3 w-3" aria-hidden="true" />
                    <span>{t.retryBtn}</span>
                  </button>
                )}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Continuous Recording Banner */}
          {isRecording && (
            <div className="flex items-center justify-between gap-2 border-t border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800">
              <span className="truncate">{t.chatRecordingBanner}</span>
              <button
                type="button"
                onClick={stopAndSendRecording}
                className="inline-flex min-h-[34px] shrink-0 animate-pulse items-center gap-1 rounded-lg bg-rose-600 px-3 py-1 text-xs font-bold text-white shadow-sm hover:bg-rose-700"
              >
                <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                <span>{t.chatStopSendBtn}</span>
              </button>
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (isRecording) {
                stopAndSendRecording();
              } else {
                void sendMessage(inputText);
              }
            }}
            className="flex items-center gap-2 border-t border-emerald-900/12 bg-white p-2.5"
          >
            {!isRecording ? (
              <button
                type="button"
                onClick={startContinuousRecording}
                aria-label="Start voice message"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-900/15 bg-[#F4FBF7] text-[#1B4332] transition-colors hover:bg-emerald-100"
              >
                <Mic className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={stopAndSendRecording}
                aria-label={t.chatStopSendBtn}
                className="flex h-11 shrink-0 animate-pulse items-center gap-1 rounded-xl bg-rose-600 px-3 text-xs font-bold text-white shadow-sm hover:bg-rose-700"
              >
                <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>⏹</span>
              </button>
            )}

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={isRecording ? t.chatListeningPlaceholder : t.chatInputPlaceholder}
              className="h-11 min-w-0 flex-1 rounded-xl border border-emerald-900/15 bg-[#FAFDFB] px-3 text-sm text-[#143D29] placeholder:text-[#143D29]/45 focus:border-[#1B4332] focus:bg-white focus:outline-none"
            />

            <button
              type="submit"
              disabled={isSending || (!inputText.trim() && !isRecording)}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1B4332] text-white transition-colors hover:bg-[#143D29] disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
