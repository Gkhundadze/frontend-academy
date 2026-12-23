/**
 * Frontend Academy — Georgian Audio Mentor & Comprehension Check (.fa-tutor)
 *
 * Declarative, zero-build, file://-safe audio explainer + end-of-clip quiz.
 * Automatically pauses any other active <audio> or <video> on the page when
 * playback starts, plays spoken Georgian reactions (ok / hint) on answer,
 * and remembers completed cards in localStorage.
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'fa-audio-tutor-done';
  const SPEEDS = [1, 1.25, 1.5, 0.85];
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  const SVG_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.8v12.4a.9.9 0 0 0 1.38.76l9.6-6.2a.9.9 0 0 0 0-1.52l-9.6-6.2A.9.9 0 0 0 8 5.8Z"/></svg>';
  const SVG_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.5" height="14" rx="1.2"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.2"/></svg>';

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function loadDoneSet() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  }

  function markDone(id) {
    try {
      const set = loadDoneSet();
      set.add(id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
    } catch { /* ignore storage errors */ }
  }

  // Pause every other <audio> and <video> element on the page
  function pauseOtherMedia(exceptEl) {
    document.querySelectorAll('audio, video').forEach((media) => {
      if (media !== exceptEl && !media.paused) {
        media.pause();
      }
    });
  }

  function initTutor(root) {
    if (root.dataset.tutorReady === 'true') return;
    const dataScript = root.querySelector('.fa-tutor-data');
    if (!dataScript) return;

    let data;
    try {
      data = JSON.parse(dataScript.textContent);
    } catch {
      return;
    }

    root.dataset.tutorReady = 'true';
    const tutorId = root.dataset.tutorId || data.id || 'tutor';
    const doneSet = loadDoneSet();
    let passed = doneSet.has(tutorId);
    let speedIdx = 0;

    // Build DOM
    root.innerHTML = `
      <div class="fa-tutor-head">
        <div class="fa-tutor-title-wrap">
          <span class="fa-tutor-title"><fa-icon name="speaker"></fa-icon> ${esc(data.title || 'აუდიო-მენტორი')}</span>
          <span class="fa-tutor-badge" data-tutor-badge>${passed ? 'ჩაბარებულია ✓' : esc(data.badge || 'KA აუდიო · ქვიზი')}</span>
        </div>
        <div class="fa-tutor-head-actions">
          <button type="button" class="fa-tutor-pill-btn" data-act="transcript" aria-expanded="false">
            <fa-icon name="book"></fa-icon> ტექსტი
          </button>
        </div>
      </div>

      <div class="fa-tutor-deck">
        <button type="button" class="fa-tutor-play" data-act="play" aria-label="აუდიო-ახსნის ჩართვა">
          ${SVG_PLAY}
        </button>
        <div class="fa-tutor-track-col">
          <div class="fa-tutor-meta-row">
            <span class="fa-tutor-status" data-tutor-status>
              <span class="fa-tutor-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
              <span data-status-text>მოუსმინე მოკლე ქართულ ახსნას და უპასუხე შეკითხვას</span>
            </span>
            <span class="fa-tutor-time" data-tutor-time>0:00 / 0:00</span>
          </div>
          <input type="range" class="fa-tutor-range" data-tutor-range min="0" max="1000" value="0" aria-label="აუდიოს პროგრესი">
          <div class="fa-tutor-controls">
            <div class="fa-tutor-controls-left">
              <button type="button" class="fa-tutor-pill-btn" data-act="speed" title="სიჩქარის შეცვლა">1×</button>
              <button type="button" class="fa-tutor-pill-btn" data-act="restart" title="თავიდან დაკვრა">
                <fa-icon name="reset"></fa-icon> თავიდან
              </button>
            </div>
            <button type="button" class="fa-tutor-quiz-toggle" data-act="toggle-quiz" aria-expanded="false">
              <fa-icon name="question"></fa-icon> შეკითხვაზე გადასვლა
            </button>
          </div>
        </div>
      </div>

      <div class="fa-tutor-transcript" data-tutor-transcript hidden>
        <p>${esc(data.transcript || '')}</p>
      </div>

      <div class="fa-tutor-quiz" data-tutor-quiz hidden>
        <div class="fa-tutor-q-head">
          <p class="fa-tutor-question">${esc(data.question || '')}</p>
        </div>
        <div class="fa-tutor-options" role="group" aria-label="პასუხის ვარიანტები">
          ${(data.options || []).map((opt, idx) => `
            <button type="button" class="fa-tutor-opt" data-opt-idx="${idx}">
              <span class="fa-tutor-opt-letter">${LETTERS[idx] || idx + 1}</span>
              <span>${esc(opt.label)}</span>
            </button>
          `).join('')}
        </div>
        <div class="fa-tutor-feedback" data-tutor-feedback hidden aria-live="polite"></div>
      </div>

      <audio preload="metadata" data-audio="main" src="${esc(data.audioMain || '')}"></audio>
      <audio preload="none" data-audio="reaction"></audio>
    `;

    if (passed) root.classList.add('is-passed');

    const audioMain = root.querySelector('[data-audio="main"]');
    const audioReaction = root.querySelector('[data-audio="reaction"]');
    const btnPlay = root.querySelector('[data-act="play"]');
    const btnSpeed = root.querySelector('[data-act="speed"]');
    const btnRestart = root.querySelector('[data-act="restart"]');
    const btnTranscript = root.querySelector('[data-act="transcript"]');
    const btnToggleQuiz = root.querySelector('[data-act="toggle-quiz"]');
    const statusText = root.querySelector('[data-status-text]');
    const timeEl = root.querySelector('[data-tutor-time]');
    const rangeEl = root.querySelector('[data-tutor-range]');
    const badgeEl = root.querySelector('[data-tutor-badge]');
    const transcriptEl = root.querySelector('[data-tutor-transcript]');
    const quizEl = root.querySelector('[data-tutor-quiz]');
    const optBtns = Array.from(root.querySelectorAll('.fa-tutor-opt'));
    const fbEl = root.querySelector('[data-tutor-feedback]');

    let activeAudio = audioMain;

    function syncTime() {
      const dur = audioMain.duration || 0;
      const cur = audioMain.currentTime || 0;
      const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
      rangeEl.value = String(Math.round(pct * 10));
      rangeEl.style.setProperty('--pct', pct.toFixed(1) + '%');
      timeEl.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
    }

    function setPlayingUI(isPlaying, label) {
      root.classList.toggle('is-playing', isPlaying);
      btnPlay.innerHTML = isPlaying ? SVG_PAUSE : SVG_PLAY;
      btnPlay.setAttribute('aria-label', isPlaying ? 'დაპაუზება' : 'აუდიო-ახსნის ჩართვა');
      if (label) statusText.textContent = label;
    }

    function openQuiz() {
      quizEl.hidden = false;
      btnToggleQuiz.setAttribute('aria-expanded', 'true');
      btnToggleQuiz.innerHTML = '<fa-icon name="question"></fa-icon> შეკითხვის დამალვა';
    }

    function closeQuiz() {
      quizEl.hidden = true;
      btnToggleQuiz.setAttribute('aria-expanded', 'false');
      btnToggleQuiz.innerHTML = '<fa-icon name="question"></fa-icon> შეკითხვაზე გადასვლა';
    }

    function playClip(audioEl, statusLabel) {
      pauseOtherMedia(audioEl);
      activeAudio = audioEl;
      audioEl.playbackRate = SPEEDS[speedIdx];
      const p = audioEl.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      setPlayingUI(true, statusLabel);
    }

    function playReaction(src, statusLabel) {
      if (!src) return;
      if (audioReaction.getAttribute('src') !== src) {
        audioReaction.setAttribute('src', src);
        audioReaction.load();
      }
      audioReaction.currentTime = 0;
      playClip(audioReaction, statusLabel);
    }

    // Main audio events
    audioMain.addEventListener('loadedmetadata', syncTime);
    audioMain.addEventListener('timeupdate', syncTime);
    audioMain.addEventListener('play', () => {
      pauseOtherMedia(audioMain);
      activeAudio = audioMain;
      setPlayingUI(true, 'მენტორი გიხსნის თემას…');
    });
    audioMain.addEventListener('pause', () => {
      if (activeAudio === audioMain) setPlayingUI(false, 'დაპაუზებულია — შეგიძლია გააგრძელო');
    });
    audioMain.addEventListener('ended', () => {
      setPlayingUI(false, 'ახსნა დასრულდა — აირჩიე სწორი პასუხი ქვემოთ!');
      openQuiz();
    });

    // Reaction audio events
    audioReaction.addEventListener('ended', () => {
      if (activeAudio === audioReaction) {
        setPlayingUI(false, passed ? 'შესანიშნავია! თემა ჩაბარებულია.' : 'სცადე კიდევ ერთხელ!');
      }
    });
    audioReaction.addEventListener('pause', () => {
      if (activeAudio === audioReaction && !audioReaction.ended) setPlayingUI(false);
    });

    // Controls
    btnPlay.addEventListener('click', () => {
      if (!activeAudio.paused) {
        activeAudio.pause();
      } else {
        if (audioMain.ended) audioMain.currentTime = 0;
        playClip(audioMain, 'მენტორი გიხსნის თემას…');
      }
    });

    rangeEl.addEventListener('input', () => {
      const dur = audioMain.duration || 0;
      if (dur > 0) {
        audioMain.currentTime = (Number(rangeEl.value) / 1000) * dur;
        syncTime();
      }
    });

    btnSpeed.addEventListener('click', () => {
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      const rate = SPEEDS[speedIdx];
      [audioMain, audioReaction].forEach((a) => { a.playbackRate = rate; });
      btnSpeed.textContent = `${rate}×`;
    });

    btnRestart.addEventListener('click', () => {
      audioMain.currentTime = 0;
      syncTime();
      playClip(audioMain, 'მენტორი გიხსნის თემას…');
    });

    btnTranscript.addEventListener('click', () => {
      const next = transcriptEl.hidden;
      transcriptEl.hidden = !next;
      btnTranscript.setAttribute('aria-expanded', String(next));
    });

    btnToggleQuiz.addEventListener('click', () => {
      if (quizEl.hidden) openQuiz();
      else closeQuiz();
    });

    // Quiz answer handling (supports per-option logical audio via opt.audio)
    optBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.optIdx);
        const opt = (data.options || [])[idx];
        if (!opt) return;

        optBtns.forEach((b) => b.classList.remove('is-wrong', 'is-correct'));

        if (opt.correct) {
          const clipSrc = opt.audio || data.audioOk || '';
          btn.classList.add('is-correct');
          passed = true;
          root.classList.add('is-passed');
          badgeEl.textContent = 'ჩაბარებულია ✓';
          markDone(tutorId);

          fbEl.hidden = false;
          fbEl.className = 'fa-tutor-feedback is-correct';
          fbEl.innerHTML = `
            <div class="fa-tutor-fb-text">
              <fa-icon name="check"></fa-icon>
              <div>${esc(opt.explain || 'სწორია!')}</div>
            </div>
            ${clipSrc ? '<button type="button" class="fa-tutor-pill-btn" data-replay-fb><fa-icon name="speaker"></fa-icon> ხმით მოსმენა</button>' : ''}
          `;
          if (clipSrc) playReaction(clipSrc, 'სწორია! მენტორის რეაქცია…');
          const replayBtn = fbEl.querySelector('[data-replay-fb]');
          if (replayBtn && clipSrc) {
            replayBtn.addEventListener('click', () => playReaction(clipSrc, 'სწორია! მენტორის რეაქცია…'));
          }
        } else {
          const clipSrc = opt.audio || data.audioHint || '';
          btn.classList.add('is-wrong');
          fbEl.hidden = false;
          fbEl.className = 'fa-tutor-feedback is-wrong';
          fbEl.innerHTML = `
            <div class="fa-tutor-fb-text">
              <fa-icon name="warn"></fa-icon>
              <div>${esc(opt.explain || 'სცადე კიდევ ერთხელ!')}</div>
            </div>
            ${clipSrc ? '<button type="button" class="fa-tutor-pill-btn" data-replay-fb><fa-icon name="speaker"></fa-icon> თავიდან მოსმენა</button>' : ''}
          `;
          if (clipSrc) playReaction(clipSrc, 'მენტორის ახსნა…');
          const replayBtn = fbEl.querySelector('[data-replay-fb]');
          if (replayBtn && clipSrc) {
            replayBtn.addEventListener('click', () => playReaction(clipSrc, 'მენტორის ახსნა…'));
          }
        }
      });
    });

    syncTime();
  }

  function initAll() {
    document.querySelectorAll('.fa-tutor').forEach(initTutor);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll, { once: true });
  } else {
    initAll();
  }
})();
