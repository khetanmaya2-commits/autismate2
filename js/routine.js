/**
 * AUTISMATE – Smart Daily Routine Module
 * Visual schedule with add/edit/delete/complete, icons, timings, audio reminders,
 * Next Activity card, and gentle Routine Change Notification.
 */

window.AutismateRoutine = (function () {
  const ICONS = ['☀️', '🪥', '🥣', '📚', '🍱', '🎨', '🌙', '🚶', '🎧', '🧩', '🛁', '💊'];

  function sortRoutine(list) {
    return list.sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  }

  function getNextActivity(list) {
    const sorted = sortRoutine([...list]);
    return sorted.find((item) => !item.completed) || sorted[0] || null;
  }

  function notifyRoutineChanged(reasonText = 'Your routine has changed. Here is your updated schedule.') {
    const state = window.AutismateStorage.getState();
    state.routineChangedNotice = {
      message: reasonText,
      timestamp: new Date().toISOString()
    };
    window.AutismateStorage.saveState();
    if (state.preferences.soundEnabled && state.preferences.autoSpeech) {
      window.AutismateAudio.speak(reasonText, false);
    }
  }

  function render() {
    const root = document.getElementById('routine-root');
    if (!root) return;

    const state = window.AutismateStorage.getState();
    const age = state.profile.ageGroup;
    const routine = sortRoutine(state.routine);
    const nextItem = getNextActivity(routine);
    const doneCount = routine.filter((r) => r.completed).length;

    const sub = document.getElementById('routine-subtitle');
    if (sub) {
      sub.textContent =
        age === 'child'
          ? 'Check off each picture when you finish!'
          : age === 'adult'
          ? 'Manage your daily schedule, reminders, and transitions.'
          : 'Stay organized with clear steps and reminders.';
    }

    root.innerHTML = `
      ${
        state.routineChangedNotice
          ? `
        <div class="notice-banner" role="status">
          <div>
            <strong>🔔 ${escapeHtml(state.routineChangedNotice.message)}</strong>
            <div style="font-size:0.85rem;margin-top:2px;">Updated ${window.AutismateStorage.formatTimestamp(state.routineChangedNotice.timestamp)}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" id="btn-speak-routine-change" class="btn btn-outline btn-sm">🔊 Listen</button>
            <button type="button" id="btn-dismiss-routine-change" class="btn btn-secondary btn-sm">Okay</button>
          </div>
        </div>
      `
          : ''
      }

      <div class="two-col-split" style="margin-bottom:20px;">
        <div class="card-soft">
          <div class="mini-status-label">NEXT ACTIVITY</div>
          ${
            nextItem
              ? `<div style="display:flex;align-items:center;gap:14px;margin-top:8px;">
                  <span style="font-size:2.3rem;" aria-hidden="true">${nextItem.icon}</span>
                  <div>
                    <div style="font-size:1.25rem;font-weight:800;">${escapeHtml(nextItem.title)}</div>
                    <div style="color:var(--accent-primary);font-weight:700;">${escapeHtml(nextItem.displayTime)}</div>
                  </div>
                </div>`
              : `<p style="margin:8px 0 0;">No activities scheduled yet.</p>`
          }
        </div>
        <div class="card-soft">
          <div class="mini-status-label">TODAY'S PROGRESS</div>
          <div style="font-size:1.5rem;font-weight:800;margin-top:6px;">${doneCount} of ${routine.length} completed</div>
          <p style="margin:4px 0 0;color:var(--text-secondary);">Take one step at a time.</p>
        </div>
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
              <button type="button" class="btn ${item.completed ? 'btn-outline' : 'btn-primary'} btn-sm btn-routine-toggle" data-id="${item.id}">
                ${item.completed ? '↩️ Undo' : '✅ Done'}
              </button>
              <button type="button" class="btn btn-secondary btn-sm btn-routine-speak" data-id="${item.id}" aria-label="Play audio reminder for ${escapeHtml(item.title)}">
                🔊 Remind
              </button>
              <button type="button" class="btn btn-outline btn-sm btn-routine-edit" data-id="${item.id}">
                ✏️ Edit
              </button>
              <button type="button" class="btn btn-danger btn-sm btn-routine-del" data-id="${item.id}" aria-label="Delete ${escapeHtml(item.title)}">
                🗑️
              </button>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;

    bindEvents();
  }

  function bindEvents() {
    document.getElementById('btn-dismiss-routine-change')?.addEventListener('click', () => {
      const state = window.AutismateStorage.getState();
      state.routineChangedNotice = null;
      window.AutismateStorage.saveState();
      render();
    });

    document.getElementById('btn-speak-routine-change')?.addEventListener('click', () => {
      const msg = window.AutismateStorage.getState().routineChangedNotice?.message;
      if (msg) window.AutismateAudio.speak(msg, true);
    });

    document.querySelectorAll('.btn-routine-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const state = window.AutismateStorage.getState();
        const item = state.routine.find((r) => r.id === id);
        if (!item) return;
        item.completed = !item.completed;
        window.AutismateStorage.saveState();
        render();
        window.AutismateNav.showToast(
          item.completed ? `Marked "${item.title}" as completed.` : `Marked "${item.title}" as upcoming.`
        );
      });
    });

    document.querySelectorAll('.btn-routine-speak').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const item = window.AutismateStorage.getState().routine.find((r) => r.id === id);
        if (item) {
          window.AutismateAudio.speak(`Reminder: ${item.title} at ${item.displayTime}.`, true);
        }
      });
    });

    document.querySelectorAll('.btn-routine-edit').forEach((btn) => {
      btn.addEventListener('click', () => openActivityModal(btn.getAttribute('data-id')));
    });

    document.querySelectorAll('.btn-routine-del').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const state = window.AutismateStorage.getState();
        const target = state.routine.find((r) => r.id === id);
        state.routine = state.routine.filter((r) => r.id !== id);
        notifyRoutineChanged('Your routine has changed. Here is your updated schedule.');
        render();
        if (target) window.AutismateNav.showToast(`Removed "${target.title}".`);
      });
    });
  }

  function openActivityModal(editId = null) {
    const state = window.AutismateStorage.getState();
    const existing = editId ? state.routine.find((r) => r.id === editId) : null;

    window.AutismateNav.openModal({
      title: existing ? 'Edit Routine Activity' : 'Add Routine Activity',
      bodyHtml: `
        <div class="form-group">
          <label for="routine-title-input">Activity Name</label>
          <input id="routine-title-input" type="text" class="input-field" value="${existing ? escapeHtml(existing.title) : ''}" placeholder="e.g., Quiet Reading">
        </div>
        <div class="form-group">
          <label for="routine-time-input">Time</label>
          <input id="routine-time-input" type="time" class="input-field" value="${existing ? existing.time : '15:00'}">
        </div>
        <div class="form-group">
          <label for="routine-icon-select">Picture Icon</label>
          <select id="routine-icon-select" class="select-field">
            ${ICONS.map(
              (ico) => `<option value="${ico}" ${existing && existing.icon === ico ? 'selected' : ''}>${ico}</option>`
            ).join('')}
          </select>
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-weight:700;cursor:pointer;">
          <input id="routine-reminder-chk" type="checkbox" ${!existing || existing.reminder ? 'checked' : ''}>
          Enable Reminder Badge &amp; Audio Cue
        </label>
      `,
      buttons: [
        { label: 'Cancel', className: 'btn-outline' },
        {
          label: existing ? 'Update Activity' : 'Add Activity',
          className: 'btn-primary',
          onClick: () => {
            const title = document.getElementById('routine-title-input')?.value.trim();
            const time = document.getElementById('routine-time-input')?.value || '09:00';
            const icon = document.getElementById('routine-icon-select')?.value || '📅';
            const reminder = !!document.getElementById('routine-reminder-chk')?.checked;

            if (!title) {
              window.AutismateNav.showToast('Please enter an activity name.');
              return true;
            }
            const displayTime = window.AutismateStorage.formatTimeLabel(time);

            if (existing) {
              existing.title = title;
              existing.time = time;
              existing.displayTime = displayTime;
              existing.icon = icon;
              existing.reminder = reminder;
            } else {
              state.routine.push({
                id: 'r_' + Date.now(),
                title,
                time,
                displayTime,
                icon,
                completed: false,
                reminder
              });
            }

            notifyRoutineChanged('Your routine has changed. Here is your updated schedule.');
            if (window.AutismateNav.getCurrentScreen() === 'screen-routine') render();
            if (window.AutismateNav.getCurrentScreen() === 'screen-caregiver-dashboard') {
              window.AutismateCaregiver.render();
            }
            window.AutismateNav.showToast(existing ? 'Routine updated.' : 'Activity added to routine.');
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
    document.getElementById('btn-add-routine')?.addEventListener('click', () => openActivityModal(null));
  }

  return { init, render, openActivityModal, getNextActivity, notifyRoutineChanged };
})();
