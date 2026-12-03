/**
 * AUTISMATE – Social Stories Module
 * 8 visual stories adapted for Child, Teenager, and Adult profiles.
 */

window.AutismateStories = (function () {
  let activeStoryId = null;
  let stepIndex = 0;

  function render() {
    const root = document.getElementById('stories-root');
    if (!root) return;

    const stories = window.AutismateStoriesData || [];
    const age = window.AutismateStorage.getState().profile.ageGroup || 'child';

    if (!activeStoryId) {
      root.innerHTML = `
        <div class="stories-grid">
          ${stories
            .map(
              (story) => `
            <button type="button" class="card story-select-card" data-story-id="${story.id}" style="text-align:left;display:flex;flex-direction:column;gap:10px;background:${story.color};">
              <span style="font-size:2.4rem;" aria-hidden="true">${story.icon}</span>
              <h2 style="margin:0;font-size:1.2rem;color:#132247;">${story.title}</h2>
              <p style="margin:0;color:#2C3E57;">${story.summary[age] || story.summary.child}</p>
              <span class="pill-tag" style="margin-top:auto;background:rgba(255,255,255,0.8);color:#132247;">Read Story →</span>
            </button>
          `
            )
            .join('')}
        </div>
      `;

      document.querySelectorAll('.story-select-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeStoryId = btn.getAttribute('data-story-id');
          stepIndex = 0;
          render();
        });
      });
      return;
    }

    const story = stories.find((s) => s.id === activeStoryId) || stories[0];
    const steps = story.steps[age] || story.steps.child;
    const step = steps[stepIndex] || steps[0];

    const stepDotsHtml = steps
      .map(
        (_, i) =>
          `<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${
            i === stepIndex ? 'var(--accent-primary)' : 'var(--border-color)'
          };" aria-hidden="true"></span>`
      )
      .join('');

    root.innerHTML = `
      <div class="card story-reader-card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:16px;">
          <button type="button" id="btn-story-list" class="btn btn-outline btn-sm">← All Stories</button>
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="display:inline-flex;gap:6px;align-items:center;">${stepDotsHtml}</span>
            <span class="pill-tag info">Step ${stepIndex + 1} of ${steps.length}</span>
          </div>
        </div>

        <div class="story-step-art" style="background:${story.color};">
          <div style="text-align:center;">
            <div style="font-size:3.6rem;line-height:1;" aria-hidden="true">${story.icon}</div>
            <div style="font-weight:800;margin-top:10px;color:#132247;font-size:1.15rem;">${story.title}</div>
            <div style="font-size:0.9rem;color:#2C3E57;margin-top:4px;">${story.summary[age] || story.summary.child}</div>
          </div>
        </div>

        <h2 style="margin:0 0 8px;">${step.heading}</h2>
        <p style="font-size:1.18rem;line-height:1.6;margin:0 0 22px;">${step.text}</p>

        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;">
          <button type="button" id="btn-story-read" class="btn btn-secondary">🔊 Read Aloud</button>
          <div style="display:flex;gap:10px;">
            <button type="button" id="btn-story-prev" class="btn btn-outline" ${stepIndex === 0 ? 'disabled' : ''}>← Previous</button>
            <button type="button" id="btn-story-next" class="btn btn-primary">
              ${stepIndex < steps.length - 1 ? 'Next →' : 'Finish Story ✓'}
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-story-list')?.addEventListener('click', () => {
      activeStoryId = null;
      stepIndex = 0;
      render();
    });

    document.getElementById('btn-story-read')?.addEventListener('click', () => {
      window.AutismateAudio.speak(`${step.heading}. ${step.text}`, true);
    });

    document.getElementById('btn-story-prev')?.addEventListener('click', () => {
      if (stepIndex > 0) {
        stepIndex -= 1;
        render();
      }
    });

    document.getElementById('btn-story-next')?.addEventListener('click', () => {
      if (stepIndex < steps.length - 1) {
        stepIndex += 1;
        render();
      } else {
        window.AutismateNav.showToast(`Finished "${story.title}"!`);
        activeStoryId = null;
        stepIndex = 0;
        render();
      }
    });
  }

  return { render };
})();
