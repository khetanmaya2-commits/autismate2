/**
 * AUTISMATE – MY FEELINGS – EXPRESS YOURSELF
 * 12 Emotion Cards + Type/Speak options + "My AI Friend" Emotional Companion
 * + Consent-Based Sharing + Private History Management.
 */

window.AutismateFeelings = (function () {
  const EMOTIONS = [
    { name: 'Happy', emoji: '😊' },
    { name: 'Sad', emoji: '😢' },
    { name: 'Angry', emoji: '😠' },
    { name: 'Anxious', emoji: '😟' },
    { name: 'Scared', emoji: '😨' },
    { name: 'Confused', emoji: '😕' },
    { name: 'Tired', emoji: '😴' },
    { name: 'Excited', emoji: '🤩' },
    { name: 'Lonely', emoji: '🫂' },
    { name: 'Overwhelmed', emoji: '🌀' },
    { name: 'Calm', emoji: '😌' },
    { name: 'Frustrated', emoji: '😣' }
  ];

  const STARTERS = [
    'I feel different today.',
    'Something is bothering me.',
    "I don't know why I am sad.",
    'I feel overwhelmed.',
    'I need some quiet time.',
    'I want to tell someone something.'
  ];

  let selectedEmotion = null;
  let tellMoreMode = null; // 'type' | 'speak' | null
  let currentMessages = [
    {
      sender: 'ai',
      text: 'Hi, I am My AI Friend. You can pick an emotion above, tap a starter below, or just sit here quietly. There is zero pressure.'
    }
  ];
  let lastShareConfirmation = '';

  function render() {
    const root = document.getElementById('feelings-root');
    if (!root) return;

    const state = window.AutismateStorage.getState();
    const age = state.profile.ageGroup;
    const history = state.feelingsHistory || [];

    root.innerHTML = `
      <!-- A. Emotion Selection -->
      <div class="card" style="margin-bottom:20px;">
        <h2 style="margin-top:0;">1. How are you feeling?</h2>
        <div class="emotion-grid">
          ${EMOTIONS.map(
            (em) => `
            <button type="button" class="emotion-card ${selectedEmotion === em.name ? 'selected' : ''}" data-emotion="${em.name}">
              <span class="emotion-emoji" aria-hidden="true">${em.emoji}</span>
              <span>${em.name}</span>
            </button>
          `
          ).join('')}
        </div>

        ${
          selectedEmotion
            ? `
          <div class="feelings-prompt-card">
            <h3 style="margin-top:0;">You selected: ${selectedEmotion}. Would you like to tell me more?</h3>
            <p style="margin-bottom:14px;">You can choose how you want to share — or keep it simple and skip talking.</p>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              <button type="button" id="btn-feel-type" class="btn btn-primary">⌨️ Type what I feel</button>
              <button type="button" id="btn-feel-speak" class="btn btn-secondary">🎙️ Speak what I feel</button>
            </div>
            ${
              tellMoreMode === 'speak'
                ? `<p id="voice-listen-status" style="margin:12px 0 0;font-weight:700;color:var(--accent-primary);">Tap "Speak Now" below or in the chat bar to use your microphone.</p>`
                : ''
            }
          </div>
        `
            : ''
        }
      </div>

      <!-- B. AI Emotional Companion: My AI Friend -->
      <div class="chat-container" aria-label="My AI Friend Emotional Companion">
        <div class="chat-header">
          <div>
            <strong>🤖 My AI Friend</strong>
            <div style="font-size:0.82rem;color:var(--text-muted);">${window.AutismateAI.getStatusLabel()}</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button type="button" id="btn-ai-calm-activity" class="btn btn-secondary btn-sm">🌿 Ask for a Calming Activity</button>
            <button type="button" id="btn-ai-help-tell" class="btn btn-outline btn-sm">💬 Help Telling Parents</button>
          </div>
        </div>

        <div class="starter-chips" aria-label="Suggested conversation starters">
          ${STARTERS.map(
            (s) => `<button type="button" class="starter-chip" data-starter="${escapeHtml(s)}">${escapeHtml(s)}</button>`
          ).join('')}
        </div>

        <div class="chat-messages" id="feelings-chat-log">
          ${currentMessages
            .map(
              (m, idx) => `
            <div class="chat-bubble ${m.sender}">
              <div>${escapeHtml(m.text)}</div>
              ${
                m.sender === 'ai'
                  ? `
                <div class="chat-bubble-footer">
                  <button type="button" class="btn btn-outline btn-sm btn-read-ai-msg" data-msg-idx="${idx}">🔊 Read Aloud</button>
                </div>
              `
                  : ''
              }
            </div>
          `
            )
            .join('')}
        </div>

        <form id="feelings-chat-form" class="chat-input-bar">
          <label for="feelings-chat-input" class="sr-only">Type what you feel</label>
          <input id="feelings-chat-input" type="text" class="input-field" placeholder="${
            age === 'child' ? 'Type a few words here if you want...' : 'Type what is on your mind (optional)...'
          }">
          <button type="button" id="btn-feel-mic" class="btn btn-secondary" title="Speak what I feel">🎙️ Speak</button>
          <button type="submit" class="btn btn-primary">Send</button>
        </form>
      </div>

      <!-- C. Consent-Based Sharing -->
      <div class="consent-share-box">
        <h3 style="margin-top:0;">Would you like to share this with someone you trust?</h3>
        <p style="margin-bottom:14px;">
          Your AI Friend chats stay <strong>private by default</strong>. Nothing is sent unless you choose one of these options:
        </p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <button type="button" class="btn btn-primary btn-share-feeling" data-target="Parent">Share with Parent</button>
          <button type="button" class="btn btn-secondary btn-share-feeling" data-target="Caregiver">Share with Caregiver</button>
          <button type="button" id="btn-share-selected-only" class="btn btn-outline">Share Selected Message Only</button>
          <button type="button" id="btn-keep-private" class="btn btn-outline">🔒 Keep Private</button>
        </div>
        ${
          lastShareConfirmation
            ? `<div class="notice-banner success" style="margin-top:14px;margin-bottom:0;"><span>✅ ${escapeHtml(lastShareConfirmation)}</span></div>`
            : ''
        }
      </div>

      <!-- D. AI Conversation History -->
      <div class="card">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;">Saved Feelings &amp; Conversation History</h3>
          ${
            history.length
              ? `<button type="button" id="btn-clear-feelings-history" class="btn btn-danger btn-sm">🗑️ Clear History</button>`
              : ''
          }
        </div>
        ${
          history.length
            ? `<div style="display:grid;gap:12px;">
                ${history
                  .map(
                    (entry) => `
                  <div class="card-soft" style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:flex-start;">
                    <div>
                      <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;">
                        <span class="pill-tag info">${escapeHtml(entry.emotion || 'Reflection')}</span>
                        <span style="font-size:0.85rem;color:var(--text-muted);">${window.AutismateStorage.formatTimestamp(entry.timestamp)}</span>
                      </div>
                      <p style="margin:0 0 4px;"><strong>You:</strong> ${escapeHtml(entry.userMessage)}</p>
                      <p style="margin:0;color:var(--text-secondary);"><strong>My AI Friend:</strong> ${escapeHtml(entry.aiReply)}</p>
                    </div>
                    <button type="button" class="btn btn-outline btn-sm btn-del-history" data-entry-id="${entry.id}">Delete</button>
                  </div>
                `
                  )
                  .join('')}
              </div>`
            : `<p style="color:var(--text-muted);margin:0;">No saved conversations yet. When you chat with My AI Friend, entries appear here privately.</p>`
        }
      </div>
    `;

    bindEvents();
    const log = document.getElementById('feelings-chat-log');
    if (log) log.scrollTop = log.scrollHeight;
  }

  function bindEvents() {
    document.querySelectorAll('.emotion-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedEmotion = btn.getAttribute('data-emotion');
        const state = window.AutismateStorage.getState();
        state.todayMood = selectedEmotion;
        window.AutismateStorage.saveState();
        lastShareConfirmation = '';
        render();
      });
    });

    document.getElementById('btn-feel-type')?.addEventListener('click', () => {
      tellMoreMode = 'type';
      document.getElementById('feelings-chat-input')?.focus();
    });

    document.getElementById('btn-feel-speak')?.addEventListener('click', () => {
      tellMoreMode = 'speak';
      triggerVoiceInput();
    });

    document.getElementById('btn-feel-mic')?.addEventListener('click', triggerVoiceInput);

    document.querySelectorAll('.starter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        sendMessage(chip.getAttribute('data-starter'));
      });
    });

    document.getElementById('feelings-chat-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('feelings-chat-input');
      const text = input?.value.trim();
      if (!text) return;
      input.value = '';
      sendMessage(text);
    });

    document.querySelectorAll('.btn-read-ai-msg').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-msg-idx'));
        const msg = currentMessages[idx];
        if (msg) window.AutismateAudio.speak(msg.text, true);
      });
    });

    document.getElementById('btn-ai-calm-activity')?.addEventListener('click', () => {
      sendMessage('Can you suggest a calming activity for me?');
      window.AutismateNav.openModal({
        title: 'Calming Activity Choices',
        bodyHtml: '<p>Pick whichever calm activity feels comfortable right now:</p>',
        buttons: [
          { label: 'Breathing Exercise', className: 'btn-primary', onClick: () => window.AutismateNav.goTo('screen-calm-breathing') },
          { label: 'Calming Sounds', className: 'btn-secondary', onClick: () => window.AutismateNav.goTo('screen-calm-sounds') },
          { label: 'Quiet Time', className: 'btn-outline', onClick: () => window.AutismateNav.goTo('screen-calm-quiet') }
        ]
      });
    });

    document.getElementById('btn-ai-help-tell')?.addEventListener('click', () => {
      sendMessage('Please help me communicate this with my parents.');
    });

    document.querySelectorAll('.btn-share-feeling').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-target');
        const latestUser = [...currentMessages].reverse().find((m) => m.sender === 'user');
        const msgText = latestUser
          ? latestUser.text
          : selectedEmotion
          ? `I am feeling ${selectedEmotion} today.`
          : 'I wanted to share how I am feeling today.';
        confirmAndShare(target, msgText);
      });
    });

    document.getElementById('btn-share-selected-only')?.addEventListener('click', () => {
      const userMsgs = currentMessages.filter((m) => m.sender === 'user');
      const defaultMsg = userMsgs.length
        ? userMsgs[userMsgs.length - 1].text
        : selectedEmotion
        ? `I am feeling ${selectedEmotion}.`
        : 'I need a little support right now.';
      window.AutismateNav.openModal({
        title: 'Share Selected Message Only',
        bodyHtml: `
          <p>Edit or confirm the exact message you want to share. Nothing else from your AI chat will be sent:</p>
          <textarea id="selected-share-text" class="textarea-field">${escapeHtml(defaultMsg)}</textarea>
        `,
        buttons: [
          { label: 'Cancel', className: 'btn-outline' },
          {
            label: 'Share With Parent / Caregiver',
            className: 'btn-primary',
            onClick: () => {
              const txt = document.getElementById('selected-share-text')?.value.trim();
              if (!txt) return true;
              saveSharedFeeling('Parent / Caregiver (Selected Message)', txt);
            }
          }
        ]
      });
    });

    document.getElementById('btn-keep-private')?.addEventListener('click', () => {
      lastShareConfirmation = 'Kept Private. Nothing was shared with anyone else.';
      render();
      window.AutismateNav.showToast('Conversation kept private.');
    });

    document.getElementById('btn-clear-feelings-history')?.addEventListener('click', () => {
      window.AutismateNav.openModal({
        title: 'Delete Conversation History?',
        bodyHtml: '<p>This will remove your saved feelings conversation history from this device.</p>',
        buttons: [
          { label: 'Cancel', className: 'btn-outline' },
          {
            label: 'Delete All History',
            className: 'btn-danger',
            onClick: () => {
              const state = window.AutismateStorage.getState();
              state.feelingsHistory = [];
              window.AutismateStorage.saveState();
              render();
              window.AutismateNav.showToast('Conversation history deleted.');
            }
          }
        ]
      });
    });

    document.querySelectorAll('.btn-del-history').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-entry-id');
        const state = window.AutismateStorage.getState();
        state.feelingsHistory = state.feelingsHistory.filter((item) => item.id !== id);
        window.AutismateStorage.saveState();
        render();
      });
    });
  }

  function triggerVoiceInput() {
    window.AutismateNav.showToast('Listening... speak softly when ready.');
    window.AutismateAudio.startVoiceInput(
      (transcript) => {
        if (transcript) {
          sendMessage(transcript);
        }
      },
      (errMsg) => {
        window.AutismateNav.showToast(errMsg);
      }
    );
  }

  async function sendMessage(text) {
    const state = window.AutismateStorage.getState();
    currentMessages.push({ sender: 'user', text });
    render();

    const response = await window.AutismateAI.generateCompanionReply({
      userText: text,
      emotion: selectedEmotion,
      ageGroup: state.profile.ageGroup
    });

    currentMessages.push({ sender: 'ai', text: response.reply });

    state.feelingsHistory.unshift({
      id: 'fh_' + Date.now(),
      emotion: selectedEmotion || 'Check-in',
      userMessage: text,
      aiReply: response.reply,
      timestamp: new Date().toISOString()
    });
    window.AutismateStorage.saveState();
    render();
    window.AutismateAudio.speak(response.reply, false);
  }

  function confirmAndShare(recipient, messageText) {
    window.AutismateNav.openModal({
      title: `Share With ${recipient}?`,
      bodyHtml: `
        <p>Please confirm you want to share this feeling with your <strong>${escapeHtml(recipient)}</strong>:</p>
        <div class="card-soft">
          <div><strong>Emotion:</strong> ${escapeHtml(selectedEmotion || 'Not specified')}</div>
          <div style="margin-top:6px;"><strong>Message:</strong> "${escapeHtml(messageText)}"</div>
        </div>
      `,
      buttons: [
        { label: 'Keep Private', className: 'btn-outline' },
        {
          label: `Yes, Share with ${recipient}`,
          className: 'btn-primary',
          onClick: () => saveSharedFeeling(recipient, messageText)
        }
      ]
    });
  }

  function saveSharedFeeling(recipient, messageText) {
    const state = window.AutismateStorage.getState();
    state.sharedFeelings.unshift({
      id: 'sf_' + Date.now(),
      recipient,
      emotion: selectedEmotion || 'Shared Check-in',
      message: messageText,
      timestamp: new Date().toISOString()
    });
    window.AutismateStorage.saveState();
    lastShareConfirmation = `Shared with ${recipient} at ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.`;
    render();
    window.AutismateNav.showToast(`Feeling shared with ${recipient}.`);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return { render };
})();
