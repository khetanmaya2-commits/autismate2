/**
 * AUTISMATE – Parent & Caregiver Support Dashboard (9 Dedicated Sections)
 * Completely separate from the Autistic Individual interface.
 * Respects consent-based privacy: never exposes private My AI Friend chats.
 */

window.AutismateCaregiver = (function () {
  const SECTIONS = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'ai-assistant', label: 'AI Care Assistant', icon: '🤖' },
    { id: 'shared-feelings', label: 'Shared Feelings', icon: '💛' },
    { id: 'routine-mgmt', label: 'Daily Routine Management', icon: '📅' },
    { id: 'comm-updates', label: 'Communication Updates', icon: '💬' },
    { id: 'sensory-prefs', label: 'Sensory Preferences', icon: '🌿' },
    { id: 'progress', label: 'Progress and Activities', icon: '📈' },
    { id: 'resources', label: 'Helpful Resources', icon: '📚' },
    { id: 'settings-privacy', label: 'Settings and Privacy', icon: '🔐' }
  ];

  const QUICK_QUESTIONS = [
    'How can I support my child when they feel overwhelmed?',
    'What activities can help with communication?',
    'How can I prepare someone for a change in routine?',
    'How can I make daily activities easier?',
    'What are some sensory-friendly activities?',
    'How can I encourage independence?',
    'How can I support emotional expression?'
  ];

  let activeSection = 'overview';
  let caregiverChat = [
    {
      sender: 'ai',
      text: 'Hello! I am the AI Care Assistant. Ask me about sensory-friendly routines, communication approaches, or supporting emotional transitions. (Note: General everyday support only — not medical diagnosis or treatment.)'
    }
  ];

  function setSection(sectionId) {
    activeSection = sectionId;
    render();
  }

  function render() {
    const root = document.getElementById('caregiver-dashboard-root');
    if (!root) return;

    const state = window.AutismateStorage.getState();
    const sub = document.getElementById('cg-dash-subtitle');
    if (sub) {
      sub.textContent = `Supporting: ${state.profile.supportingTarget} (${state.profile.individualName}) • Consent-based local prototype`;
    }

    root.innerHTML = `
      <div class="caregiver-layout">
        <aside class="caregiver-sidebar" aria-label="Caregiver Dashboard Sections">
          ${SECTIONS.map(
            (sec) => `
            <button type="button" class="caregiver-nav-btn ${activeSection === sec.id ? 'active' : ''}" data-cg-sec="${sec.id}">
              <span aria-hidden="true">${sec.icon}</span>
              <span>${sec.label}</span>
            </button>
          `
          ).join('')}
        </aside>

        <div class="caregiver-content">
          ${renderActiveSection(state)}
        </div>
      </div>
    `;

    bindEvents();
  }

  function renderActiveSection(state) {
    switch (activeSection) {
      case 'overview':
        return renderOverview(state);
      case 'ai-assistant':
        return renderAIAssistant(state);
      case 'shared-feelings':
        return renderSharedFeelings(state);
      case 'routine-mgmt':
        return renderRoutineMgmt(state);
      case 'comm-updates':
        return renderCommUpdates(state);
      case 'sensory-prefs':
        return renderSensoryPrefs(state);
      case 'progress':
        return renderProgress(state);
      case 'resources':
        return renderResources();
      case 'settings-privacy':
        return renderSettingsPrivacy(state);
      default:
        return renderOverview(state);
    }
  }

  function renderOverview(state) {
    const routine = state.routine || [];
    const completed = routine.filter((r) => r.completed);
    const upcoming = routine.filter((r) => !r.completed);
    const latestSharedFeeling = state.sharedFeelings?.[0];
    const latestComm = state.sharedSupportRequests?.[0];

    return `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="mini-status-label">INDIVIDUAL PROFILE</div>
          <div class="stat-value" style="font-size:1.3rem;">${escapeHtml(state.profile.individualName)}</div>
          <div>${escapeHtml(state.profile.supportingTarget)} • Mode: ${escapeHtml(state.profile.ageGroup.toUpperCase())}</div>
        </div>
        <div class="stat-card">
          <div class="mini-status-label">TODAY'S SHARED MOOD</div>
          <div class="stat-value" style="font-size:1.3rem;">${latestSharedFeeling ? escapeHtml(latestSharedFeeling.emotion) : 'Private / None Shared'}</div>
          <div>${latestSharedFeeling ? window.AutismateStorage.formatTimestamp(latestSharedFeeling.timestamp) : 'Shared only with individual consent'}</div>
        </div>
        <div class="stat-card">
          <div class="mini-status-label">ROUTINE PROGRESS</div>
          <div class="stat-value">${completed.length}/${routine.length}</div>
          <div>${upcoming.length} upcoming today</div>
        </div>
        <div class="stat-card">
          <div class="mini-status-label">SHARED REQUESTS</div>
          <div class="stat-value">${state.sharedSupportRequests.length}</div>
          <div>${latestComm ? escapeHtml(latestComm.message) : 'No requests yet'}</div>
        </div>
      </div>

      <div class="two-col-split">
        <div class="card">
          <h3 style="margin-top:0;">Today's Routine Snapshot</h3>
          <p style="color:var(--text-secondary);margin-top:0;">Completed: ${completed.length} • Upcoming: ${upcoming.length}</p>
          <div style="display:grid;gap:8px;margin-bottom:14px;">
            ${routine
              .slice(0, 5)
              .map(
                (r) => `
              <div class="card-soft" style="padding:10px 12px;display:flex;justify-content:space-between;align-items:center;">
                <span>${r.icon} <strong>${escapeHtml(r.title)}</strong> (${escapeHtml(r.displayTime)})</span>
                <span class="pill-tag ${r.completed ? 'success' : 'info'}">${r.completed ? 'Done' : 'Upcoming'}</span>
              </div>
            `
              )
              .join('')}
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-cg-jump="routine-mgmt">Manage Full Routine →</button>
        </div>

        <div class="card">
          <h3 style="margin-top:0;">Quick AI Support &amp; Shared Updates</h3>
          <p style="color:var(--text-secondary);">Need practical ideas for sensory comfort, transitions, or communication?</p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
            <button type="button" class="btn btn-primary btn-sm" data-cg-jump="ai-assistant">🤖 Open AI Care Assistant</button>
            <button type="button" class="btn btn-outline btn-sm" data-cg-jump="shared-feelings">💛 View Shared Feelings</button>
          </div>
          <div class="notice-banner info" style="margin-bottom:0;">
            <span>🔒 Private AI conversations stay hidden unless ${escapeHtml(state.profile.individualName)} chooses to share them.</span>
          </div>
        </div>
      </div>
    `;
  }

  function renderAIAssistant(state) {
    return `
      <div class="notice-banner" style="margin-bottom:16px;">
        <span>🛡️ <strong>AI Safety Notice:</strong> ${window.AutismateAI.getStatusLabel()}. Suggestions are general everyday guidance only — never a medical diagnosis, medication advice, or replacement for healthcare professionals.</span>
      </div>

      <div class="chat-container">
        <div class="chat-header">
          <div>
            <strong>🤖 AI Care Assistant</strong>
            <div style="font-size:0.84rem;color:var(--text-muted);">Tailored for supporting: ${escapeHtml(state.profile.supportingTarget)}</div>
          </div>
        </div>

        <div class="starter-chips">
          ${QUICK_QUESTIONS.map(
            (q) => `<button type="button" class="starter-chip cg-quick-q" data-q="${escapeHtml(q)}">${escapeHtml(q)}</button>`
          ).join('')}
        </div>

        <div class="chat-messages" id="cg-chat-log">
          ${caregiverChat
            .map(
              (m) => `
            <div class="chat-bubble ${m.sender}" style="white-space:pre-line;">${escapeHtml(m.text)}</div>
          `
            )
            .join('')}
        </div>

        <form id="cg-chat-form" class="chat-input-bar">
          <label for="cg-chat-input" class="sr-only">Ask the AI Care Assistant</label>
          <input id="cg-chat-input" type="text" class="input-field" placeholder="Ask a practical support question...">
          <button type="submit" class="btn btn-primary">Ask Assistant</button>
        </form>
      </div>
    `;
  }

  function renderSharedFeelings(state) {
    const shared = state.sharedFeelings || [];
    return `
      <div class="notice-banner success">
        <span>🔒 Only feelings explicitly shared by ${escapeHtml(state.profile.individualName)} appear here. Private "My AI Friend" conversations are never exposed automatically.</span>
      </div>

      ${
        shared.length
          ? `<div style="display:grid;gap:16px;">
              ${shared
                .map(
                  (item) => `
                <div class="card">
                  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;margin-bottom:8px;">
                    <span class="pill-tag info">Emotion: ${escapeHtml(item.emotion)}</span>
                    <span style="font-size:0.85rem;color:var(--text-muted);">${window.AutismateStorage.formatTimestamp(item.timestamp)} • Shared to: ${escapeHtml(item.recipient)}</span>
                  </div>
                  <p style="font-size:1.1rem;font-weight:700;margin:0 0 12px;">"${escapeHtml(item.message)}"</p>
                  <div style="display:flex;flex-wrap:wrap;gap:8px;">
                    <input type="text" class="input-field cg-reply-input" data-reply-for="${item.id}" placeholder="Write a gentle reply (e.g., I understand. Would you like some quiet time?)" style="flex:1 1 240px;">
                    <button type="button" class="btn btn-primary btn-sm cg-send-reply-btn" data-reply-for="${item.id}">Send Response</button>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>`
          : `<div class="card"><p style="margin:0;color:var(--text-secondary);">No shared feelings yet. When the individual selects "Share with Parent" or "Share with Caregiver", it will appear here.</p></div>`
      }
    `;
  }

  function renderRoutineMgmt(state) {
    const routine = [...state.routine].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    return `
      <div class="card" style="margin-bottom:16px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
        <div>
          <h3 style="margin:0;">Daily Routine Management</h3>
          <p style="margin:4px 0 0;color:var(--text-secondary);">Any edits here update the individual's schedule and show a gentle "Your routine has changed" notification.</p>
        </div>
        <button type="button" id="btn-cg-add-routine" class="btn btn-primary">+ Add Activity</button>
      </div>

      <div class="routine-list">
        ${routine
          .map(
            (item) => `
          <div class="routine-item ${item.completed ? 'completed' : ''}">
            <div class="routine-icon-box" aria-hidden="true">${item.icon}</div>
            <div>
              <div class="routine-time">${escapeHtml(item.displayTime)} ${item.reminder ? '• ⏰ Reminder On' : ''}</div>
              <div class="routine-title">${escapeHtml(item.title)}</div>
            </div>
            <div class="routine-actions">
              <button type="button" class="btn btn-outline btn-sm cg-toggle-routine" data-id="${item.id}">
                ${item.completed ? 'Mark Upcoming' : 'Mark Completed'}
              </button>
              <button type="button" class="btn btn-secondary btn-sm cg-edit-routine" data-id="${item.id}">✏️ Edit</button>
              <button type="button" class="btn btn-danger btn-sm cg-del-routine" data-id="${item.id}">🗑️</button>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  function renderCommUpdates(state) {
    const reqs = state.sharedSupportRequests || [];
    return `
      <div class="card">
        <h3 style="margin-top:0;">Shared Communication Cards &amp; Support Requests</h3>
        ${
          reqs.length
            ? `<div style="display:grid;gap:12px;">
                ${reqs
                  .map(
                    (req) => `
                  <div class="card-soft">
                    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
                      <span class="pill-tag warn">${escapeHtml(req.type)} → ${escapeHtml(req.recipient)}</span>
                      <span style="font-size:0.85rem;color:var(--text-muted);">${window.AutismateStorage.formatTimestamp(req.timestamp)}</span>
                    </div>
                    <p style="margin:0 0 10px;font-weight:700;">"${escapeHtml(req.message)}"</p>
                    <div style="display:flex;flex-wrap:wrap;gap:8px;">
                      <button type="button" class="btn btn-secondary btn-sm cg-quick-ack" data-ack="I received your message. I am coming to help.">Reply: "I am coming to help"</button>
                      <button type="button" class="btn btn-outline btn-sm cg-quick-ack" data-ack="I understand. Take all the quiet time you need.">Reply: "Take quiet time"</button>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>`
            : `<p style="color:var(--text-muted);margin:0;">No communication updates shared yet.</p>`
        }
      </div>
    `;
  }

  function renderSensoryPrefs(state) {
    const p = state.preferences;
    return `
      <div class="card">
        <h3 style="margin-top:0;">Current Sensory &amp; Accessibility Preferences</h3>
        <p style="color:var(--text-secondary);">These reflect the individual's comfort choices. Respecting their colour, motion, and sound preferences supports autonomy.</p>
        <div class="stats-grid">
          <div class="stat-card"><div class="mini-status-label">COLOUR THEME</div><strong>${escapeHtml(p.colorTheme)}</strong></div>
          <div class="stat-card"><div class="mini-status-label">TEXT SIZE</div><strong>${escapeHtml(p.textSize)}</strong></div>
          <div class="stat-card"><div class="mini-status-label">SOUND / AUTO SPEECH</div><strong>${p.soundEnabled ? 'On' : 'Off'} / ${p.autoSpeech ? 'Auto' : 'Manual'}</strong></div>
          <div class="stat-card"><div class="mini-status-label">REDUCED MOTION</div><strong>${p.reducedMotion ? 'Enabled' : 'Standard'}</strong></div>
        </div>
        <button type="button" class="btn btn-secondary" data-nav="screen-calm-preferences">Adjust Sensory Preferences →</button>
      </div>
    `;
  }

  function renderProgress(state) {
    const routine = state.routine || [];
    const done = routine.filter((r) => r.completed).length;
    const pct = routine.length ? Math.round((done / routine.length) * 100) : 0;
    const goalsDone = (state.personalGoals || []).filter((g) => g.done).length;

    return `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="mini-status-label">ROUTINE COMPLETION</div>
          <div class="stat-value">${pct}%</div>
          <div>${done} of ${routine.length} activities finished</div>
        </div>
        <div class="stat-card">
          <div class="mini-status-label">SHARED EMOTION CHECK-INS</div>
          <div class="stat-value">${state.sharedFeelings.length}</div>
          <div>Explicitly shared entries</div>
        </div>
        <div class="stat-card">
          <div class="mini-status-label">PERSONAL GOALS COMPLETED</div>
          <div class="stat-value">${goalsDone} / ${(state.personalGoals || []).length}</div>
          <div>Self-paced everyday goals</div>
        </div>
      </div>

      <div class="card">
        <h3 style="margin-top:0;">Completed Activities Today</h3>
        ${
          done
            ? `<ul>${routine.filter((r) => r.completed).map((r) => `<li>${r.icon} <strong>${escapeHtml(r.title)}</strong> (${escapeHtml(r.displayTime)})</li>`).join('')}</ul>`
            : `<p style="color:var(--text-muted);margin:0;">No activities marked completed yet today.</p>`
        }
      </div>
    `;
  }

  function renderResources() {
    return `
      <div class="two-col-split">
        <div class="card">
          <h3 style="margin-top:0;">🌿 Sensory-Friendly Environment Guide</h3>
          <ul>
            <li>Offer soft indirect lighting or sunglasses/hats in bright spaces.</li>
            <li>Keep noise-reducing headphones accessible during transitions.</li>
            <li>Create a predictable, low-clutter Quiet Corner at home.</li>
          </ul>
        </div>
        <div class="card">
          <h3 style="margin-top:0;">🗓️ Preparing for Schedule Changes</h3>
          <ul>
            <li>Give clear advance notice before changing plans.</li>
            <li>Use a visual Social Story before visiting a new place.</li>
            <li>Highlight what stays the same to build reassurance.</li>
          </ul>
        </div>
        <div class="card">
          <h3 style="margin-top:0;">💬 Respectful Communication Tips</h3>
          <ul>
            <li>Allow quiet processing time after asking a question.</li>
            <li>Accept picture cards, typing, and gestures as equal communication.</li>
            <li>Validate feelings before offering problem-solving steps.</li>
          </ul>
        </div>
        <div class="card">
          <h3 style="margin-top:0;">🩺 Professional Support Reminder</h3>
          <p style="margin:0;color:var(--text-secondary);">AUTISMATE is an everyday support companion. For personalized developmental, sensory, or mental health guidance, consult qualified occupational therapists, speech therapists, or healthcare specialists.</p>
        </div>
      </div>
    `;
  }

  function renderSettingsPrivacy(state) {
    return `
      <div class="notice-banner" style="margin-bottom:18px;">
        <span>⚠️ <strong>Prototype Storage Limitations:</strong> This prototype stores data locally in your browser's <code>localStorage</code> on this device. <code>localStorage</code> is suitable for local demonstration only—not secure multi-user production accounts. Real parent-individual cross-device sync requires an authenticated backend, encrypted database, role permissions, and explicit consent logs.</span>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <h3 style="margin-top:0;">Profile &amp; Display Names</h3>
        <div class="two-col-split">
          <div class="form-group">
            <label for="cg-ind-name">Individual's Name</label>
            <input id="cg-ind-name" type="text" class="input-field" value="${escapeHtml(state.profile.individualName)}">
          </div>
          <div class="form-group">
            <label for="cg-supporting-select">Supporting Profile</label>
            <select id="cg-supporting-select" class="select-field">
              ${['My Child', 'My Teenager', 'An Adult', 'Someone I Care For']
                .map((opt) => `<option value="${opt}" ${state.profile.supportingTarget === opt ? 'selected' : ''}>${opt}</option>`)
                .join('')}
            </select>
          </div>
        </div>
        <button type="button" id="btn-cg-save-profile" class="btn btn-primary">Save Profile Details</button>
      </div>

      <div class="card">
        <h3 style="margin-top:0;">Data Controls &amp; Role Switching</h3>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <button type="button" id="btn-cg-switch-individual" class="btn btn-secondary">🔄 Switch to Individual Interface</button>
          <button type="button" id="btn-cg-export" class="btn btn-outline">⬇️ Export Local JSON Snapshot</button>
          <button type="button" id="btn-cg-reset" class="btn btn-danger">🗑️ Reset All Demo Data</button>
        </div>
      </div>
    `;
  }

  function bindEvents() {
    document.querySelectorAll('[data-cg-sec]').forEach((btn) => {
      btn.addEventListener('click', () => setSection(btn.getAttribute('data-cg-sec')));
    });

    document.querySelectorAll('[data-cg-jump]').forEach((btn) => {
      btn.addEventListener('click', () => setSection(btn.getAttribute('data-cg-jump')));
    });

    // AI Care Assistant chat
    document.querySelectorAll('.cg-quick-q').forEach((btn) => {
      btn.addEventListener('click', () => askAssistant(btn.getAttribute('data-q')));
    });

    document.getElementById('cg-chat-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('cg-chat-input');
      const q = input?.value.trim();
      if (!q) return;
      input.value = '';
      askAssistant(q);
    });

    const cgLog = document.getElementById('cg-chat-log');
    if (cgLog) cgLog.scrollTop = cgLog.scrollHeight;

    // Shared Feelings reply
    document.querySelectorAll('.cg-send-reply-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-reply-for');
        const input = document.querySelector(`.cg-reply-input[data-reply-for="${id}"]`);
        const msg = input?.value.trim() || 'I understand. Would you like some quiet time?';
        sendCaregiverReply(msg);
        if (input) input.value = '';
      });
    });

    // Routine management
    document.getElementById('btn-cg-add-routine')?.addEventListener('click', () => {
      window.AutismateRoutine.openActivityModal(null);
    });

    document.querySelectorAll('.cg-edit-routine').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.AutismateRoutine.openActivityModal(btn.getAttribute('data-id'));
      });
    });

    document.querySelectorAll('.cg-toggle-routine').forEach((btn) => {
      btn.addEventListener('click', () => {
        const state = window.AutismateStorage.getState();
        const item = state.routine.find((r) => r.id === btn.getAttribute('data-id'));
        if (item) {
          item.completed = !item.completed;
          window.AutismateStorage.saveState();
          render();
        }
      });
    });

    document.querySelectorAll('.cg-del-routine').forEach((btn) => {
      btn.addEventListener('click', () => {
        const state = window.AutismateStorage.getState();
        state.routine = state.routine.filter((r) => r.id !== btn.getAttribute('data-id'));
        window.AutismateRoutine.notifyRoutineChanged('Your routine has changed. Here is your updated schedule.');
        render();
      });
    });

    // Quick communication acknowledgements
    document.querySelectorAll('.cg-quick-ack').forEach((btn) => {
      btn.addEventListener('click', () => {
        sendCaregiverReply(btn.getAttribute('data-ack'));
      });
    });

    // Settings & Privacy
    document.getElementById('btn-cg-save-profile')?.addEventListener('click', () => {
      const name = document.getElementById('cg-ind-name')?.value.trim() || 'Alex';
      const supporting = document.getElementById('cg-supporting-select')?.value || 'My Child';
      window.AutismateStorage.updateProfile({ individualName: name, supportingTarget: supporting });
      render();
      window.AutismateNav.showToast('Profile settings saved.');
    });

    document.getElementById('btn-cg-switch-individual')?.addEventListener('click', () => {
      window.AutismateNav.goTo('screen-age-select');
    });

    document.getElementById('btn-cg-export')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(window.AutismateStorage.getState(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'autismate-local-data.json';
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById('btn-cg-reset')?.addEventListener('click', () => {
      window.AutismateNav.openModal({
        title: 'Reset All Demo Data?',
        bodyHtml: '<p>This clears routines, custom cards, shared messages, and preferences back to defaults.</p>',
        buttons: [
          { label: 'Cancel', className: 'btn-outline' },
          {
            label: 'Reset Everything',
            className: 'btn-danger',
            onClick: () => {
              window.AutismateStorage.resetAllData();
              window.AutismateApp.applySensoryModifiers();
              window.AutismateNav.resetHistoryTo('screen-splash');
              window.AutismateNav.showToast('Demo data reset.');
            }
          }
        ]
      });
    });
  }

  async function askAssistant(question) {
    const state = window.AutismateStorage.getState();
    caregiverChat.push({ sender: 'user', text: question });
    render();

    const res = await window.AutismateAI.generateCaregiverReply({
      question,
      supportingTarget: state.profile.supportingTarget,
      sharedMood: state.sharedFeelings?.[0]?.emotion || null,
      routineCount: state.routine.length
    });
    caregiverChat.push({ sender: 'ai', text: res.reply });
    render();
  }

  function sendCaregiverReply(message) {
    const state = window.AutismateStorage.getState();
    state.caregiverReplies.unshift({
      id: 'rep_' + Date.now(),
      from: state.profile.supportingTarget === 'An Adult' ? 'Support Partner' : 'Parent / Caregiver',
      message,
      timestamp: new Date().toISOString()
    });
    window.AutismateStorage.saveState();
    window.AutismateNav.showToast('Response sent to Individual "My Support" section.');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return { render, setSection };
})();
