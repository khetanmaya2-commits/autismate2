/**
 * AUTISMATE – Screen Navigation, Back History, Bottom Nav, Modals & Toasts
 */

window.AutismateNav = (function () {
  let historyStack = ['screen-splash'];
  let currentScreen = 'screen-splash';
  const screenHooks = {};

  function registerScreenHook(screenId, fn) {
    screenHooks[screenId] = fn;
  }

  function getCurrentScreen() {
    return currentScreen;
  }

  function isOnboardingScreen(screenId) {
    return [
      'screen-splash',
      'screen-role-select',
      'screen-age-select',
      'screen-caregiver-onboarding'
    ].includes(screenId);
  }

  function goTo(screenId, pushHistory = true) {
    const target = document.getElementById(screenId);
    if (!target) return;

    document.querySelectorAll('.screen').forEach((sec) => {
      sec.classList.remove('active');
    });
    target.classList.add('active');

    if (pushHistory && currentScreen !== screenId) {
      historyStack.push(screenId);
    }
    currentScreen = screenId;

    updateChromeVisibility(screenId);
    updateBottomNav(screenId);

    if (typeof screenHooks[screenId] === 'function') {
      screenHooks[screenId]();
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function goBack() {
    if (historyStack.length > 1) {
      historyStack.pop();
      const prev = historyStack[historyStack.length - 1];
      goTo(prev, false);
      return;
    }
    const role = window.AutismateStorage.getState().profile.role;
    if (role === 'caregiver') {
      goTo('screen-caregiver-dashboard', false);
    } else if (role === 'individual') {
      goTo('screen-dashboard', false);
    } else {
      goTo('screen-splash', false);
    }
  }

  function resetHistoryTo(screenId) {
    historyStack = [screenId];
    goTo(screenId, false);
  }

  function updateChromeVisibility(screenId) {
    const header = document.getElementById('app-header');
    const bottomNav = document.getElementById('mobile-bottom-nav');
    const onboarding = isOnboardingScreen(screenId);
    const isQuiet = screenId === 'screen-calm-quiet';
    const role = window.AutismateStorage.getState().profile.role;

    document.body.classList.toggle('onboarding-active', onboarding);
    document.body.classList.toggle('quiet-mode-active', isQuiet);

    if (onboarding || isQuiet) {
      header.classList.add('is-hidden');
      bottomNav.classList.add('is-hidden');
    } else {
      header.classList.remove('is-hidden');
      // Caregiver uses its own dedicated sidebar/tab nav; Individual gets bottom app bar
      if (role === 'caregiver') {
        bottomNav.classList.add('is-hidden');
      } else {
        bottomNav.classList.remove('is-hidden');
      }
    }

    const backBtn = document.getElementById('btn-back');
    const homeScreens = ['screen-dashboard', 'screen-caregiver-dashboard'];
    if (backBtn) {
      backBtn.style.visibility = homeScreens.includes(screenId) && historyStack.length <= 1 ? 'hidden' : 'visible';
    }
  }

  function updateBottomNav(screenId) {
    const bottomNav = document.getElementById('mobile-bottom-nav');
    const state = window.AutismateStorage.getState();
    if (state.profile.role !== 'individual') return;

    const age = state.profile.ageGroup;
    const labels = {
      child: { home: 'Home', talk: 'Talk', mood: 'Feelings', plan: 'Routine', calm: 'Calm' },
      teen: { home: 'Home', talk: 'Express', mood: 'Mood', plan: 'Planner', calm: 'Calm' },
      adult: { home: 'Home', talk: 'Speak', mood: 'Well-being', plan: 'Schedule', calm: 'Sensory' }
    }[age] || { home: 'Home', talk: 'Talk', mood: 'Feelings', plan: 'Routine', calm: 'Calm' };

    const items = [
      { id: 'screen-dashboard', icon: '🏠', label: labels.home },
      { id: 'screen-communication', icon: '💬', label: labels.talk },
      { id: 'screen-feelings', icon: '💛', label: labels.mood },
      { id: 'screen-routine', icon: '📅', label: labels.plan },
      { id: 'screen-calm-space', icon: '🌿', label: labels.calm }
    ];

    const isCalmChild = screenId.startsWith('screen-calm');
    bottomNav.innerHTML = items
      .map((item) => {
        const active = item.id === screenId || (item.id === 'screen-calm-space' && isCalmChild);
        return `
          <button type="button" class="bottom-nav-item ${active ? 'active' : ''}" data-nav="${item.id}" aria-label="${item.label}">
            <span class="nav-ico" aria-hidden="true">${item.icon}</span>
            <span>${item.label}</span>
          </button>
        `;
      })
      .join('');
  }

  function showToast(message) {
    const region = document.getElementById('toast-region');
    if (!region) return;
    const el = document.createElement('div');
    el.className = 'toast-msg';
    el.textContent = message;
    region.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3400);
  }

  function openModal({ title, bodyHtml, buttons = [] }) {
    const backdrop = document.getElementById('app-modal-backdrop');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    const footerEl = document.getElementById('modal-footer');

    titleEl.textContent = title;
    bodyEl.innerHTML = bodyHtml;
    footerEl.innerHTML = '';

    buttons.forEach((btnCfg) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn ${btnCfg.className || 'btn-outline'}`;
      btn.textContent = btnCfg.label;
      btn.addEventListener('click', () => {
        if (btnCfg.onClick) {
          const keepOpen = btnCfg.onClick();
          if (keepOpen === true) return;
        }
        closeModal();
      });
      footerEl.appendChild(btn);
    });

    backdrop.classList.add('open');
  }

  function closeModal() {
    document.getElementById('app-modal-backdrop')?.classList.remove('open');
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  return {
    registerScreenHook,
    getCurrentScreen,
    goTo,
    goBack,
    resetHistoryTo,
    updateBottomNav,
    showToast,
    openModal,
    closeModal
  };
})();
