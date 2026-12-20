/**
 * Frontend Academy — Custom Cinema Video Player (`docs/assets/video-player.js`)
 * -----------------------------------------------------------------------------
 * Enhances declarative `.fa-video[data-video-src]` blocks into accessible,
 * zero-CLS, file://-compatible custom players:
 *   - Lazy metadata loading via IntersectionObserver (fast initial page load)
 *   - Single-active-audio coordinator (starting one video pauses any other)
 *   - Synchronized Bilingual Subtitles (KA / EN / Off) stored in localStorage
 *   - Scrubbing timeline, Mute/Unmute, Speed (0.75×–1.5×), Loop toggle & Fullscreen
 *   - Keyboard controls: Space/K (play/pause), ←/→ (seek), M (mute), C (captions), L (loop), F (fullscreen)
 */
(function () {
  'use strict';

  const CC_STORAGE_KEY = 'frontend-academy:video-cc-lang';
  const SPEEDS = [0.75, 1, 1.25, 1.5];
  const players = [];

  function getSavedCcLang() {
    try {
      const v = localStorage.getItem(CC_STORAGE_KEY);
      if (v === 'ka' || v === 'en' || v === 'off') return v;
    } catch (e) { /* storage disabled */ }
    return 'ka';
  }

  function saveCcLang(lang) {
    try {
      localStorage.setItem(CC_STORAGE_KEY, lang);
    } catch (e) { /* storage disabled */ }
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const total = Math.round(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m + ':' + String(s).padStart(2, '0');
  }

  function parseCues(root) {
    const script = root.querySelector('script.fa-video-cues');
    if (!script) return [];
    try {
      const parsed = JSON.parse(script.textContent);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  const SVG_PLAY_BIG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 6.8v10.4a.9.9 0 0 0 1.38.76l8.2-5.2a.9.9 0 0 0 0-1.52l-8.2-5.2a.9.9 0 0 0-1.38.76Z"/></svg>';
  const SVG_REPLAY_BIG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-4.9 6H5.05A7 7 0 1 0 12 5Z"/></svg>';
  const SVG_EXPAND = '<svg class="fa-v-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
  const SVG_LOOP = '<svg class="fa-v-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>';

  let sharedCcLang = getSavedCcLang();

  function broadcastCcLang(lang) {
    sharedCcLang = lang;
    saveCcLang(lang);
    players.forEach(function (p) { p.syncCcUI(); });
  }

  function pauseOthers(activeVideo) {
    players.forEach(function (p) {
      if (p.video !== activeVideo && !p.video.paused) {
        p.video.pause();
      }
    });
  }

  function initPlayer(root) {
    if (root.dataset.faVideoReady) return;
    root.dataset.faVideoReady = 'true';

    const src = root.dataset.videoSrc || '';
    const title = root.dataset.videoTitle || '3D Explainer Animation';
    const badge = root.dataset.videoBadge || '0:15 · 3D Audio';
    const defaultLoop = root.dataset.videoLoop === 'true';
    const captionHtml = (root.querySelector('.fa-video-caption-src') || {}).innerHTML || '';
    const cues = parseCues(root);

    const mediaSrc = src.indexOf('#') === -1 ? src + '#t=0.05' : src;

    root.innerHTML =
      '<div class="fa-video-head">' +
        '<div class="fa-video-title-wrap">' +
          '<span class="fa-video-title"><fa-icon name="video"></fa-icon> ' + title + '</span>' +
          '<span class="fa-video-badge">' + badge + '</span>' +
        '</div>' +
        (cues.length
          ? '<div class="fa-video-cc-group" role="group" aria-label="Subtitles language">' +
              '<span class="fa-video-cc-label">CC</span>' +
              '<button type="button" class="fa-video-cc-btn" data-cc="ka">KA</button>' +
              '<button type="button" class="fa-video-cc-btn" data-cc="en">EN</button>' +
              '<button type="button" class="fa-video-cc-btn" data-cc="off">Off</button>' +
            '</div>'
          : '') +
      '</div>' +
      '<div class="fa-video-stage">' +
        '<video class="fa-video-el" playsinline preload="metadata" src="' + mediaSrc.replace(/"/g, '&quot;') + '" aria-label="' + title.replace(/"/g, '&quot;') + '"></video>' +
        '<button type="button" class="fa-video-bigplay" aria-label="Play 3D animation">' + SVG_PLAY_BIG + '</button>' +
        '<div class="fa-video-subtitle" hidden><span class="fa-video-subtitle-text"></span></div>' +
        '<div class="fa-video-bar">' +
          '<button type="button" class="fa-video-ctrl" data-v-act="toggle" aria-label="Play"><fa-icon name="play"></fa-icon></button>' +
          '<div class="fa-video-scrub-wrap">' +
            '<input type="range" class="fa-video-scrub" min="0" max="1000" value="0" step="1" aria-label="Seek video timeline">' +
          '</div>' +
          '<span class="fa-video-time" data-v-time>0:00 / 0:15</span>' +
          '<button type="button" class="fa-video-ctrl" data-v-act="mute" aria-label="Mute audio"><fa-icon name="speaker"></fa-icon></button>' +
          '<button type="button" class="fa-video-ctrl" data-v-act="speed" aria-label="Playback speed" title="Playback speed">1×</button>' +
          '<button type="button" class="fa-video-ctrl" data-v-act="loop" aria-pressed="' + String(defaultLoop) + '" aria-label="Toggle loop" title="Loop animation">' + SVG_LOOP + '</button>' +
          '<button type="button" class="fa-video-ctrl" data-v-act="fs" aria-label="Fullscreen" title="Fullscreen">' + SVG_EXPAND + '</button>' +
        '</div>' +
      '</div>' +
      (captionHtml ? '<div class="fa-video-foot">' + captionHtml + '</div>' : '');

    const stage = root.querySelector('.fa-video-stage');
    const video = root.querySelector('.fa-video-el');
    const bigPlay = root.querySelector('.fa-video-bigplay');
    const subWrap = root.querySelector('.fa-video-subtitle');
    const subText = root.querySelector('.fa-video-subtitle-text');
    const btnToggle = root.querySelector('[data-v-act="toggle"]');
    const scrub = root.querySelector('.fa-video-scrub');
    const timeEl = root.querySelector('[data-v-time]');
    const btnMute = root.querySelector('[data-v-act="mute"]');
    const btnSpeed = root.querySelector('[data-v-act="speed"]');
    const btnLoop = root.querySelector('[data-v-act="loop"]');
    const btnFs = root.querySelector('[data-v-act="fs"]');
    const ccBtns = Array.from(root.querySelectorAll('[data-cc]'));

    video.loop = defaultLoop;
    let speedIdx = 1; // 1x
    let scrubbing = false;
    let endedOnce = false;

    function ensureLoaded() {
      // Metadata & first frame load automatically via preload="metadata"
    }

    function togglePlay() {
      ensureLoaded('auto');
      if (video.paused || video.ended) {
        if (video.ended) video.currentTime = 0;
        pauseOthers(video);
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      } else {
        video.pause();
      }
    }

    function updateTimeline() {
      const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 15;
      const cur = video.currentTime || 0;
      const pct = Math.min(100, Math.max(0, (cur / dur) * 100));
      if (!scrubbing) {
        scrub.value = String(Math.round(pct * 10));
      }
      scrub.style.setProperty('--pct', pct.toFixed(2) + '%');
      timeEl.textContent = formatTime(cur) + ' / ' + formatTime(dur);
      updateSubtitles(cur);
    }

    function updateSubtitles(cur) {
      if (!cues.length || sharedCcLang === 'off') {
        subWrap.hidden = true;
        return;
      }
      const t = cur !== undefined ? cur : (video.currentTime || 0);
      let active = null;
      for (let i = 0; i < cues.length; i++) {
        if (t >= cues[i].start && t <= cues[i].end) {
          active = cues[i];
          break;
        }
      }
      const line = active ? (active[sharedCcLang] || active.en || '') : '';
      if (line && (!video.paused || t > 0.12)) {
        subText.textContent = line;
        subWrap.hidden = false;
      } else {
        subWrap.hidden = true;
      }
    }

    function syncCcUI() {
      ccBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.cc === sharedCcLang));
      });
      updateSubtitles();
    }

    function syncPlayUI() {
      const playing = !video.paused && !video.ended;
      root.classList.toggle('is-playing', playing);
      btnToggle.innerHTML = playing ? '<fa-icon name="pause"></fa-icon>' : '<fa-icon name="play"></fa-icon>';
      btnToggle.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      bigPlay.innerHTML = endedOnce && video.ended ? SVG_REPLAY_BIG : SVG_PLAY_BIG;
      bigPlay.setAttribute('aria-label', endedOnce && video.ended ? 'Replay 3D animation' : 'Play 3D animation');
    }

    function syncMuteUI() {
      const muted = video.muted || video.volume === 0;
      btnMute.innerHTML = muted ? '<fa-icon name="mute"></fa-icon>' : '<fa-icon name="speaker"></fa-icon>';
      btnMute.setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
      btnMute.setAttribute('aria-pressed', String(muted));
    }

    // Wire events
    bigPlay.addEventListener('click', togglePlay);
    video.addEventListener('click', togglePlay);
    btnToggle.addEventListener('click', togglePlay);

    video.addEventListener('dblclick', function () {
      btnFs.click();
    });

    video.addEventListener('play', function () {
      endedOnce = false;
      pauseOthers(video);
      syncPlayUI();
      updateSubtitles();
    });
    video.addEventListener('pause', syncPlayUI);
    video.addEventListener('ended', function () {
      endedOnce = true;
      syncPlayUI();
    });
    video.addEventListener('loadedmetadata', updateTimeline);
    video.addEventListener('timeupdate', updateTimeline);
    video.addEventListener('volumechange', syncMuteUI);

    scrub.addEventListener('input', function () {
      ensureLoaded('auto');
      scrubbing = true;
      const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 15;
      const pct = Number(scrub.value) / 10;
      scrub.style.setProperty('--pct', pct.toFixed(2) + '%');
      video.currentTime = (pct / 100) * dur;
      updateSubtitles(video.currentTime);
    });
    scrub.addEventListener('change', function () {
      scrubbing = false;
    });

    btnMute.addEventListener('click', function () {
      video.muted = !video.muted;
      syncMuteUI();
    });

    btnSpeed.addEventListener('click', function () {
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      const rate = SPEEDS[speedIdx];
      video.playbackRate = rate;
      btnSpeed.textContent = rate + '×';
    });

    btnLoop.addEventListener('click', function () {
      video.loop = !video.loop;
      btnLoop.setAttribute('aria-pressed', String(video.loop));
    });

    btnFs.addEventListener('click', function () {
      const doc = document;
      if (doc.fullscreenElement) {
        doc.exitFullscreen().catch(function () {});
      } else if (stage.requestFullscreen) {
        stage.requestFullscreen().catch(function () {});
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    });

    ccBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        broadcastCcLang(btn.dataset.cc);
      });
    });

    // Keyboard shortcuts when focus is inside this video card
    root.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const tag = (e.target && e.target.tagName) || '';
      const isRange = tag === 'INPUT';
      if (e.key === ' ' || e.key === 'k' || e.key === 'K') {
        if (tag === 'BUTTON' && e.key === ' ') return; // let focused button click naturally
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        btnMute.click();
      } else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        btnLoop.click();
      } else if (e.key === 'c' || e.key === 'C') {
        if (cues.length) {
          e.preventDefault();
          const next = sharedCcLang === 'ka' ? 'en' : sharedCcLang === 'en' ? 'off' : 'ka';
          broadcastCcLang(next);
        }
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        btnFs.click();
      } else if (!isRange && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        ensureLoaded('auto');
        const delta = e.key === 'ArrowRight' ? 2 : -2;
        video.currentTime = Math.max(0, Math.min(video.duration || 15, (video.currentTime || 0) + delta));
      }
    });

    players.push({ root: root, video: video, ensureLoaded: ensureLoaded, syncCcUI: syncCcUI });
    syncCcUI();
    syncPlayUI();
    syncMuteUI();
  }

  function bootAll() {
    const cards = Array.from(document.querySelectorAll('.fa-video[data-video-src]'));
    if (!cards.length) return;
    cards.forEach(initPlayer);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootAll);
  } else {
    bootAll();
  }

  window.FaVideoPlayer = { refresh: bootAll, setSubtitles: broadcastCcLang };
})();
