/**
 * AUTISMATE – LocalStorage State & Consent-Based Data Manager
 * Note: localStorage is used for this local prototype demonstration.
 * Production multi-device parent-individual sync requires an authenticated backend
 * with encrypted storage, role-based access control, and explicit consent tokens.
 */

window.AutismateStorage = (function () {
  const STORAGE_KEY = 'autismate_app_state_v1';

  const DEFAULT_COMM_CARDS = [
    { id: 'c1', text: 'I am hungry.', icon: '🍎', custom: false },
    { id: 'c2', text: 'I am thirsty.', icon: '💧', custom: false },
    { id: 'c3', text: 'I am tired.', icon: '😴', custom: false },
    { id: 'c4', text: 'I need help.', icon: '🙋', custom: false },
    { id: 'c5', text: 'I am uncomfortable.', icon: '😣', custom: false },
    { id: 'c6', text: 'I need the washroom.', icon: '🚻', custom: false },
    { id: 'c7', text: 'I want to go home.', icon: '🏠', custom: false },
    { id: 'c8', text: 'I need quiet.', icon: '🤫', custom: false },
    { id: 'c9', text: 'I am happy.', icon: '😊', custom: false },
    { id: 'c10', text: 'I am sad.', icon: '😢', custom: false },
    { id: 'c11', text: 'I want to play.', icon: '🧩', custom: false },
    { id: 'c12', text: 'I need a break.', icon: '🌿', custom: false },
    { id: 'c13', text: 'I want to talk.', icon: '💬', custom: false },
    { id: 'c14', text: "I don't understand.", icon: '❓', custom: false }
  ];

  const DEFAULT_ROUTINE = [
    { id: 'r1', title: 'Wake Up', time: '07:00', displayTime: '7:00 AM', icon: '☀️', completed: false, reminder: true },
    { id: 'r2', title: 'Brush Teeth', time: '08:00', displayTime: '8:00 AM', icon: '🪥', completed: false, reminder: true },
    { id: 'r3', title: 'Breakfast', time: '08:30', displayTime: '8:30 AM', icon: '🥣', completed: false, reminder: true },
    { id: 'r4', title: 'Learning Time', time: '10:00', displayTime: '10:00 AM', icon: '📚', completed: false, reminder: true },
    { id: 'r5', title: 'Lunch', time: '13:00', displayTime: '1:00 PM', icon: '🍱', completed: false, reminder: true },
    { id: 'r6', title: 'Play Time', time: '17:00', displayTime: '5:00 PM', icon: '🎨', completed: false, reminder: true },
    { id: 'r7', title: 'Sleep Time', time: '21:00', displayTime: '9:00 PM', icon: '🌙', completed: false, reminder: true }
  ];

  const DEFAULT_GOALS = [
    { id: 'g1', title: 'Take a 5-minute sensory break when needed', done: false },
    { id: 'g2', title: 'Check in with my emotions once today', done: false },
    { id: 'g3', title: 'Follow my top 3 schedule priorities', done: false }
  ];

  function createDefaultState() {
    return {
      profile: {
        role: null,              // 'individual' | 'caregiver'
        ageGroup: 'child',       // 'child' | 'teen' | 'adult'
        supportingTarget: 'My Child',
        individualName: 'Alex',
        caregiverName: 'Caregiver'
      },
      preferences: {
        colorTheme: 'default',   // 'default' | 'soft-blue' | 'light-green' | 'lavender' | 'pastel-pink' | 'warm-cream' | 'soft-yellow' | 'dark-mode' | 'custom'
        customColors: {
          bgPage: '#F2F7FB',
          bgCard: '#FFFFFF',
          accent: '#4BA3AB'
        },
        textSize: 'normal',      // 'small' | 'normal' | 'large' | 'xlarge'
        brightnessOverlay: 0,    // 0 to 0.28
        soundEnabled: true,
        autoSpeech: false,       // Never auto-play audio without user consent
        speechRate: 0.95,
        speechVolume: 0.9,
        speechVoiceURI: '',
        animationsEnabled: true,
        reducedMotion: false,
        lowStimulation: false,
        highContrast: false,
        notificationStyle: 'gentle' // 'gentle' | 'silent'
      },
      todayMood: null,
      communicationCards: JSON.parse(JSON.stringify(DEFAULT_COMM_CARDS)),
      routine: JSON.parse(JSON.stringify(DEFAULT_ROUTINE)),
      routineChangedNotice: null, // { message, timestamp }
      feelingsHistory: [],        // Private AI conversations (never auto-shared)
      sharedFeelings: [],         // Only items explicitly shared by individual
      sharedSupportRequests: [],  // Communication cards / support messages sent with consent
      caregiverReplies: [],       // Responses from caregiver visible in Individual Support
      favoriteSounds: ['rain'],
      personalGoals: JSON.parse(JSON.stringify(DEFAULT_GOALS))
    };
  }

  let state = loadState();

  function deepMerge(defaults, saved) {
    const out = Array.isArray(defaults) ? [...defaults] : { ...defaults };
    if (!saved || typeof saved !== 'object') return out;
    Object.keys(saved).forEach((key) => {
      if (
        saved[key] &&
        typeof saved[key] === 'object' &&
        !Array.isArray(saved[key]) &&
        defaults[key] &&
        typeof defaults[key] === 'object' &&
        !Array.isArray(defaults[key])
      ) {
        out[key] = deepMerge(defaults[key], saved[key]);
      } else {
        out[key] = saved[key];
      }
    });
    return out;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return deepMerge(createDefaultState(), parsed);
    } catch (err) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore quota issues in restricted environments
    }
  }

  function getState() {
    return state;
  }

  function updateProfile(partial) {
    state.profile = { ...state.profile, ...partial };
    saveState();
  }

  function updatePreferences(partial) {
    state.preferences = { ...state.preferences, ...partial };
    saveState();
  }

  function resetAllData() {
    state = createDefaultState();
    saveState();
    return state;
  }

  function formatTimeLabel(time24) {
    if (!time24 || !time24.includes(':')) return time24 || '';
    const [hStr, mStr] = time24.split(':');
    let h = parseInt(hStr, 10);
    const suffix = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${mStr} ${suffix}`;
  }

  function formatTimestamp(iso) {
    try {
      return new Date(iso).toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
    } catch (e) {
      return iso;
    }
  }

  return {
    getState,
    saveState,
    updateProfile,
    updatePreferences,
    resetAllData,
    formatTimeLabel,
    formatTimestamp,
    DEFAULT_COMM_CARDS,
    DEFAULT_ROUTINE
  };
})();
