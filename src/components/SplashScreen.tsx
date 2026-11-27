import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const SPLASH_GREETINGS = [
  'Welcome, Farmer Friend! 🌱',
  'ನಮಸ್ಕಾರ ರೈತ ಮಿತ್ರ! 🌱',
  'வணக்கம் விவசாய நண்பரே! 🌱',
  'नमस्ते किसान मित्र! 🙏',
];

interface SplashScreenProps {
  onDone: () => void;
}

export function SplashScreen({ onDone }: SplashScreenProps) {
  const [greetingIndex, setGreetingIndex] = useState(0);

  useEffect(() => {
    const cycleTimer = window.setInterval(() => {
      setGreetingIndex((prev) => (prev + 1) % SPLASH_GREETINGS.length);
    }, 430);

    const doneTimer = window.setTimeout(() => {
      onDone();
    }, 1800);

    return () => {
      window.clearInterval(cycleTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1B4332] px-6 text-white"
      role="status"
      aria-live="polite"
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center text-center"
      >
        <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-3xl bg-white/10 ring-1 ring-white/20 shadow-lg">
          <svg
            viewBox="0 0 64 64"
            className="h-14 w-14"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M14 50C14 47.5 22 45 32 45C42 45 50 47.5 50 50"
              stroke="#A7F3D0"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <motion.path
              d="M32 46V24"
              stroke="#6EE7B7"
              strokeWidth="4"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7 }}
            />
            <motion.path
              d="M32 30C22 30 16 23 16 14C25 14 32 20 32 30Z"
              fill="#34D399"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            />
            <motion.path
              d="M32 26C42 26 48 19 48 10C39 10 32 16 32 26Z"
              fill="#A7F3D0"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.35 }}
            />
          </svg>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          PaudhaMitra
        </h1>

        <div className="mt-3 flex h-8 items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={greetingIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="text-base font-medium text-emerald-100 sm:text-lg"
            >
              {SPLASH_GREETINGS[greetingIndex]}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="mt-6 h-1.5 w-56 overflow-hidden rounded-full bg-white/15">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.75, ease: 'linear' }}
            style={{ transformOrigin: 'left' }}
            className="h-full w-full rounded-full bg-emerald-300"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
