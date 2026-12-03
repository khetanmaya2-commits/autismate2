/**
 * AUTISMATE – My Support & Personal Goals Module
 * Prepared support messages with explicit confirmation + Caregiver reply inbox.
 */

window.AutismateSupport = (function () {
  const SUPPORT_OPTIONS = [
    { id: 'parent', title: 'Talk to My Parent', recipient: 'Parent', icon: '👨‍👩‍👧', preset: 'Hi, I would like to talk with you when you have a moment.' },
    { id: 'caregiver', title: 'Talk to My Caregiver', recipient: 'Caregiver', icon: '🤝', preset: 'Hi, can we check in together? I would like some support.' },
    { id: 'teacher', title: 'Talk to My Teacher', recipient: 'Teacher', icon: '👩‍🏫', preset: 'Hello, I need a little extra help or clarification right now.' },
    { id: 'someone', title: 'I Need Someone', recipient: 'Trusted Support Person', icon: '🫂', preset: 'I am having a hard moment and would like someone to sit with me.' },
    { id: 'feelings', title: 'Share My Feelings', recipient: 'Parent / Caregiver', icon: '💛', preset: 'I want to share how I am feeling today.' },
    { id: 'break', title: 'Request a Break', recipient: 'Parent / Caregiver / Teacher', icon: '🌿', preset: 'I need a quiet break for a few minutes please.' }
  ];

  function render() {
    const root = document.getElementById('support-root');
    if (!root) return;

    const state = window.AutismateStorage.getState();
    const replies = state.caregiverReplies || [];
    const sent = state.sharedSupportRequests || [];

    root.innerHTML = `
      <div class="support-grid">
        ${SUPPORT_OPTIONS.map(
          (opt) => `
          <button type="button" class="card support-option-btn" data-opt-id="${opt.id}" style="text-align:left;display:flex;flex-direction:column;gap:10px;">
            <span style="font-size:2.2rem;" aria-hidden="true">${opt.icon}</span>
            <h2 style="margin:0;font-size:1.18rem;">${opt.title}</h2>
            <p style="margin:0;color:var(--text-secondary);font-size:0.92rem;">"${escapeHtml(opt.preset)}"</p>
          </button>
        `
        ).join('')}
      </div>

      <div class="two-col-split">
        <div class="card">
          <h3 style="margin-top:0;">💌 Messages From Your Parent / Caregiver</h3>
          ${
            replies.length
              ? `<div style="display:grid;gap:10px;">
                  ${replies
                    .map(
                      (rep) => `
                    <div class="card-soft" style="background:var(--pastel-green);">
                      <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px;">
                        <strong>${escapeHtml(rep.from || 'Caregiver')}</strong>
                        <span style="font-size:0.82rem;color:var(--text-muted);">${window.AutismateStorage.formatTimestamp(rep.timestamp)}</span>
                      </div>
                      <p style="margin:0 0 8px;">${escapeHtml(rep.message)}</p>
                      <button type="button" class="btn btn-outline btn-sm btn-speak-reply" data-msg="${escapeHtml(rep.message)}">🔊 Listen</button>
                    </div>
                  `
                    )
                    .join('')}
                </div>`
              : `<p style="color:var(--text-muted);margin:0;">No caregiver responses yet. When your caregiver replies to a shared feeling or request, it appears here.</p>`
          }
        </div>

        <div class="card">
          <h3 style="margin-top:0;">📤 Sent Support Requests</h3>
          ${
            sent.length
              ? `<div style="display:grid;gap:10px;">
                  ${sent
                    .slice(0, 6)
                    .map(
                      (req) => `
                    <div class="card-soft">
                      <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px;">
                        <span class="pill-tag info">${escapeHtml(req.recipient)}</span>
                        <span style="font-size:0.82rem;color:var(--text-muted);">${window.AutismateStorage.formatTimestamp(req.timestamp)}</span>
                      </div>
                      <p style="margin:0;">${escapeHtml(req.message)}</p>
                    </div>
                  `
                    )
                    .join('')}
                </div>`
              : `<p style="color:var(--text-muted);margin:0;">Nothing sent yet. Choose an option above to send a prepared message.</p>`
          }
        </div>
      </div>
    `;

    document.querySelectorAll('.support-option-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const opt = SUPPORT_OPTIONS.find((o) => o.id === btn.getAttribute('data-opt-id'));
        if (!opt) return;

        window.AutismateNav.openModal({
          title: `Confirm: ${opt.title}`,
          bodyHtml: `
            <p>Review or edit your message before sending to <strong>${escapeHtml(opt.recipient)}</strong>:</p>
            <textarea id="support-msg-input" class="textarea-field">${escapeHtml(opt.preset)}</textarea>
          `,
          buttons: [
            { label: 'Cancel', className: 'btn-outline' },
            {
              label: 'Send With Consent',
              className: 'btn-primary',
              onClick: () => {
                const msg = document.getElementById('support-msg-input')?.value.trim();
                if (!msg) return true;
                const st = window.AutismateStorage.getState();
                st.sharedSupportRequests.unshift({
                  id: 'sup_' + Date.now(),
                  type: opt.title,
                  recipient: opt.recipient,
                  message: msg,
                  timestamp: new Date().toISOString()
                });
                window.AutismateStorage.saveState();
                render();
                window.AutismateNav.showToast(`Sent to ${opt.recipient}.`);
              }
            }
          ]
        });
      });
    });

    document.querySelectorAll('.btn-speak-reply').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.AutismateAudio.speak(btn.getAttribute('data-msg'), true);
      });
    });
  }

  function renderGoals() {
    const root = document.getElementById('goals-root');
    if (!root) return;

    const state = window.AutismateStorage.getState();
    const goals = state.personalGoals || [];

    root.innerHTML = `
      <div class="card" style="margin-bottom:18px;">
        <form id="goal-add-form" style="display:flex;flex-wrap:wrap;gap:10px;">
          <label for="goal-new-input" class="sr-only">New personal goal</label>
          <input id="goal-new-input" type="text" class="input-field" placeholder="Add a personal goal (e.g., Practice a 5-minute sensory reset)" style="flex:1 1 240px;">
          <button type="submit" class="btn btn-primary">+ Add Goal</button>
        </form>
      </div>

      <div style="display:grid;gap:12px;">
        ${goals
          .map(
            (g) => `
          <div class="card" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;background:${g.done ? 'var(--pastel-green)' : 'var(--bg-card)'};">
            <label style="display:flex;align-items:center;gap:12px;font-weight:700;cursor:pointer;flex:1;">
              <input type="checkbox" class="goal-toggle-chk" data-id="${g.id}" ${g.done ? 'checked' : ''} style="width:20px;height:20px;">
              <span style="${g.done ? 'text-decoration:line-through;opacity:0.75;' : ''}">${escapeHtml(g.title)}</span>
            </label>
            <button type="button" class="btn btn-danger btn-sm goal-del-btn" data-id="${g.id}">Delete</button>
          </div>
        `
          )
          .join('')}
      </div>
    `;

    document.getElementById('goal-add-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('goal-new-input');
      const title = input?.value.trim();
      if (!title) return;
      state.personalGoals.push({ id: 'g_' + Date.now(), title, done: false });
      window.AutismateStorage.saveState();
      renderGoals();
    });

    document.querySelectorAll('.goal-toggle-chk').forEach((chk) => {
      chk.addEventListener('change', () => {
        const g = state.personalGoals.find((x) => x.id === chk.getAttribute('data-id'));
        if (g) {
          g.done = chk.checked;
          window.AutismateStorage.saveState();
          renderGoals();
        }
      });
    });

    document.querySelectorAll('.goal-del-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        state.personalGoals = state.personalGoals.filter((x) => x.id !== id);
        window.AutismateStorage.saveState();
        renderGoals();
      });
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return { render, renderGoals };
})();
