/**
 * AUTISMATE – Calm Space: Complete Sensory Comfort Centre
 * Dedicated Hub + 6 Separate Sub-Screens:
 * 1. Calming Sounds
 * 2. Colour Therapy
 * 3. Breathing Exercises
 * 4. Nature Break
 * 5. Quiet Time
 * 6. Sensory Preferences
 */

window.AutismateCalmSpace = (function () {
  const SOUNDS = [
    { id: 'rain', name: 'Rain Sounds', icon: '🌧️', desc: 'Soft steady rainfall' },
    { id: 'ocean', name: 'Ocean Waves', icon: '🌊', desc: 'Slow rolling shoreline' },
    { id: 'wind', name: 'Gentle Wind', icon: '🍃', desc: 'Warm breeze through leaves' },
    { id: 'forest', name: 'Forest Sounds', icon: '🌲', desc: 'Deep quiet woodland' },
    { id: 'birds', name: 'Birds Chirping', icon: '🐦', desc: 'Gentle morning birdsong' },
    { id: 'whitenoise', name: 'White Noise', icon: '📻', desc: 'Smooth steady sound blanket' },
    { id: 'instrumental', name: 'Soft Instrumental Music', icon: '🎹', desc: 'Warm slow ambient tones' }
  ];

  const COLOR_THEMES = [
    { id: 'soft-blue', name: 'Soft Blue', swatch: '#D7ECFA' },
    { id: 'light-green', name: 'Light Green', swatch: '#D6F0E0' },
    { id: 'lavender', name: 'Lavender', swatch: '#E5DDF8' },
    { id: 'pastel-pink', name: 'Pastel Pink', swatch: '#FADCE5' },
    { id: 'warm-cream', name: 'Warm Cream', swatch: '#F7EEDB' },
    { id: 'soft-yellow', name: 'Soft Yellow', swatch: '#FBF2C4' },
    { id: 'dark-mode', name: 'Dark Mode', swatch: '#1F2B3D' },
    { id: 'custom', name: 'Custom Theme', swatch: 'linear-gradient(135deg,#7AC1C7,#F7A97C)' }
  ];

  const NATURE_SCENES = [
    {
      id: 'forest',
      name: 'Forest Environment',
      soundId: 'forest',
      bg: '#E1F3E8',
      desc: 'Tall calm pine trees, filtered sunlight, and fresh woodland air.',
      svg: `<svg viewBox="0 0 280 140" width="260" aria-hidden="true"><rect width="280" height="140" rx="18" fill="#D4EDE0"/><circle cx="220" cy="36" r="18" fill="#FFF2B2"/><polygon points="70,24 38,108 102,108" fill="#4C9A76"/><polygon points="140,16 100,112 180,112" fill="#3B8263"/><polygon points="205,36 174,110 236,110" fill="#5AAE87"/><rect y="108" width="280" height="32" fill="#B6DEC7"/></svg>`
    },
    {
      id: 'ocean',
      name: 'Ocean Environment',
      soundId: 'ocean',
      bg: '#DFF1FA',
      desc: 'Wide peaceful horizon with slow, rhythmic waves.',
      svg: `<svg viewBox="0 0 280 140" width="260" aria-hidden="true"><rect width="280" height="140" rx="18" fill="#D9EFFA"/><circle cx="80" cy="42" r="20" fill="#FFE8A3"/><path d="M0 86 Q70 70 140 86 T280 86 L280 140 L0 140 Z" fill="#6CB8D9"/><path d="M0 104 Q70 90 140 104 T280 104 L280 140 L0 140 Z" fill="#4BA3AB"/></svg>`
    },
    {
      id: 'rainy',
      name: 'Rainy Environment',
      soundId: 'rain',
      bg: '#E8EEF5',
      desc: 'Cozy rainy afternoon looking out from a warm room.',
      svg: `<svg viewBox="0 0 280 140" width="260" aria-hidden="true"><rect width="280" height="140" rx="18" fill="#DFE7F2"/><ellipse cx="140" cy="42" rx="64" ry="24" fill="#B5C7DC"/><line x1="95" y1="74" x2="88" y2="102" stroke="#5B8FB9" stroke-width="4" stroke-linecap="round"/><line x1="138" y1="74" x2="131" y2="108" stroke="#5B8FB9" stroke-width="4" stroke-linecap="round"/><line x1="182" y1="74" x2="175" y2="102" stroke="#5B8FB9" stroke-width="4" stroke-linecap="round"/></svg>`
    },
    {
      id: 'garden',
      name: 'Garden Environment',
      soundId: 'birds',
      bg: '#EEF7E6',
      desc: 'Soft flower beds, gentle breeze, and peaceful morning light.',
      svg: `<svg viewBox="0 0 280 140" width="260" aria-hidden="true"><rect width="280" height="140" rx="18" fill="#EBF6E4"/><rect y="98" width="280" height="42" fill="#BDE0B0"/><circle cx="82" cy="78" r="14" fill="#F7A97C"/><circle cx="140" cy="68" r="16" fill="#F29DB6"/><circle cx="198" cy="80" r="14" fill="#9C89D9"/><line x1="82" y1="92" x2="82" y2="115" stroke="#4C9A76" stroke-width="4"/><line x1="140" y1="84" x2="140" y2="115" stroke="#4C9A76" stroke-width="4"/><line x1="198" y1="94" x2="198" y2="115" stroke="#4C9A76" stroke-width="4"/></svg>`
    }
  ];

  // Sound state
  let soundDuration = 10;
  let soundRepeat = true;
  let customLocalAudioUrl = null;
  let customLocalAudioName = '';

  // Colour preview state
  let previewThemeId = null;

  // Breathing state
  let breathInterval = null;
  let breathRemainingSec = 180;
  let breathDurationMin = 3;
  let breathPhaseIndex = 0;
  let breathRunning = false;
  let breathTextOnly = false;

  // Nature & Quiet state
  let activeNatureId = 'forest';
  let quietTimerHandle = null;
  let quietRemainingSec = 0;

  /* --------------------------------------------------------------------------
     HUB SCREEN
     -------------------------------------------------------------------------- */
  function renderHub() {
    const root = document.getElementById('calm-hub-root');
    if (!root) return;

    const options = [
      { id: 'screen-calm-sounds', icon: '🎧', title: 'Calming Sounds', desc: 'Rain, ocean, wind, forest, birds & soft tones' },
      { id: 'screen-calm-colours', icon: '🎨', title: 'Colour Therapy', desc: 'Choose gentle colours that feel good to your eyes' },
      { id: 'screen-calm-breathing', icon: '🫧', title: 'Breathing Exercises', desc: 'Slow guided breathing at your own pace' },
      { id: 'screen-calm-nature', icon: '🌲', title: 'Nature Break', desc: 'Rest in a peaceful forest, ocean, rain, or garden scene' },
      { id: 'screen-calm-quiet', icon: '🤍', title: 'Quiet Time', desc: 'Distraction-free calm screen with minimal buttons' },
      { id: 'screen-calm-preferences', icon: '⚙️', title: 'Sensory Preferences', desc: 'Text size, brightness softness, sound & motion' }
    ];

    root.innerHTML = `
      <div class="calm-hub-grid">
        ${options
          .map(
            (opt) => `
          <button type="button" class="calm-hub-card" data-nav="${opt.id}">
            <span style="font-size:2.6rem;" aria-hidden="true">${opt.icon}</span>
            <h2 style="margin:0;font-size:1.25rem;">${opt.title}</h2>
            <p style="margin:0;color:var(--text-secondary);">${opt.desc}</p>
          </button>
        `
          )
          .join('')}
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     8A. CALMING SOUNDS SCREEN
     -------------------------------------------------------------------------- */
  function renderSounds() {
    const root = document.getElementById('calm-sounds-root');
    if (!root) return;

    const state = window.AutismateStorage.getState();
    const favs = state.favoriteSounds || [];
    const activeId = window.AutismateAudio.getActiveSoundId();
    const vol = Math.round(window.AutismateAudio.getAmbientVolume() * 100);

    root.innerHTML = `
      <div class="card" style="margin-bottom:18px;">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;align-items:end;">
          <div class="form-group" style="margin:0;">
            <label for="sound-vol-range">Volume: <span id="sound-vol-label">${vol}%</span></label>
            <input id="sound-vol-range" type="range" min="0" max="1" step="0.05" value="${window.AutismateAudio.getAmbientVolume()}" style="width:100%;">
          </div>
          <div class="form-group" style="margin:0;">
            <label for="sound-duration-select">Timer Duration</label>
            <select id="sound-duration-select" class="select-field">
              <option value="5" ${soundDuration === 5 ? 'selected' : ''}>5 minutes</option>
              <option value="10" ${soundDuration === 10 ? 'selected' : ''}>10 minutes</option>
              <option value="20" ${soundDuration === 20 ? 'selected' : ''}>20 minutes</option>
              <option value="0" ${soundDuration === 0 ? 'selected' : ''}>No timer (Continuous)</option>
            </select>
          </div>
          <label style="display:flex;align-items:center;gap:8px;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="sound-repeat-chk" ${soundRepeat ? 'checked' : ''}>
            Repeat Audio
          </label>
          <button type="button" id="btn-stop-all-sounds" class="btn btn-outline">⏹️ Stop Audio</button>
        </div>

        <div class="card-soft" style="margin-top:16px;">
          <strong>Offline-Safe Audio + Local File Support:</strong>
          <p style="margin:4px 0 8px;color:var(--text-secondary);font-size:0.92rem;">
            Every sound below uses a built-in, gentle Web Audio soundscape offline (no broken external URLs). You can also load a local royalty-free MP3/WAV file from your device or add files to <code>assets/sounds/</code>.
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
            <label class="btn btn-secondary btn-sm" style="margin:0;">
              📂 Choose Local Audio File
              <input type="file" id="custom-sound-file" accept="audio/*" style="display:none;">
            </label>
            ${
              customLocalAudioName
                ? `<span class="pill-tag success">Loaded: ${escapeHtml(customLocalAudioName)}</span>
                   <button type="button" id="btn-play-custom-file" class="btn btn-primary btn-sm">▶️ Play Local File</button>`
                : ''
            }
          </div>
        </div>
      </div>

      <div class="sound-grid">
        ${SOUNDS.map((s) => {
          const isPlaying = activeId === s.id;
          const isFav = favs.includes(s.id);
          return `
            <div class="sound-card ${isPlaying ? 'playing' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:2rem;" aria-hidden="true">${s.icon}</span>
                <button type="button" class="btn btn-outline btn-sm btn-fav-sound" data-sound-id="${s.id}" aria-label="Favorite ${s.name}">
                  ${isFav ? '⭐ Favourite' : '☆ Save'}
                </button>
              </div>
              <div>
                <h3 style="margin:0 0 4px;">${s.name}</h3>
                <p style="margin:0;color:var(--text-secondary);font-size:0.9rem;">${s.desc}</p>
              </div>
              <div style="display:flex;gap:8px;margin-top:auto;">
                <button type="button" class="btn ${isPlaying ? 'btn-outline' : 'btn-primary'} btn-sm btn-toggle-sound" data-sound-id="${s.id}" style="flex:1;">
                  ${isPlaying ? '⏸️ Pause' : '▶️ Play'}
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    document.getElementById('sound-vol-range')?.addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      window.AutismateAudio.setAmbientVolume(v);
      const lbl = document.getElementById('sound-vol-label');
      if (lbl) lbl.textContent = `${Math.round(v * 100)}%`;
    });

    document.getElementById('sound-duration-select')?.addEventListener('change', (e) => {
      soundDuration = parseInt(e.target.value, 10);
    });

    document.getElementById('sound-repeat-chk')?.addEventListener('change', (e) => {
      soundRepeat = e.target.checked;
    });

    document.getElementById('btn-stop-all-sounds')?.addEventListener('click', () => {
      window.AutismateAudio.stopCalmingSound();
      renderSounds();
      window.AutismateNav.showToast('Audio stopped.');
    });

    document.getElementById('custom-sound-file')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (customLocalAudioUrl) URL.revokeObjectURL(customLocalAudioUrl);
      customLocalAudioUrl = URL.createObjectURL(file);
      customLocalAudioName = file.name;
      renderSounds();
    });

    document.getElementById('btn-play-custom-file')?.addEventListener('click', () => {
      if (!customLocalAudioUrl) return;
      window.AutismateAudio.playCalmingSound('custom', soundDuration, soundRepeat, customLocalAudioUrl, renderSounds);
      renderSounds();
    });

    document.querySelectorAll('.btn-toggle-sound').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-sound-id');
        if (window.AutismateAudio.getActiveSoundId() === id) {
          window.AutismateAudio.stopCalmingSound();
        } else {
          window.AutismateAudio.playCalmingSound(id, soundDuration, soundRepeat, null, renderSounds);
        }
        renderSounds();
      });
    });

    document.querySelectorAll('.btn-fav-sound').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-sound-id');
        const st = window.AutismateStorage.getState();
        if (st.favoriteSounds.includes(id)) {
          st.favoriteSounds = st.favoriteSounds.filter((x) => x !== id);
        } else {
          st.favoriteSounds.push(id);
        }
        window.AutismateStorage.saveState();
        renderSounds();
      });
    });
  }

  /* --------------------------------------------------------------------------
     8B. COLOUR THERAPY SCREEN
     -------------------------------------------------------------------------- */
  function renderColours() {
    const root = document.getElementById('calm-colours-root');
    if (!root) return;

    const state = window.AutismateStorage.getState();
    const activeTheme = previewThemeId || state.preferences.colorTheme || 'default';
    const custom = state.preferences.customColors;

    root.innerHTML = `
      <div class="notice-banner info">
        <span>🎨 Visual comfort customization: choose colours that feel soothing to your eyes. Colour themes support personal relaxation and comfort, not medical treatment.</span>
      </div>

      <div class="color-theme-grid">
        ${COLOR_THEMES.map(
          (t) => `
          <button type="button" class="color-theme-card ${activeTheme === t.id ? 'active' : ''}" data-theme-id="${t.id}">
            <span class="color-swatch-lg" style="background:${t.swatch};"></span>
            <span>${t.name}</span>
          </button>
        `
        ).join('')}
      </div>

      <div id="custom-color-controls" class="card" style="margin-bottom:20px;display:${activeTheme === 'custom' ? 'block' : 'none'};">
        <h3 style="margin-top:0;">Custom Theme Colours</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;">
          <div class="form-group" style="margin:0;">
            <label for="pick-bg-page">Background</label>
            <input id="pick-bg-page" type="color" value="${custom.bgPage}" style="width:100%;height:44px;border:none;background:none;">
          </div>
          <div class="form-group" style="margin:0;">
            <label for="pick-bg-card">Cards</label>
            <input id="pick-bg-card" type="color" value="${custom.bgCard}" style="width:100%;height:44px;border:none;background:none;">
          </div>
          <div class="form-group" style="margin:0;">
            <label for="pick-accent">Buttons &amp; Accent</label>
            <input id="pick-accent" type="color" value="${custom.accent}" style="width:100%;height:44px;border:none;background:none;">
          </div>
        </div>
      </div>

      <div class="card-soft" style="display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;">
        <div>
          <strong>Selected:</strong> ${COLOR_THEMES.find((t) => t.id === activeTheme)?.name || 'Default'}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <button type="button" id="btn-preview-theme" class="btn btn-secondary">👁️ Preview Theme</button>
          <button type="button" id="btn-apply-theme" class="btn btn-primary">✅ Apply &amp; Save Theme</button>
          <button type="button" id="btn-reset-theme" class="btn btn-outline">↺ Reset Theme</button>
        </div>
      </div>
    `;

    document.querySelectorAll('.color-theme-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        previewThemeId = btn.getAttribute('data-theme-id');
        window.AutismateApp.applyTheme(previewThemeId, readCustomInputs());
        renderColours();
      });
    });

    ['pick-bg-page', 'pick-bg-card', 'pick-accent'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', () => {
        previewThemeId = 'custom';
        window.AutismateApp.applyTheme('custom', readCustomInputs());
      });
    });

    document.getElementById('btn-preview-theme')?.addEventListener('click', () => {
      const theme = previewThemeId || state.preferences.colorTheme;
      window.AutismateApp.applyTheme(theme, readCustomInputs());
      window.AutismateNav.showToast('Previewing theme. Click "Apply & Save Theme" to keep it.');
    });

    document.getElementById('btn-apply-theme')?.addEventListener('click', () => {
      const chosen = previewThemeId || state.preferences.colorTheme;
      const customVals = readCustomInputs();
      window.AutismateStorage.updatePreferences({
        colorTheme: chosen,
        customColors: customVals
      });
      window.AutismateApp.applyTheme(chosen, customVals);
      window.AutismateNav.showToast('Theme saved!');
    });

    document.getElementById('btn-reset-theme')?.addEventListener('click', () => {
      previewThemeId = 'default';
      window.AutismateStorage.updatePreferences({ colorTheme: 'default' });
      window.AutismateApp.applyTheme('default');
      renderColours();
      window.AutismateNav.showToast('Theme reset to default.');
    });
  }

  function readCustomInputs() {
    const saved = window.AutismateStorage.getState().preferences.customColors;
    return {
      bgPage: document.getElementById('pick-bg-page')?.value || saved.bgPage,
      bgCard: document.getElementById('pick-bg-card')?.value || saved.bgCard,
      accent: document.getElementById('pick-accent')?.value || saved.accent
    };
  }

  /* --------------------------------------------------------------------------
     8C. BREATHING EXERCISE SCREEN
     -------------------------------------------------------------------------- */
  function renderBreathing() {
    const root = document.getElementById('calm-breathing-root');
    if (!root) return;

    const phases = [
      { label: 'Breathe In', cls: 'phase-in', sec: 4 },
      { label: 'Hold', cls: 'phase-hold', sec: 4 },
      { label: 'Breathe Out', cls: 'phase-out', sec: 6 }
    ];
    const currentPhase = phases[breathPhaseIndex] || phases[0];
    const mins = Math.floor(breathRemainingSec / 60);
    const secs = String(breathRemainingSec % 60).padStart(2, '0');
    const reduced = window.AutismateStorage.getState().preferences.reducedMotion || breathTextOnly;

    root.innerHTML = `
      <div class="card breathing-stage">
        <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:center;margin-bottom:10px;">
          <label for="breath-duration-select" style="font-weight:700;">Session Duration:</label>
          <select id="breath-duration-select" class="select-field" style="width:auto;">
            <option value="1" ${breathDurationMin === 1 ? 'selected' : ''}>1 minute</option>
            <option value="3" ${breathDurationMin === 3 ? 'selected' : ''}>3 minutes</option>
            <option value="5" ${breathDurationMin === 5 ? 'selected' : ''}>5 minutes</option>
          </select>
          <label style="display:flex;align-items:center;gap:8px;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="breath-no-anim" ${breathTextOnly ? 'checked' : ''}>
            Turn Off Animation (Text &amp; Audio Only)
          </label>
        </div>

        <div class="breathing-circle-wrap">
          <div id="breath-circle" class="breathing-circle ${breathRunning ? currentPhase.cls : ''} ${reduced ? 'no-anim' : ''}">
            <span id="breath-phase-label">${breathRunning ? currentPhase.label : 'Ready'}</span>
            <small id="breath-timer-label">${mins}:${secs}</small>
          </div>
        </div>

        <p id="breath-guidance-text" style="font-size:1.15rem;font-weight:700;color:var(--text-secondary);">
          ${breathRunning ? `${currentPhase.label} slowly...` : 'Press Start whenever you feel ready.'}
        </p>

        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:12px;">
          <button type="button" id="btn-breath-start" class="btn btn-primary">▶️ Start</button>
          <button type="button" id="btn-breath-pause" class="btn btn-secondary">⏸️ Pause</button>
          <button type="button" id="btn-breath-stop" class="btn btn-outline">⏹️ Stop</button>
        </div>
      </div>
    `;

    document.getElementById('breath-duration-select')?.addEventListener('change', (e) => {
      breathDurationMin = parseInt(e.target.value, 10);
      if (!breathRunning) {
        breathRemainingSec = breathDurationMin * 60;
        renderBreathing();
      }
    });

    document.getElementById('breath-no-anim')?.addEventListener('change', (e) => {
      breathTextOnly = e.target.checked;
      renderBreathing();
    });

    document.getElementById('btn-breath-start')?.addEventListener('click', startBreathing);
    document.getElementById('btn-breath-pause')?.addEventListener('click', pauseBreathing);
    document.getElementById('btn-breath-stop')?.addEventListener('click', stopBreathing);
  }

  function startBreathing() {
    if (breathRunning) return;
    if (breathRemainingSec <= 0) breathRemainingSec = breathDurationMin * 60;
    breathRunning = true;

    const phases = [
      { label: 'Breathe In', cls: 'phase-in', sec: 4 },
      { label: 'Hold', cls: 'phase-hold', sec: 4 },
      { label: 'Breathe Out', cls: 'phase-out', sec: 6 }
    ];
    let phaseTicks = phases[breathPhaseIndex].sec;

    const prefs = window.AutismateStorage.getState().preferences;
    if (prefs.soundEnabled && breathTextOnly) {
      window.AutismateAudio.speak(phases[breathPhaseIndex].label, true);
    }

    breathInterval = setInterval(() => {
      breathRemainingSec -= 1;
      phaseTicks -= 1;
      if (breathRemainingSec <= 0) {
        stopBreathing();
        window.AutismateNav.showToast('Breathing session complete. Well done.');
        return;
      }
      if (phaseTicks <= 0) {
        breathPhaseIndex = (breathPhaseIndex + 1) % phases.length;
        phaseTicks = phases[breathPhaseIndex].sec;
        if (prefs.soundEnabled && breathTextOnly) {
          window.AutismateAudio.speak(phases[breathPhaseIndex].label, true);
        }
      }
      updateBreathingDOM(phases[breathPhaseIndex]);
    }, 1000);

    renderBreathing();
  }

  function updateBreathingDOM(phase) {
    const circle = document.getElementById('breath-circle');
    const lbl = document.getElementById('breath-phase-label');
    const timer = document.getElementById('breath-timer-label');
    const guide = document.getElementById('breath-guidance-text');
    if (!circle || !lbl || !timer) return;

    circle.classList.remove('phase-in', 'phase-hold', 'phase-out');
    if (breathRunning) circle.classList.add(phase.cls);
    lbl.textContent = phase.label;
    const m = Math.floor(breathRemainingSec / 60);
    const s = String(breathRemainingSec % 60).padStart(2, '0');
    timer.textContent = `${m}:${s}`;
    if (guide) guide.textContent = `${phase.label} slowly...`;
  }

  function pauseBreathing() {
    breathRunning = false;
    clearInterval(breathInterval);
    breathInterval = null;
    renderBreathing();
  }

  function stopBreathing() {
    breathRunning = false;
    clearInterval(breathInterval);
    breathInterval = null;
    breathPhaseIndex = 0;
    breathRemainingSec = breathDurationMin * 60;
    renderBreathing();
  }

  /* --------------------------------------------------------------------------
     8D. NATURE BREAK SCREEN
     -------------------------------------------------------------------------- */
  function renderNature() {
    const root = document.getElementById('calm-nature-root');
    if (!root) return;

    const scene = NATURE_SCENES.find((n) => n.id === activeNatureId) || NATURE_SCENES[0];
    const isPlaying = window.AutismateAudio.getActiveSoundId() === scene.soundId;

    root.innerHTML = `
      <div class="nature-scene-grid">
        ${NATURE_SCENES.map(
          (n) => `
          <button type="button" class="card ${n.id === scene.id ? 'selected' : ''}" data-nature-id="${n.id}" style="text-align:center;border-color:${n.id === scene.id ? 'var(--accent-primary)' : 'var(--border-color)'};background:${n.id === scene.id ? 'var(--accent-soft)' : 'var(--bg-card)'};">
            <h3 style="margin:0 0 6px;">${n.name}</h3>
            <p style="margin:0;font-size:0.9rem;color:var(--text-secondary);">${n.desc}</p>
          </button>
        `
        ).join('')}
      </div>

      <div class="nature-stage" style="background:${scene.bg};">
        ${scene.svg}
        <h2 style="margin:0;color:#132247;">${scene.name}</h2>
        <p style="margin:0;max-width:480px;color:#273B59;">${scene.desc}</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">
          <button type="button" id="btn-nature-sound" class="btn btn-primary">
            ${isPlaying ? '⏸️ Pause Nature Sound' : '🔊 Play Ambient Nature Sound'}
          </button>
          <button type="button" id="btn-nature-quiet" class="btn btn-outline">🤍 Enter Quiet Time</button>
        </div>
      </div>
    `;

    document.querySelectorAll('[data-nature-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeNatureId = btn.getAttribute('data-nature-id');
        renderNature();
      });
    });

    document.getElementById('btn-nature-sound')?.addEventListener('click', () => {
      if (window.AutismateAudio.getActiveSoundId() === scene.soundId) {
        window.AutismateAudio.stopCalmingSound();
      } else {
        window.AutismateAudio.playCalmingSound(scene.soundId, 15, true, null, renderNature);
      }
      renderNature();
    });

    document.getElementById('btn-nature-quiet')?.addEventListener('click', () => {
      window.AutismateNav.goTo('screen-calm-quiet');
    });
  }

  /* --------------------------------------------------------------------------
     8E. QUIET TIME SCREEN (Distraction-Free)
     -------------------------------------------------------------------------- */
  function renderQuiet() {
    const root = document.getElementById('calm-quiet-root');
    if (!root) return;

    const activeSound = window.AutismateAudio.getActiveSoundId();
    const mins = Math.floor(quietRemainingSec / 60);
    const secs = String(quietRemainingSec % 60).padStart(2, '0');

    root.innerHTML = `
      <div class="quiet-stage">
        <div class="quiet-message">You are safe. Everything can wait for a few minutes.</div>
        ${
          quietRemainingSec > 0
            ? `<div style="font-size:2rem;font-weight:800;color:var(--accent-primary);">${mins}:${secs}</div>`
            : `<p style="color:var(--text-secondary);margin:0;">Optional timer: choose 5 or 10 minutes, or stay as long as you like.</p>`
        }
        <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;">
          <button type="button" id="btn-quiet-5m" class="btn btn-outline">5 Min Timer</button>
          <button type="button" id="btn-quiet-10m" class="btn btn-outline">10 Min Timer</button>
          <button type="button" id="btn-quiet-sound" class="btn btn-secondary">
            ${activeSound ? '🔇 Mute Soft Rain' : '🌧️ Soft Rain Sound'}
          </button>
        </div>
        <button type="button" id="btn-exit-quiet" class="btn btn-primary btn-lg" style="margin-top:16px;">
          Exit Quiet Time
        </button>
      </div>
    `;

    document.getElementById('btn-quiet-5m')?.addEventListener('click', () => startQuietTimer(300));
    document.getElementById('btn-quiet-10m')?.addEventListener('click', () => startQuietTimer(600));
    document.getElementById('btn-quiet-sound')?.addEventListener('click', () => {
      if (window.AutismateAudio.getActiveSoundId()) {
        window.AutismateAudio.stopCalmingSound();
      } else {
        window.AutismateAudio.playCalmingSound('rain', 15, true, null, renderQuiet);
      }
      renderQuiet();
    });
    document.getElementById('btn-exit-quiet')?.addEventListener('click', () => {
      clearInterval(quietTimerHandle);
      quietTimerHandle = null;
      quietRemainingSec = 0;
      window.AutismateNav.goBack();
    });
  }

  function startQuietTimer(seconds) {
    clearInterval(quietTimerHandle);
    quietRemainingSec = seconds;
    renderQuiet();
    quietTimerHandle = setInterval(() => {
      quietRemainingSec -= 1;
      if (quietRemainingSec <= 0) {
        clearInterval(quietTimerHandle);
        quietTimerHandle = null;
        window.AutismateNav.showToast('Quiet Time timer finished.');
      }
      if (window.AutismateNav.getCurrentScreen() === 'screen-calm-quiet') {
        renderQuiet();
      }
    }, 1000);
  }

  /* --------------------------------------------------------------------------
     8F. SENSORY PREFERENCES SCREEN
     -------------------------------------------------------------------------- */
  function renderPreferences() {
    const root = document.getElementById('calm-preferences-root');
    if (!root) return;

    const prefs = window.AutismateStorage.getState().preferences;

    root.innerHTML = `
      <div class="card" style="display:grid;gap:18px;">
        <div class="two-col-split">
          <div class="form-group" style="margin:0;">
            <label for="pref-text-size">Text Size</label>
            <select id="pref-text-size" class="select-field">
              <option value="small" ${prefs.textSize === 'small' ? 'selected' : ''}>Small</option>
              <option value="normal" ${prefs.textSize === 'normal' ? 'selected' : ''}>Normal (Default)</option>
              <option value="large" ${prefs.textSize === 'large' ? 'selected' : ''}>Large</option>
              <option value="xlarge" ${prefs.textSize === 'xlarge' ? 'selected' : ''}>Extra Large</option>
            </select>
          </div>
          <div class="form-group" style="margin:0;">
            <label for="pref-notif-style">Notification Preference</label>
            <select id="pref-notif-style" class="select-field">
              <option value="gentle" ${prefs.notificationStyle === 'gentle' ? 'selected' : ''}>Gentle Visual Notices</option>
              <option value="silent" ${prefs.notificationStyle === 'silent' ? 'selected' : ''}>Quiet / Minimal Notices</option>
            </select>
          </div>
        </div>

        <div class="form-group" style="margin:0;">
          <label for="pref-brightness">Screen Brightness Softness (Dimming Overlay): <span id="pref-bright-val">${Math.round((prefs.brightnessOverlay || 0) * 100)}%</span></label>
          <input id="pref-brightness" type="range" min="0" max="0.28" step="0.04" value="${prefs.brightnessOverlay || 0}" style="width:100%;">
          <small style="color:var(--text-muted);">Tip: For full screen brightness control, use your device brightness slider or choose Dark Mode in Colour Therapy.</small>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;">
          <label style="display:flex;align-items:center;gap:10px;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="pref-sound" ${prefs.soundEnabled ? 'checked' : ''}>
            Enable App Sound &amp; Speech
          </label>
          <label style="display:flex;align-items:center;gap:10px;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="pref-auto-audio" ${prefs.autoSpeech ? 'checked' : ''}>
            Automatic Audio on Card Tap
          </label>
          <label style="display:flex;align-items:center;gap:10px;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="pref-reduced-motion" ${prefs.reducedMotion ? 'checked' : ''}>
            Reduced Motion (Disable Animations)
          </label>
          <label style="display:flex;align-items:center;gap:10px;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="pref-low-stim" ${prefs.lowStimulation ? 'checked' : ''}>
            Reduce Visual Stimulation
          </label>
          <label style="display:flex;align-items:center;gap:10px;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="pref-high-contrast" ${prefs.highContrast ? 'checked' : ''}>
            High Contrast Mode
          </label>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;">
          <button type="button" class="btn btn-secondary" data-nav="screen-calm-colours">🎨 Open Colour Therapy</button>
          <button type="button" id="btn-save-sensory-prefs" class="btn btn-primary">✅ Preferences Saved Automatically</button>
        </div>
      </div>
    `;

    document.getElementById('pref-text-size')?.addEventListener('change', (e) => {
      window.AutismateStorage.updatePreferences({ textSize: e.target.value });
      window.AutismateApp.applySensoryModifiers();
    });

    document.getElementById('pref-notif-style')?.addEventListener('change', (e) => {
      window.AutismateStorage.updatePreferences({ notificationStyle: e.target.value });
    });

    document.getElementById('pref-brightness')?.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      window.AutismateStorage.updatePreferences({ brightnessOverlay: val });
      window.AutismateApp.applySensoryModifiers();
      const lbl = document.getElementById('pref-bright-val');
      if (lbl) lbl.textContent = `${Math.round(val * 100)}%`;
    });

    document.getElementById('pref-sound')?.addEventListener('change', (e) => {
      window.AutismateStorage.updatePreferences({ soundEnabled: e.target.checked });
      if (!e.target.checked) window.AutismateAudio.stopCalmingSound();
      window.AutismateApp.syncHeaderControls();
    });

    document.getElementById('pref-auto-audio')?.addEventListener('change', (e) => {
      window.AutismateStorage.updatePreferences({ autoSpeech: e.target.checked });
    });

    document.getElementById('pref-reduced-motion')?.addEventListener('change', (e) => {
      window.AutismateStorage.updatePreferences({
        reducedMotion: e.target.checked,
        animationsEnabled: !e.target.checked
      });
      window.AutismateApp.applySensoryModifiers();
    });

    document.getElementById('pref-low-stim')?.addEventListener('change', (e) => {
      window.AutismateStorage.updatePreferences({ lowStimulation: e.target.checked });
      window.AutismateApp.applySensoryModifiers();
    });

    document.getElementById('pref-high-contrast')?.addEventListener('change', (e) => {
      window.AutismateStorage.updatePreferences({ highContrast: e.target.checked });
      window.AutismateApp.applySensoryModifiers();
    });

    document.getElementById('btn-save-sensory-prefs')?.addEventListener('click', () => {
      window.AutismateNav.showToast('Sensory preferences saved!');
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return {
    renderHub,
    renderSounds,
    renderColours,
    renderBreathing,
    renderNature,
    renderQuiet,
    renderPreferences
  };
})();
