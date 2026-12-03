/**
 * AUTISMATE – Web Speech API (TTS & STT) and Calming Web Audio Soundscapes
 * Respects user audio consent, speech rate, voice selection, and offline safety.
 */

window.AutismateAudio = (function () {
  let activeSoundId = null;
  let activeAudioEl = null;
  let audioCtx = null;
  let soundNodes = [];
  let masterGain = null;
  let ambientVolume = 0.45;
  let timerHandle = null;
  let loopEnabled = true;

  function isSpeechSupported() {
    return 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  }

  function isRecognitionSupported() {
    return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
  }

  function getVoices() {
    if (!isSpeechSupported()) return [];
    return window.speechSynthesis.getVoices() || [];
  }

  function stopSpeaking() {
    if (isSpeechSupported()) {
      window.speechSynthesis.cancel();
    }
  }

  /**
   * Speaks text via Web Speech API if sound is enabled.
   * @param {string} text
   * @param {boolean} force - true when user explicitly clicked a Speak/Play button
   */
  function speak(text, force = true) {
    const prefs = window.AutismateStorage.getState().preferences;
    if (!prefs.soundEnabled) {
      if (force) {
        window.AutismateNav.showToast('Sound is currently turned off. Turn Audio On to hear speech.');
      }
      return false;
    }
    if (!force && !prefs.autoSpeech) {
      return false;
    }
    if (!isSpeechSupported() || !text) {
      return false;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = Number(prefs.speechRate) || 0.95;
    utterance.volume = Number(prefs.speechVolume) ?? 0.9;
    utterance.pitch = 1.0;

    if (prefs.speechVoiceURI) {
      const chosen = getVoices().find((v) => v.voiceURI === prefs.speechVoiceURI);
      if (chosen) utterance.voice = chosen;
    }

    window.speechSynthesis.speak(utterance);
    return true;
  }

  function startVoiceInput(onResult, onError) {
    if (!isRecognitionSupported()) {
      if (onError) {
        onError('Voice input is not supported in this browser. You can type your feelings below instead.');
      }
      return null;
    }
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (onResult) onResult(transcript);
    };
    recognition.onerror = (event) => {
      if (onError) onError(`Voice input could not listen (${event.error}). Please type or try again.`);
    };

    try {
      recognition.start();
    } catch (e) {
      if (onError) onError('Microphone could not be started right now.');
    }
    return recognition;
  }

  /* --------------------------------------------------------------------------
     Calming Soundscape Engine (Local MP3 if present + Offline Web Audio Fallback)
     -------------------------------------------------------------------------- */

  function ensureAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function createNoiseBuffer(ctx, type) {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'brown') {
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.4;
      } else {
        data[i] = white * 0.45;
      }
    }
    return buffer;
  }

  function startSynthesizedSound(soundId) {
    const ctx = ensureAudioContext();
    if (!ctx) return false;

    masterGain = ctx.createGain();
    masterGain.gain.value = ambientVolume * 0.35;
    masterGain.connect(ctx.destination);

    if (soundId === 'instrumental') {
      // Soft ambient harmonic chord pad
      const freqs = [220, 277.18, 329.63, 440];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        g.gain.value = 0.08 / (idx + 1);
        osc.connect(g);
        g.connect(masterGain);
        osc.start();
        soundNodes.push(osc, g);
      });
      return true;
    }

    if (soundId === 'birds') {
      // Gentle breeze + occasional soft melodic bird chirps
      const breeze = ctx.createBufferSource();
      breeze.buffer = createNoiseBuffer(ctx, 'brown');
      breeze.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      const g = ctx.createGain();
      g.gain.value = 0.3;
      breeze.connect(filter);
      filter.connect(g);
      g.connect(masterGain);
      breeze.start();
      soundNodes.push(breeze, filter, g);

      const chirpInterval = setInterval(() => {
        if (!audioCtx || activeSoundId !== 'birds') return;
        const osc = ctx.createOscillator();
        const cg = ctx.createGain();
        osc.type = 'sine';
        const base = 1350 + Math.random() * 550;
        const now = ctx.currentTime;
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.25, now + 0.09);
        osc.frequency.exponentialRampToValueAtTime(base * 0.9, now + 0.18);
        cg.gain.setValueAtTime(0.001, now);
        cg.gain.linearRampToValueAtTime(0.12, now + 0.04);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(cg);
        cg.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.24);
      }, 2400);
      soundNodes.push({ stop: () => clearInterval(chirpInterval) });
      return true;
    }

    // Rain, Ocean, Wind, Forest, White Noise
    const noiseType = soundId === 'whitenoise' ? 'white' : 'brown';
    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, noiseType);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = soundId === 'rain' ? 'bandpass' : 'lowpass';
    const freqMap = {
      rain: 950,
      ocean: 480,
      wind: 620,
      forest: 520,
      whitenoise: 2200
    };
    filter.frequency.value = freqMap[soundId] || 700;

    const envGain = ctx.createGain();
    envGain.gain.value = 0.75;

    // Gentle ocean/wind swell LFO
    if (soundId === 'ocean' || soundId === 'wind') {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = soundId === 'ocean' ? 0.14 : 0.22;
      lfoGain.gain.value = 0.3;
      lfo.connect(lfoGain);
      lfoGain.connect(envGain.gain);
      lfo.start();
      soundNodes.push(lfo, lfoGain);
    }

    src.connect(filter);
    filter.connect(envGain);
    envGain.connect(masterGain);
    src.start();
    soundNodes.push(src, filter, envGain);
    return true;
  }

  function stopCalmingSound() {
    if (timerHandle) {
      clearTimeout(timerHandle);
      timerHandle = null;
    }
    if (activeAudioEl) {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
      activeAudioEl = null;
    }
    soundNodes.forEach((n) => {
      try {
        if (typeof n.stop === 'function') n.stop();
        if (typeof n.disconnect === 'function') n.disconnect();
      } catch (e) {}
    });
    soundNodes = [];
    if (masterGain) {
      try {
        masterGain.disconnect();
      } catch (e) {}
      masterGain = null;
    }
    activeSoundId = null;
  }

  function playCalmingSound(soundId, durationMinutes = 10, repeat = true, customFileUrl = null, onEnded = null) {
    const prefs = window.AutismateStorage.getState().preferences;
    if (!prefs.soundEnabled) {
      window.AutismateNav.showToast('Sound is turned off in Sensory Preferences. Turn Audio On first.');
      return false;
    }

    stopCalmingSound();
    activeSoundId = soundId;
    loopEnabled = repeat;

    if (customFileUrl) {
      activeAudioEl = new Audio(customFileUrl);
      activeAudioEl.volume = ambientVolume;
      activeAudioEl.loop = repeat;
      activeAudioEl.play().catch(() => {
        startSynthesizedSound(soundId);
      });
    } else {
      startSynthesizedSound(soundId);
    }

    if (durationMinutes > 0) {
      timerHandle = setTimeout(() => {
        stopCalmingSound();
        if (onEnded) onEnded();
      }, durationMinutes * 60 * 1000);
    }
    return true;
  }

  function setAmbientVolume(val) {
    ambientVolume = Math.max(0, Math.min(1, Number(val)));
    if (masterGain) {
      masterGain.gain.value = ambientVolume * 0.35;
    }
    if (activeAudioEl) {
      activeAudioEl.volume = ambientVolume;
    }
  }

  function getActiveSoundId() {
    return activeSoundId;
  }

  function getAmbientVolume() {
    return ambientVolume;
  }

  return {
    isSpeechSupported,
    isRecognitionSupported,
    getVoices,
    speak,
    stopSpeaking,
    startVoiceInput,
    playCalmingSound,
    stopCalmingSound,
    setAmbientVolume,
    getActiveSoundId,
    getAmbientVolume
  };
})();
