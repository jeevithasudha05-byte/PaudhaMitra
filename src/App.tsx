import { useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { SplashScreen } from './components/SplashScreen';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import {
  DiagnosticUploadCard,
  type SelectedPhotoState,
} from './components/DiagnosticUploadCard';
import { DiagnosisResultCard } from './components/DiagnosisResultCard';
import { HistoryAndFooter } from './components/HistoryAndFooter';
import { FarmerChatbot } from './components/FarmerChatbot';
import { UI_STRINGS } from './i18n';
import type { DiagnosisResult, Language } from './types';

const HISTORY_STORAGE_KEY = 'paudhamitra_scan_history_v1';
const LANG_STORAGE_KEY = 'paudhamitra_language_v1';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'kn' || saved === 'ta' || saved === 'hi') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'en';
  });

  const [selectedPhoto, setSelectedPhoto] = useState<SelectedPhotoState | null>(null);
  const [notes, setNotes] = useState('');
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [gateMessage, setGateMessage] = useState<string | null>(null);
  const [canRetry, setCanRetry] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);

  const [history, setHistory] = useState<DiagnosisResult[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as DiagnosisResult[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore
    }
    document.documentElement.lang = language;
  }, [language]);

  const handleSelectLanguage = (lang: Language) => {
    setLanguage(lang);
    setErrorMessage(null);
    setGateMessage(null);
    setCanRetry(false);
  };

  const handleStartCheck = () => {
    const el = document.getElementById('diagnostic-upload-card');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDiagnose = async () => {
    const t = UI_STRINGS[language];
    if (!selectedPhoto) {
      setErrorMessage(t.uploadPromptError);
      setGateMessage(null);
      setCanRetry(false);
      return;
    }

    setErrorMessage(null);
    setGateMessage(null);
    setCanRetry(false);
    setIsDiagnosing(true);

    try {
      const res = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: selectedPhoto.base64,
          mimeType: selectedPhoto.mimeType,
          language,
          notes,
          presetId: selectedPhoto.presetId,
        }),
      });

      if (!res.ok) {
        throw new Error(`Diagnosis failed with status ${res.status}`);
      }

      const payload = (await res.json()) as
        | { gated: true; gateMessage: string }
        | ({ gated?: false } & Omit<DiagnosisResult, 'id' | 'timestamp'>);

      if ('gated' in payload && payload.gated) {
        setGateMessage(payload.gateMessage);
        return;
      }

      const completeResult: DiagnosisResult = {
        ...(payload as Omit<DiagnosisResult, 'id' | 'timestamp'>),
        id: `scan_${Date.now()}`,
        timestamp: Date.now(),
        thumbnailDataUrl: selectedPhoto.thumbnailDataUrl,
      };

      setDiagnosis(completeResult);

      setHistory((prev) => {
        const next = [completeResult, ...prev].slice(0, 10);
        try {
          localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore quota error
        }
        return next;
      });

      window.setTimeout(() => {
        const resEl = document.getElementById('diagnosis-result-card');
        resEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } catch {
      setErrorMessage(t.diagnosisError);
      setCanRetry(true);
    } finally {
      setIsDiagnosing(false);
    }
  };

  const handleSelectHistoryItem = (item: DiagnosisResult) => {
    setDiagnosis(item);
    window.setTimeout(() => {
      const resEl = document.getElementById('diagnosis-result-card');
      resEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAF7] text-[#143D29]">
      <AnimatePresence>
        {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
      </AnimatePresence>

      <Header language={language} onSelectLanguage={handleSelectLanguage} />

      <main className="mx-auto w-full max-w-3xl space-y-5 px-4 pt-4 pb-24">
        <HeroSection
          language={language}
          onSelectLanguage={handleSelectLanguage}
          onStartCheck={handleStartCheck}
        />

        <DiagnosticUploadCard
          language={language}
          selectedPhoto={selectedPhoto}
          onSelectPhoto={(photo) => {
            setSelectedPhoto(photo);
            setErrorMessage(null);
            setGateMessage(null);
            setCanRetry(false);
          }}
          notes={notes}
          onChangeNotes={setNotes}
          isDiagnosing={isDiagnosing}
          errorMessage={errorMessage}
          gateMessage={gateMessage}
          canRetry={canRetry}
          onDiagnose={() => void handleDiagnose()}
        />

        {diagnosis && <DiagnosisResultCard language={language} result={diagnosis} />}

        <HistoryAndFooter
          language={language}
          history={history}
          onSelectHistoryItem={handleSelectHistoryItem}
          onClearHistory={handleClearHistory}
        />
      </main>

      <FarmerChatbot language={language} diagnosisContext={diagnosis} />
    </div>
  );
}
