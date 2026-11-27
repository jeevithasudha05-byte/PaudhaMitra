# 🌱 PaudhaMitra — Multilingual AI Crop, Plant & Soil Health Doctor

**PaudhaMitra** is a mobile-first, voice-first AI plant and soil health assistant built for Indian farmers, agricultural workers, and terrace gardeners across **Kannada (ಕನ್ನಡ)**, **Tamil (தமிழ்)**, **Hindi (हिन्दी)**, and **English**.

## 🚀 Key Features
- **4-Language UI & Voice Accessibility:** Complete dynamic localization across UI, voice input, and AI diagnosis.
- **Calibrated Multimodal Photo Gating (`gemini-decision-1`):** Evaluates uploaded photos in ~200ms with zero output tokens—rejecting blurry/non-agricultural images and classifying `leaf`, `stem`, or `soil` samples with calibrated confidence scores.
- **KVK-Aligned Agronomic Diagnosis (`gemini-4-hydrogen` + `gemini-3.5-flash-lite`):** Provides structured symptoms, Indian organic remedies (1500 ppm Neem oil, sour buttermilk/chhaas, Trichoderma), and a 7-day recovery checklist.
- **Human-in-the-Loop & Weather Safeguards:** Escalates low-confidence (`< 0.75`) or high-severity cases to the nearest **Krishi Vigyan Kendra (KVK)** agronomist via Google Maps GPS lookup, and checks live **Open-Meteo** weather to prevent spraying before rain.
- **Natural Indian Voice & 1-Tap WhatsApp Share (`gemini-3.8-flash-tts`):** Reads care plans aloud in natural Indian speech and formats plans for instant WhatsApp sharing.

## 🛠️ Tech Stack
- **AI Models:** `gemini-decision-1`, `gemini-4-hydrogen`, `gemini-3.5-flash-lite`, `gemini-3.8-flash-tts`, `gemini-nano-banana-2.1`
- **Frontend & Backend:** React, TypeScript, Tailwind CSS, Express/Node.js (`@google/genai`)
- **Deployment:** Google Cloud Run
