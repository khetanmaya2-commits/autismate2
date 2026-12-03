/**
 * AUTISMATE – Easy Communication Module
 * 14 core cards + custom card creation + Web Speech TTS + consent-based sharing.
 */

window.AutismateCommunication = (function () {
  let selectedCardId = null;

  function render() {
    const root = document.getElementById('communication-root');
    if (!root) return;

    const state = window.AutismateStorage.getState();
    const age = state.profile.ageGroup;
    const prefs = state.preferences;
    const cards = state.communicationCards;
    const selected = cards.find((c) => c.id === selectedCardId) || cards[0];

    const subtitleEl = document.getElementById('comm-subtitle');
    if (subtitleEl) {
      subtitleEl.textContent =
        age === 'child'
          ? 'Tap a big picture to say what you need!'
          : age === 'adult'
          ? 'Select or customize a phrase for quick text-to-speech or sharing.'
          : 'Tap any card to display, listen, or share your message.';
    }

    const voices = window.AutismateAudio.getVoices();
    const voiceOptionsHtml = voices.length
      ? voices
          .map(
            (v) =>
              `<option value="${escapeHtml(v.voiceURI)}" ${
                prefs.speechVoiceURI === v.voiceURI ? 'selected' : ''
              }>${escapeHtml(v.name)} (${escapeHtml(v.lang)})</option>`
          )
          .join('')
      : '<option value="">Default Browser Voice</option>';

    root.innerHTML = `
      <!-- Selected Message Preview Banner -->
      <div class="comm-preview-banner" aria-live="polite">
        <div class="comm-preview-text">
          <span class="comm-preview-emoji" aria-hidden="true">${age === 'adult' ? '💬' : selected.icon}</span>
          <div>
            <div style="font-size:0.85rem;font-weight:700;color:var(--text-muted);">SELECTED MESSAGE</div>
            <div class="comm-preview-phrase" id="comm-selected-phrase">${escapeHtml(selected.text)}</div>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <button type="button" id="btn-comm-repeat" class="btn btn-primary">
            🔊 Repeat Audio
          </button>
          <button type="button" id="btn-comm-share" class="btn btn-peach">
            💌 Share with Parent / Caregiver
          </button>
        </div>
      </div>

      <!-- Audio & Voice Controls -->
      <div class="card audio-controls-panel" aria-label="Speech and audio settings">
        <div class="form-group" style="margin-bottom:0;">
          <label for="comm-voice-select">Voice</label>
          <select id="comm-voice-select" class="select-field">
            <option value="">System Default Voice</option>
            ${voiceOptionsHtml}
          </select>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label for="comm-speed-range">Speech Speed: <span id="comm-speed-val">${prefs.speechRate}x</span></label>
          <input id="comm-speed-range" type="range" min="0.6" max="1.4" step="0.05" value="${prefs.speechRate}" style="width:100%;">
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label for="comm-vol-range">Speech Volume: <span id="comm-vol-val">${Math.round((prefs.speechVolume ?? 0.9) * 100)}%</span></label>
          <input id="comm-vol-range" type="range" min="0.1" max="1" step="0.1" value="${prefs.speechVolume ?? 0.9}" style="width:100%;">
          <small style="color:var(--text-muted);">Also adjustable via your device volume buttons.</small>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <label style="display:flex;align-items:center;gap:8px;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="comm-auto-speech" ${prefs.autoSpeech ? 'checked' : ''}>
            Auto-speak when card tapped
          </label>
          <label style="display:flex;align-items:center;gap:8px;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="comm-sound-toggle" ${prefs.soundEnabled ? 'checked' : ''}>
            App Sound Enabled
          </label>
        </div>
      </div>

      <!-- Communication Cards Grid -->
      <div class="comm-grid">
        ${cards
          .map(
            (card) => `
          <div class="comm-card ${selected.id === card.id ? 'selected' : ''}" data-card-id="${card.id}">
            <button type="button" class="comm-select-btn" data-card-id="${card.id}" style="background:none;border:none;padding:4px;width:100%;display:flex;flex-direction:column;align-items:center;gap:8px;" aria-label="Select communication card: ${escapeHtml(card.text)}">
              <span class="comm-card-icon" aria-hidden="true">${card.icon}</span>
              <span class="comm-card-label">${escapeHtml(card.text)}</span>
            </button>
            <div class="comm-card-actions">
              <button type="button" class="btn btn-secondary btn-sm comm-speak-btn" data-card-id="${card.id}" aria-label="Speak ${escapeHtml(card.text)}">
                🔊 Play
              </button>
              <button type="button" class="btn btn-outline btn-sm comm-edit-btn" data-card-id="${card.id}" aria-label="Customize ${escapeHtml(card.text)}">
                ✏️ Edit
              </button>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;

    bindEvents(selected);
  }

  function bindEvents(selected) {
    document.querySelectorAll('.comm-select-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-card-id');
        selectCard(id, true);
      });
    });

    document.querySelectorAll('.comm-speak-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-card-id');
        selectCard(id, false);
        const card = window.AutismateStorage.getState().communicationCards.find((c) => c.id === id);
        if (card) window.AutismateAudio.speak(card.text, true);
      });
    });

    document.querySelectorAll('.comm-edit-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openEditModal(btn.getAttribute('data-card-id'));
      });
    });

    document.getElementById('btn-comm-repeat')?.addEventListener('click', () => {
      window.AutismateAudio.speak(selected.text, true);
    });

    document.getElementById('btn-comm-share')?.addEventListener('click', () => {
      window.AutismateNav.openModal({
        title: 'Share Message With Caregiver?',
        bodyHtml: `<p>Would you like to share this message with your Parent or Caregiver?</p>
                   <div class="card-soft"><strong>"${escapeHtml(selected.text)}"</strong></div>`,
        buttons: [
          { label: 'Cancel', className: 'btn-outline' },
          {
            label: 'Yes, Share Message',
            className: 'btn-primary',
            onClick: () => {
              const state = window.AutismateStorage.getState();
              state.sharedSupportRequests.unshift({
                id: 'req_' + Date.now(),
                type: 'Communication Card',
                recipient: 'Parent / Caregiver',
                message: selected.text,
                timestamp: new Date().toISOString()
              });
              window.AutismateStorage.saveState();
              window.AutismateNav.showToast('Message shared with Parent / Caregiver.');
            }
          }
        ]
      });
    });

    document.getElementById('comm-voice-select')?.addEventListener('change', (e) => {
      window.AutismateStorage.updatePreferences({ speechVoiceURI: e.target.value });
    });

    document.getElementById('comm-speed-range')?.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      window.AutismateStorage.updatePreferences({ speechRate: val });
      const label = document.getElementById('comm-speed-val');
      if (label) label.textContent = `${val}x`;
    });

    document.getElementById('comm-vol-range')?.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      window.AutismateStorage.updatePreferences({ speechVolume: val });
      const label = document.getElementById('comm-vol-val');
      if (label) label.textContent = `${Math.round(val * 100)}%`;
    });

    document.getElementById('comm-auto-speech')?.addEventListener('change', (e) => {
      window.AutismateStorage.updatePreferences({ autoSpeech: e.target.checked });
      window.AutismateNav.showToast(
        e.target.checked ? 'Auto-speech enabled for communication cards.' : 'Auto-speech turned off.'
      );
    });

    document.getElementById('comm-sound-toggle')?.addEventListener('change', (e) => {
      window.AutismateStorage.updatePreferences({ soundEnabled: e.target.checked });
      window.AutismateApp.syncHeaderControls();
    });
  }

  function selectCard(id, respectAutoSpeech) {
    selectedCardId = id;
    const card = window.AutismateStorage.getState().communicationCards.find((c) => c.id === id);
    render();
    if (card && respectAutoSpeech) {
      // Only speaks automatically if user explicitly opted into autoSpeech
      window.AutismateAudio.speak(card.text, false);
    }
  }

  function openCreateModal() {
    window.AutismateNav.openModal({
      title: 'Create Custom Communication Card',
      bodyHtml: `
        <div class="form-group">
          <label for="new-card-text">Message Text</label>
          <input id="new-card-text" type="text" class="input-field" placeholder="e.g., I would like headphones please.">
        </div>
        <div class="form-group">
          <label for="new-card-icon">Icon or Emoji</label>
          <input id="new-card-icon" type="text" class="input-field" value="🎧" maxlength="4">
        </div>
      `,
      buttons: [
        { label: 'Cancel', className: 'btn-outline' },
        {
          label: 'Save Card',
          className: 'btn-primary',
          onClick: () => {
            const text = document.getElementById('new-card-text')?.value.trim();
            const icon = document.getElementById('new-card-icon')?.value.trim() || '💬';
            if (!text) {
              window.AutismateNav.showToast('Please enter a message first.');
              return true;
            }
            const state = window.AutismateStorage.getState();
            const newId = 'c_' + Date.now();
            state.communicationCards.push({ id: newId, text, icon, custom: true });
            window.AutismateStorage.saveState();
            selectedCardId = newId;
            render();
            window.AutismateNav.showToast('Custom communication card added!');
          }
        }
      ]
    });
  }

  function openEditModal(cardId) {
    const state = window.AutismateStorage.getState();
    const card = state.communicationCards.find((c) => c.id === cardId);
    if (!card) return;

    window.AutismateNav.openModal({
      title: 'Customize Communication Message',
      bodyHtml: `
        <div class="form-group">
          <label for="edit-card-text">Message Text</label>
          <input id="edit-card-text" type="text" class="input-field" value="${escapeHtml(card.text)}">
        </div>
        <div class="form-group">
          <label for="edit-card-icon">Icon or Emoji</label>
          <input id="edit-card-icon" type="text" class="input-field" value="${escapeHtml(card.icon)}" maxlength="4">
        </div>
      `,
      buttons: [
        ...(card.custom
          ? [
              {
                label: 'Delete Card',
                className: 'btn-danger',
                onClick: () => {
                  state.communicationCards = state.communicationCards.filter((c) => c.id !== cardId);
                  window.AutismateStorage.saveState();
                  selectedCardId = null;
                  render();
                  window.AutismateNav.showToast('Custom card removed.');
                }
              }
            ]
          : []),
        { label: 'Cancel', className: 'btn-outline' },
        {
          label: 'Save Changes',
          className: 'btn-primary',
          onClick: () => {
            const text = document.getElementById('edit-card-text')?.value.trim();
            const icon = document.getElementById('edit-card-icon')?.value.trim() || card.icon;
            if (!text) {
              window.AutismateNav.showToast('Message cannot be empty.');
              return true;
            }
            card.text = text;
            card.icon = icon;
            window.AutismateStorage.saveState();
            render();
            window.AutismateNav.showToast('Communication card updated.');
          }
        }
      ]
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
    document.getElementById('btn-open-custom-card')?.addEventListener('click', openCreateModal);
    // Refresh voice list when browser loads async voices
    if (window.speechSynthesis && typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
      window.speechSynthesis.onvoiceschanged = () => {
        if (window.AutismateNav.getCurrentScreen() === 'screen-communication') {
          render();
        }
      };
    }
  }

  return { init, render };
})();
