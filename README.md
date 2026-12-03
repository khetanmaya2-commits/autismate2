# AUTISMATE

**Tagline:** *Making Everyday Life More Accessible for Autistic People.*

AUTISMATE is a responsive, sensory-friendly web application and installable Progressive Web App (PWA) built with **HTML5, CSS3, and Vanilla JavaScript** (no frontend frameworks).

---

## Project Folder Structure

```text
autismate/
├── index.html                 # Main application shell & all screen landmarks
├── manifest.json              # PWA installability manifest
├── service-worker.js          # Offline caching service worker
├── README.md
├── css/
│   ├── themes.css             # Age-group themes, Colour Therapy & sensory modifiers
│   ├── style.css              # Core components, onboarding, dashboards & modules
│   └── responsive.css         # Desktop, tablet & mobile-first responsive rules
├── js/
│   ├── storage.js             # localStorage persistence & consent-based data store
│   ├── audio.js               # Web Speech API (TTS/STT) + Web Audio calming soundscapes
│   ├── navigation.js          # Screen router, history stack, mobile bottom nav & modals
│   ├── ai-assistant.js        # Backend-ready AI client + labelled Offline Demo Engine
│   ├── communication.js       # Easy Communication cards, custom cards & TTS settings
│   ├── feelings.js            # MY FEELINGS – EXPRESS YOURSELF + My AI Friend
│   ├── routine.js             # Smart Daily Routine + Routine Change Notification
│   ├── calm-space.js          # Calm Space Hub + 6 dedicated sensory comfort screens
│   ├── stories.js             # Social Stories reader (8 age-adapted stories)
│   ├── support.js             # My Support + Caregiver reply inbox + Personal Goals
│   ├── caregiver.js           # Separate 9-section Parent & Caregiver Support Dashboard
│   └── app.js                 # App bootstrap, onboarding & age-specific dashboards
└── assets/
    ├── images/                # Autismate logo (autismate-logo.jpg)
    ├── icons/                 # PWA icons (192x192, 512x512)
    ├── sounds/                # Optional local MP3/WAV sound files + README
    └── stories/               # stories-data.js (8 age-adapted stories)
```

---

## How to Run in VS Code

1. **Open the folder in VS Code**:
   - Open VS Code → `File` → `Open Folder...` → select `C:\Users\jainm\.gemini\antigravity\scratch\autismate`.
2. **Run with Live Server (Recommended for PWA, Service Worker & Microphone)**:
   - Install the **Live Server** extension by Ritwick Dey in VS Code.
   - Right-click `index.html` → click **"Open with Live Server"**.
   - It will open in your browser at `http://127.0.0.1:5500/index.html`.
3. **Install as Mobile/Desktop PWA**:
   - When served over `http://127.0.0.1` or `https://`, click the browser's **Install AUTISMATE** icon (or the **📲 Install App** button on the Splash Screen).

---

## Prototype Notes & Production Readiness

- **Data Storage (`localStorage`)**: Suitable for local demonstration on a single device. Real multi-device parent-individual synchronization requires an authenticated backend API, encrypted database storage, role-based access control, and explicit consent tokens.
- **AI Companion & Caregiver Assistant**: Currently runs in **Offline Demo Mode** using clearly labelled sample responses so the app works offline with zero exposed API keys. To connect a real LLM safely, deploy a backend proxy endpoint (e.g., `/api/ai/companion` and `/api/ai/caregiver`) and call `AutismateAI.configureBackend('/api/ai')`.
