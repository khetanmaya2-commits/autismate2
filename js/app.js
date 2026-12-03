/**
 * AUTISMATE – Main Application Controller
 * Handles Onboarding, Age-Specific Dashboards (Child, Teenager, Adult),
 * Theme/Sensory Modifiers, Header Controls, and Offline PWA Registration.
 */

window.AutismateApp = (function () {
  let deferredInstallPrompt = null;

  const AGE_DASHBOARD_CONFIG = {
    child: {
      badge: '🧒 Child Mode',
      greeting: (name) => `Hi ${name}! 🌟`,
      subtitle: 'Pick a big button below. We can go slowly together.',
      quickTalkLabel: '🗣️ I want to talk',
      quickCalmLabel: '🌿 My Calm Space',
      tiles: [
        { screen: 'screen-feelings', icon: '😊', title: 'How are you feeling today?', desc: 'Tap a face or talk to My AI Friend.', tint: 'yellow' },
        { screen: 'screen-communication', icon: '💬', title: 'I want to communicate.', desc: 'Tap pictures to speak out loud.', tint: 'blue' },
        { screen: 'screen-routine', icon: '📅', title: 'My daily routine.', desc: 'See what we do next today!', tint: 'green' },
        { screen: 'screen-calm-space', icon: '🌿', title: 'My calm space.', desc: 'Soft sounds, colours, and slow breathing.', tint: 'lavender' },
        { screen: 'screen-stories', icon: '📖', title: 'My stories.', desc: 'Picture stories for everyday places.', tint: 'pink' },
        { screen: 'screen-support', icon: '🙋', title: 'I need help.', desc: 'Send a quick note to someone you trust.', tint: 'peach' }
      ]
    },
    teen: {
      badge: '🧑 Teenager Mode',
      greeting: (name) => `Hey ${name}`,
      subtitle: 'Your personal space to organize your day, express yourself, and recharge.',
      quickTalkLabel: '💬 Quick Express',
      quickCalmLabel: '🎧 Calm & Focus',
      tiles: [
        { screen: 'screen-feelings', icon: '💛', title: 'My mood', desc: 'Check in privately or chat with My AI Friend.', tint: 'lavender' },
        { screen: 'screen-communication', icon: '🗣️', title: 'Express myself', desc: 'Visual cards and customizable speech phrases.', tint: 'blue' },
        { screen: 'screen-routine', icon: '🗓️', title: 'My daily planner', desc: 'Track your schedule and upcoming reminders.', tint: 'green' },
        { screen: 'screen-calm-space', icon: '🌿', title: 'Calm and focus', desc: 'Soundscapes, colour themes, and breathing resets.', tint: 'teal' },
        { screen: 'screen-stories', icon: '📘', title: 'My social stories', desc: 'Clear guides for school, travel, and social life.', tint: 'pink' },
        { screen: 'screen-support', icon: '🫂', title: 'My support circle', desc: 'Reach out to parents, caregivers, or teachers.', tint: 'peach' }
      ]
    },
    adult: {
      badge: 'Adult Profile',
      greeting: (name) => `Welcome, ${name}`,
      subtitle: 'Streamlined tools for daily communication, schedule clarity, and sensory balance.',
      quickTalkLabel: 'Quick Communication',
      quickCalmLabel: 'Sensory Support',
      tiles: [
        {
          screen: 'screen-communication',
          icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
          title: 'My communication',
          desc: 'Quick phrases, custom cards, and speech output.',
          tint: 'neutral'
        },
        {
          screen: 'screen-routine',
          icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
          title: 'My schedule',
          desc: 'Daily agenda, reminders, and routine change alerts.',
          tint: 'neutral'
        },
        {
          screen: 'screen-feelings',
          icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>',
          title: 'Emotional well-being',
          desc: 'Private mood check-in and AI reflection space.',
          tint: 'neutral'
        },
        {
          screen: 'screen-calm-space',
          icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c4-4 8-7.5 8-12a8 8 0 1 0-16 0c0 4.5 4 8 8 12z"/><circle cx="12" cy="10" r="3"/></svg>',
          title: 'Sensory support',
          desc: 'Audio, lighting comfort, breathing, and Quiet Time.',
          tint: 'neutral'
        },
        {
          screen: 'screen-goals',
          icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
          title: 'Personal goals',
          desc: 'Track self-paced goals and everyday scenarios.',
          tint: 'neutral'
        },
        {
          screen: 'screen-support',
          icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
          title: 'My support network',
          desc: 'Send clear support notes with explicit consent.',
          tint: 'neutral'
        }
      ]
    }
  };

  function applyProfileMode() {
    const state = window.AutismateStorage.getState();
    document.body.classList.remove('mode-child', 'mode-teen', 'mode-adult', 'mode-caregiver');
    if (state.profile.role === 'caregiver') {
      document.body.classList.add('mode-caregiver');
    } else if (state.profile.role === 'individual') {
      document.body.classList.add(`mode-${state.profile.ageGroup || 'child'}`);
    }
    syncHeaderControls();
  }

  function applyTheme(themeId, customColors) {
    if (!themeId || themeId === 'default') {
      document.body.removeAttribute('data-color-theme');
      document.body.style.removeProperty('--bg-page');
      document.body.style.removeProperty('--bg-card');
      document.body.style.removeProperty('--accent-primary');
      return;
    }

    if (themeId === 'custom') {
      document.body.setAttribute('data-color-theme', 'custom');
      const c = customColors || window.AutismateStorage.getState().preferences.customColors;
      document.body.style.setProperty('--bg-page', c.bgPage);
      document.body.style.setProperty('--bg-card', c.bgCard);
      document.body.style.setProperty('--accent-primary', c.accent);
      return;
    }

    document.body.style.removeProperty('--bg-page');
    document.body.style.removeProperty('--bg-card');
    document.body.style.removeProperty('--accent-primary');
    document.body.setAttribute('data-color-theme', themeId);
  }

  function applySensoryModifiers() {
    const prefs = window.AutismateStorage.getState().preferences;

    document.body.classList.remove('text-size-small', 'text-size-normal', 'text-size-large', 'text-size-xlarge');
    document.body.classList.add(`text-size-${prefs.textSize || 'normal'}`);

    document.body.classList.toggle('reduced-motion', !!prefs.reducedMotion);
    document.body.classList.toggle('low-stimulation', !!prefs.lowStimulation);
    document.body.classList.toggle('high-contrast', !!prefs.highContrast);

    document.documentElement.style.setProperty('--brightness-overlay', prefs.brightnessOverlay || 0);
    applyTheme(prefs.colorTheme, prefs.customColors);
    syncHeaderControls();
  }

  function syncHeaderControls() {
    const state = window.AutismateStorage.getState();
    const badge = document.getElementById('header-mode-badge');
    const calmBtn = document.getElementById('btn-header-calm');
    const soundBtn = document.getElementById('btn-header-sound');

    if (badge) {
      if (state.profile.role === 'caregiver') {
        badge.textContent = `🤝 Caregiver (${state.profile.supportingTarget})`;
      } else {
        badge.textContent = AGE_DASHBOARD_CONFIG[state.profile.ageGroup]?.badge || 'Profile';
      }
    }

    if (calmBtn) {
      calmBtn.style.display = state.profile.role === 'caregiver' ? 'none' : 'inline-flex';
    }

    if (soundBtn) {
      const on = !!state.preferences.soundEnabled;
      soundBtn.setAttribute('aria-pressed', String(on));
      soundBtn.innerHTML = `<span aria-hidden="true">${on ? '🔊' : '🔇'}</span> <span class="btn-text">${on ? 'Audio On' : 'Audio Off'}</span>`;
    }
  }

  function renderDashboard() {
    const root = document.getElementById('individual-dashboard-root');
    if (!root) return;

    const state = window.AutismateStorage.getState();
    const age = state.profile.ageGroup || 'child';
    const cfg = AGE_DASHBOARD_CONFIG[age] || AGE_DASHBOARD_CONFIG.child;
    const nextActivity = window.AutismateRoutine.getNextActivity(state.routine);
    const todayDate = new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
    const moodText = state.todayMood || 'Not set yet';

    root.innerHTML = `
      ${
        state.routineChangedNotice
          ? `
        <div class="notice-banner" role="status">
          <span>🔔 <strong>${escapeHtml(state.routineChangedNotice.message)}</strong></span>
          <button type="button" class="btn btn-secondary btn-sm" data-nav="screen-routine">View Schedule</button>
        </div>
      `
          : ''
      }

      <div class="dashboard-hero">
        <div>
          <div class="hero-welcome-meta">
            <span class="pill-tag info">${age === 'adult' ? '' : '📅 '}${escapeHtml(todayDate)}</span>
            <span class="pill-tag success">${age === 'adult' ? '' : '💛 '}Today's Mood: ${escapeHtml(moodText)}</span>
          </div>
          <h1 id="dash-heading" class="hero-title">${escapeHtml(cfg.greeting(state.profile.individualName))}</h1>
          <p class="hero-subtitle">${escapeHtml(cfg.subtitle)}</p>
          <div class="hero-quick-actions">
            <button type="button" class="btn btn-primary" data-nav="screen-communication">${cfg.quickTalkLabel}</button>
            <button type="button" class="btn btn-secondary" data-nav="screen-calm-space">${cfg.quickCalmLabel}</button>
            ${
              age === 'child'
                ? `<button type="button" id="btn-child-voice-welcome" class="btn btn-outline">🔊 Hear Welcome</button>`
                : ''
            }
          </div>
        </div>

        <div class="hero-status-stack">
          <div class="mini-status-card">
            <div>
              <div class="mini-status-label">NEXT ACTIVITY</div>
              <div class="mini-status-value">${nextActivity ? `${age === 'adult' ? '' : nextActivity.icon + ' '}${escapeHtml(nextActivity.title)}` : 'All done today!'}</div>
              <div style="font-size:0.88rem;color:var(--accent-primary);font-weight:700;">${nextActivity ? escapeHtml(nextActivity.displayTime) : ''}</div>
            </div>
            <button type="button" class="btn btn-outline btn-sm" data-nav="screen-routine">Routine →</button>
          </div>

          <div class="mini-status-card">
            <div>
              <div class="mini-status-label">MY FEELINGS</div>
              <div class="mini-status-value">${escapeHtml(moodText)}</div>
            </div>
            <button type="button" class="btn btn-outline btn-sm" data-nav="screen-feelings">Check In →</button>
          </div>
        </div>
      </div>

      <div class="feature-grid">
        ${cfg.tiles
          .map(
            (tile) => `
          <button type="button" class="feature-tile" data-nav="${tile.screen}" data-tint="${tile.tint}">
            <span class="tile-icon-badge" aria-hidden="true">${tile.icon}</span>
            <h3>${escapeHtml(tile.title)}</h3>
            <p>${escapeHtml(tile.desc)}</p>
          </button>
        `
          )
          .join('')}
      </div>

      ${
        age === 'teen'
          ? `
        <div class="card teen-theme-bar">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
            <strong>🎨 Quick Theme Switcher</strong>
            <button type="button" class="btn btn-outline btn-sm" data-nav="screen-calm-colours">More Themes →</button>
          </div>
          <div class="theme-chip-row">
            <button type="button" class="theme-chip quick-theme-btn" data-theme="default"><span class="swatch" style="background:#FAF9F6;"></span>Default</button>
            <button type="button" class="theme-chip quick-theme-btn" data-theme="lavender"><span class="swatch" style="background:#E5DDF8;"></span>Lavender</button>
            <button type="button" class="theme-chip quick-theme-btn" data-theme="soft-blue"><span class="swatch" style="background:#D7ECFA;"></span>Soft Blue</button>
            <button type="button" class="theme-chip quick-theme-btn" data-theme="light-green"><span class="swatch" style="background:#D6F0E0;"></span>Sage Green</button>
            <button type="button" class="theme-chip quick-theme-btn" data-theme="dark-mode"><span class="swatch" style="background:#1F2B3D;"></span>Dark Mode</button>
          </div>
        </div>
      `
          : ''
      }

      ${
        age === 'adult'
          ? `
        <div class="card adult-goals-widget" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
          <div>
            <strong>Everyday Scenarios &amp; Quick Preferences</strong>
            <p style="margin:4px 0 0;color:var(--text-secondary);">Access Social &amp; Everyday Scenarios or customize your visual theme.</p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <button type="button" class="btn btn-outline btn-sm" data-nav="screen-stories">Everyday Scenarios</button>
            <button type="button" class="btn btn-secondary btn-sm" data-nav="screen-calm-colours">Customize Colours</button>
          </div>
        </div>
      `
          : ''
      }
    `;

    document.getElementById('btn-child-voice-welcome')?.addEventListener('click', () => {
      window.AutismateAudio.speak(
        `${cfg.greeting(state.profile.individualName)} Today is ${todayDate}. Pick any big button whenever you are ready.`,
        true
      );
    });

    document.querySelectorAll('.quick-theme-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const theme = btn.getAttribute('data-theme');
        window.AutismateStorage.updatePreferences({ colorTheme: theme });
        applySensoryModifiers();
        window.AutismateNav.showToast('Theme updated.');
      });
    });
  }

  function bindGlobalEvents() {
    // Delegate [data-nav] clicks globally
    document.addEventListener('click', (e) => {
      const navTrigger = e.target.closest('[data-nav]');
      if (navTrigger) {
        const targetScreen = navTrigger.getAttribute('data-nav');
        if (targetScreen) window.AutismateNav.goTo(targetScreen);
      }
    });

    // Splash Screen
    document.getElementById('btn-get-started')?.addEventListener('click', () => {
      window.AutismateNav.goTo('screen-role-select');
    });

    const savedState = window.AutismateStorage.getState();
    const resumeBtn = document.getElementById('btn-resume-saved');
    if (resumeBtn && savedState.profile.role) {
      resumeBtn.style.display = 'inline-flex';
      resumeBtn.textContent =
        savedState.profile.role === 'caregiver'
          ? `Continue as Caregiver (${savedState.profile.supportingTarget})`
          : `Continue as ${savedState.profile.ageGroup.toUpperCase()} Profile`;
      resumeBtn.addEventListener('click', () => {
        applyProfileMode();
        window.AutismateNav.resetHistoryTo(
          savedState.profile.role === 'caregiver' ? 'screen-caregiver-dashboard' : 'screen-dashboard'
        );
      });
    }

    // Role Selection (Screen 2)
    document.querySelectorAll('[data-role]').forEach((card) => {
      card.addEventListener('click', () => {
        const role = card.getAttribute('data-role');
        window.AutismateStorage.updateProfile({ role });
        if (role === 'individual') {
          window.AutismateNav.goTo('screen-age-select');
        } else {
          window.AutismateNav.goTo('screen-caregiver-onboarding');
        }
      });
    });

    // Age Selection (Screen 3)
    document.querySelectorAll('[data-age]').forEach((card) => {
      card.addEventListener('click', () => {
        const ageGroup = card.getAttribute('data-age');
        window.AutismateStorage.updateProfile({ role: 'individual', ageGroup });
        applyProfileMode();
        window.AutismateNav.resetHistoryTo('screen-dashboard');
      });
    });

    // Caregiver Onboarding (Screen 11)
    document.querySelectorAll('[data-supporting]').forEach((card) => {
      card.addEventListener('click', () => {
        const supportingTarget = card.getAttribute('data-supporting');
        window.AutismateStorage.updateProfile({ role: 'caregiver', supportingTarget });
        applyProfileMode();
        window.AutismateNav.resetHistoryTo('screen-caregiver-dashboard');
      });
    });

    // Top Header Buttons
    document.getElementById('btn-back')?.addEventListener('click', () => {
      window.AutismateNav.goBack();
    });

    document.getElementById('btn-home-brand')?.addEventListener('click', () => {
      const role = window.AutismateStorage.getState().profile.role;
      window.AutismateNav.resetHistoryTo(role === 'caregiver' ? 'screen-caregiver-dashboard' : 'screen-dashboard');
    });

    document.getElementById('btn-header-calm')?.addEventListener('click', () => {
      window.AutismateNav.goTo('screen-calm-space');
    });

    document.getElementById('btn-header-sound')?.addEventListener('click', () => {
      const prefs = window.AutismateStorage.getState().preferences;
      const next = !prefs.soundEnabled;
      window.AutismateStorage.updatePreferences({ soundEnabled: next });
      if (!next) {
        window.AutismateAudio.stopSpeaking();
        window.AutismateAudio.stopCalmingSound();
      }
      syncHeaderControls();
      window.AutismateNav.showToast(next ? 'App audio turned ON.' : 'App audio turned OFF.');
    });

    document.getElementById('btn-switch-profile')?.addEventListener('click', () => {
      window.AutismateNav.goTo('screen-role-select');
    });
  }

  function registerScreenHooks() {
    const nav = window.AutismateNav;
    nav.registerScreenHook('screen-dashboard', renderDashboard);
    nav.registerScreenHook('screen-communication', window.AutismateCommunication.render);
    nav.registerScreenHook('screen-feelings', window.AutismateFeelings.render);
    nav.registerScreenHook('screen-routine', window.AutismateRoutine.render);
    nav.registerScreenHook('screen-calm-space', window.AutismateCalmSpace.renderHub);
    nav.registerScreenHook('screen-calm-sounds', window.AutismateCalmSpace.renderSounds);
    nav.registerScreenHook('screen-calm-colours', window.AutismateCalmSpace.renderColours);
    nav.registerScreenHook('screen-calm-breathing', window.AutismateCalmSpace.renderBreathing);
    nav.registerScreenHook('screen-calm-nature', window.AutismateCalmSpace.renderNature);
    nav.registerScreenHook('screen-calm-quiet', window.AutismateCalmSpace.renderQuiet);
    nav.registerScreenHook('screen-calm-preferences', window.AutismateCalmSpace.renderPreferences);
    nav.registerScreenHook('screen-stories', window.AutismateStories.render);
    nav.registerScreenHook('screen-goals', window.AutismateSupport.renderGoals);
    nav.registerScreenHook('screen-support', window.AutismateSupport.render);
    nav.registerScreenHook('screen-caregiver-dashboard', window.AutismateCaregiver.render);
  }

  function setupPWA() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    }

    const installBtn = document.getElementById('btn-install-pwa');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (installBtn) {
        installBtn.style.display = 'inline-flex';
      }
    });

    installBtn?.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      installBtn.style.display = 'none';
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function init() {
    window.AutismateCommunication.init();
    window.AutismateRoutine.init();
    registerScreenHooks();
    bindGlobalEvents();
    applyProfileMode();
    applySensoryModifiers();
    setupPWA();
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    applyProfileMode,
    applyTheme,
    applySensoryModifiers,
    syncHeaderControls,
    renderDashboard
  };
})();
