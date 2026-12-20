/**
 * Frontend Academy — Quick Search (Command Palette)
 * -------------------------------------------------
 * Zero-build, offline & file:// compatible client-side search across all
 * 53 lessons, 974 h2/h3 sections, technical keywords and 7 practice projects.
 *
 * Shortcuts:
 *   Ctrl+K / Cmd+K   Toggle Command Palette from anywhere
 *   /                Open Command Palette (when not typing in a field)
 *   ↑ / ↓ / Enter    Navigate and open results
 *   Esc              Close
 */
(function () {
  'use strict';

  const RECENT_KEY = 'frontend-academy:recent-lessons';
  const IS_MAC = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
  const SHORTCUT_LABEL = IS_MAC ? '⌘K' : 'Ctrl K';
  const ASSETS_BASE = window.FA_ASSETS_BASE || (document.querySelector('.dashboard') ? 'docs/assets/' : 'assets/');
  const IS_DASHBOARD = !!document.querySelector('.dashboard');

  const QUICK_TOPICS = [
    'BIOS / UEFI',
    'UTF-8',
    'Flexbox',
    'CSS Grid',
    'Event Loop',
    'Promise.all',
    'useState',
    ':has()',
  ];

  const FILTER_TABS = [
    { key: 'all',         label: 'All' },
    { key: 'foundations', label: 'Foundations' },
    { key: 'html',        label: 'HTML' },
    { key: 'css',         label: 'CSS' },
    { key: 'js',          label: 'JS' },
    { key: 'ts',          label: 'TypeScript' },
    { key: 'react',       label: 'React' },
    { key: 'design',      label: 'Design' },
    { key: 'skills',      label: 'Skills' },
    { key: 'proj',        label: 'Projects' },
  ];

  let indexPromise = null;
  let modalEl = null;
  let inputEl = null;
  let clearBtnEl = null;
  let tabsEl = null;
  let resultsEl = null;
  let statusEl = null;

  let isOpen = false;
  let activeFilter = 'all';
  let visualsOnly = false;
  let activeIndex = 0;
  let flatItems = [];
  let lastFocused = null;

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function escRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlightText(text, tokens) {
    const safe = esc(text);
    if (!tokens || !tokens.length) return safe;
    const valid = tokens.filter((t) => t.length >= 2).map((t) => escRegex(esc(t)));
    if (!valid.length) return safe;
    const re = new RegExp('(' + valid.join('|') + ')', 'gi');
    return safe.replace(re, '<mark>$1</mark>');
  }

  function resolveLessonUrl(href, hash) {
    const base = IS_DASHBOARD ? 'docs/' + href : href;
    return hash ? base + '#' + encodeURIComponent(hash) : base;
  }

  function resolveProjectUrl(href) {
    // href in index is 'projects/<name>/index.html'
    return IS_DASHBOARD ? href : '../' + href;
  }

  function currentDocFile() {
    if (IS_DASHBOARD) return '';
    return window.location.pathname.split('/').pop() || '';
  }

  function ensureIndex() {
    if (window.FA_SEARCH_INDEX) return Promise.resolve(window.FA_SEARCH_INDEX);
    if (indexPromise) return indexPromise;
    indexPromise = new Promise(function (resolve, reject) {
      const script = document.createElement('script');
      script.src = ASSETS_BASE + 'search-index.js';
      script.onload = function () {
        if (window.FA_SEARCH_INDEX) resolve(window.FA_SEARCH_INDEX);
        else reject(new Error('Search index did not initialize'));
      };
      script.onerror = function () {
        indexPromise = null;
        reject(new Error('Could not load search-index.js'));
      };
      document.head.appendChild(script);
    });
    return indexPromise;
  }

  function getRecentLessons() {
    try {
      const list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function scoreMatch(query, tokens, fields) {
    const titleL = fields.title.toLowerCase();
    const altL = (fields.alt || '').toLowerCase();
    const kwL = (fields.kw || '').toLowerCase();
    const descL = (fields.desc || '').toLowerCase();
    const partL = (fields.part || '').toLowerCase();
    const parentL = (fields.parent || '').toLowerCase();
    const combined = titleL + ' ' + altL + ' ' + kwL + ' ' + descL + ' ' + partL + ' ' + parentL;

    // Every whitespace-separated token must appear somewhere in the item
    for (let i = 0; i < tokens.length; i++) {
      if (!combined.includes(tokens[i])) return 0;
    }

    let score = 0;

    // Full-query phrase boosts
    if (titleL === query || altL === query) score += 160;
    else if (titleL.startsWith(query) || altL.startsWith(query)) score += 105;
    else if (titleL.includes(query) || altL.includes(query)) score += 70;
    else if (kwL.includes(query)) score += 50;

    // Per-token scoring
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (titleL.includes(tok)) {
        score += 30;
        const pos = titleL.indexOf(tok);
        if (pos === 0 || /[\s\-_.:/(<]/.test(titleL[pos - 1])) score += 14;
      } else if (altL.includes(tok)) {
        score += 24;
      }
      if (kwL) {
        if ((' ' + kwL + ' ').includes(' ' + tok + ' ')) score += 36;
        else if (kwL.includes(tok)) score += 18;
      }
      if (parentL && parentL.includes(tok)) score += 12;
      if (partL && partL.includes(tok)) score += 10;
      if (descL && descL.includes(tok)) score += 9;
    }

    return score;
  }

  function runSearch(rawQuery, filterKey, onlyVisuals) {
    const idx = window.FA_SEARCH_INDEX;
    if (!idx) return [];

    const q = String(rawQuery || '').trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const results = [];

    // Visuals-only quick view (with or without query)
    if (onlyVisuals) {
      idx.lessons.forEach(function (les) {
        if (!les.w) return;
        if (filterKey !== 'all' && les.p !== filterKey) return;
        const partMeta = idx.parts[les.p] || {};
        let score = 100 + les.w;
        if (tokens.length) {
          score = scoreMatch(q, tokens, {
            title: les.t,
            alt: les.ht,
            kw: les.k,
            desc: les.d,
            part: partMeta.full || les.p,
          });
          if (!score) return;
        }
        results.push({
          kind: 'lesson',
          score,
          title: les.t,
          sub: les.d || partMeta.full || '',
          part: les.p,
          partLabel: partMeta.label || les.p,
          icon: les.ic || partMeta.icon || 'book',
          widgets: les.w,
          url: resolveLessonUrl(les.h),
          href: les.h,
        });
      });
      results.sort((a, b) => b.score - a.score);
      return results;
    }

    if (!tokens.length) return [];

    // 1. Lessons
    idx.lessons.forEach(function (les) {
      if (filterKey !== 'all' && les.p !== filterKey) return;
      const partMeta = idx.parts[les.p] || {};
      const base = scoreMatch(q, tokens, {
        title: les.t,
        alt: les.ht,
        kw: les.k,
        desc: les.d,
        part: partMeta.full || les.p,
      });
      if (!base) return;
      results.push({
        kind: 'lesson',
        score: base + 22,
        title: les.t,
        sub: les.d || partMeta.full || '',
        part: les.p,
        partLabel: partMeta.label || les.p,
        icon: les.ic || partMeta.icon || 'book',
        widgets: les.w || 0,
        url: resolveLessonUrl(les.h),
        href: les.h,
      });
    });

    // 2. Projects
    if (filterKey === 'all' || filterKey === 'proj') {
      const wantsProject = q.includes('project');
      idx.projects.forEach(function (proj) {
        const base = scoreMatch(q, tokens, {
          title: proj.t,
          kw: proj.k,
          desc: proj.d,
          part: 'practice project projects',
        });
        if (!base) return;
        results.push({
          kind: 'project',
          score: base + (wantsProject ? 45 : 24),
          title: proj.t,
          sub: proj.d || 'Practice Project',
          part: 'proj',
          partLabel: 'Project',
          icon: proj.ic || 'wrench',
          widgets: 0,
          url: resolveProjectUrl(proj.h),
          href: proj.h,
          newTab: true,
        });
      });
    }

    // 3. Sections (h2 / h3)
    if (filterKey !== 'proj') {
      idx.sections.forEach(function (sec) {
        const les = idx.lessons[sec.li];
        if (!les) return;
        if (filterKey !== 'all' && les.p !== filterKey) return;
        const partMeta = idx.parts[les.p] || {};
        const base = scoreMatch(q, tokens, {
          title: sec.t,
          kw: sec.k,
          desc: sec.s,
          part: partMeta.full || les.p,
          parent: les.t,
        });
        if (!base) return;
        // Prefer h2 slightly over h3 on ties
        const levelBoost = sec.l === 2 ? 4 : 0;
        results.push({
          kind: 'section',
          score: base + levelBoost,
          title: sec.t,
          sub: sec.s || '',
          parentTitle: les.t,
          part: les.p,
          partLabel: partMeta.label || les.p,
          icon: sec.l === 2 ? 'pin' : 'link',
          level: sec.l,
          url: resolveLessonUrl(les.h, sec.id),
          href: les.h,
          hash: sec.id,
        });
      });
    }

    results.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.title.localeCompare(b.title);
    });

    // Limit sections per lesson to avoid one long page flooding all 24 slots
    const perLesson = {};
    const capped = [];
    for (let i = 0; i < results.length && capped.length < 24; i++) {
      const r = results[i];
      if (r.kind === 'section') {
        perLesson[r.href] = (perLesson[r.href] || 0) + 1;
        if (perLesson[r.href] > 4) continue;
      }
      capped.push(r);
    }
    return capped;
  }

  function buildModal() {
    if (modalEl) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'fa-search-backdrop';
    backdrop.id = 'fa-search-modal';
    backdrop.hidden = true;
    backdrop.innerHTML =
      '<div class="fa-search-dialog" role="dialog" aria-modal="true" aria-label="Search Frontend Academy">' +
        '<div class="fa-search-header">' +
          '<fa-icon name="search" class="fa-search-ico"></fa-icon>' +
          '<input type="search" class="fa-search-input" id="fa-search-input" ' +
            'placeholder="Search lessons, sections, CSS/JS/React concepts, projects…" ' +
            'autocomplete="off" spellcheck="false" role="combobox" ' +
            'aria-expanded="true" aria-controls="fa-search-results" aria-autocomplete="list">' +
          '<button type="button" class="fa-search-clear" id="fa-search-clear" aria-label="Clear search" hidden>Clear</button>' +
          '<button type="button" class="fa-search-esc" data-search-close aria-label="Close search"><kbd>Esc</kbd></button>' +
        '</div>' +
        '<div class="fa-search-filters" id="fa-search-tabs" role="tablist" aria-label="Filter by course section"></div>' +
        '<div class="fa-search-body" id="fa-search-results" role="listbox" aria-label="Search results"></div>' +
        '<div class="fa-search-footer">' +
          '<div class="fa-search-hints">' +
            '<span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>' +
            '<span><kbd>↵</kbd> Open</span>' +
            '<span><kbd>Esc</kbd> Close</span>' +
          '</div>' +
          '<span class="fa-search-status" id="fa-search-status" role="status" aria-live="polite"></span>' +
        '</div>' +
      '</div>';

    document.body.appendChild(backdrop);

    modalEl = backdrop;
    inputEl = backdrop.querySelector('#fa-search-input');
    clearBtnEl = backdrop.querySelector('#fa-search-clear');
    tabsEl = backdrop.querySelector('#fa-search-tabs');
    resultsEl = backdrop.querySelector('#fa-search-results');
    statusEl = backdrop.querySelector('#fa-search-status');

    // Render filter tabs
    tabsEl.innerHTML =
      FILTER_TABS.map(function (t) {
        return '<button type="button" class="fa-search-tab" role="tab" data-filter="' + t.key + '" aria-selected="' + (t.key === 'all' ? 'true' : 'false') + '">' + t.label + '</button>';
      }).join('') +
      '<button type="button" class="fa-search-tab fa-search-tab-visuals" data-visuals-toggle aria-pressed="false">' +
        '<fa-icon name="sparkle"></fa-icon> Animated' +
      '</button>';

    // Backdrop click closes modal
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop || e.target.closest('[data-search-close]')) {
        closeSearch();
      }
    });

    // Category filter click
    tabsEl.addEventListener('click', function (e) {
      const visBtn = e.target.closest('[data-visuals-toggle]');
      if (visBtn) {
        visualsOnly = !visualsOnly;
        visBtn.setAttribute('aria-pressed', String(visualsOnly));
        activeIndex = 0;
        renderResults();
        inputEl.focus();
        return;
      }
      const tab = e.target.closest('[data-filter]');
      if (!tab) return;
      activeFilter = tab.dataset.filter;
      tabsEl.querySelectorAll('[data-filter]').forEach(function (el) {
        el.setAttribute('aria-selected', String(el === tab));
      });
      activeIndex = 0;
      renderResults();
      inputEl.focus();
    });

    // Typing updates search immediately
    inputEl.addEventListener('input', function () {
      activeIndex = 0;
      clearBtnEl.hidden = !inputEl.value;
      renderResults();
    });

    clearBtnEl.addEventListener('click', function () {
      inputEl.value = '';
      clearBtnEl.hidden = true;
      visualsOnly = false;
      const visBtn = tabsEl.querySelector('[data-visuals-toggle]');
      if (visBtn) visBtn.setAttribute('aria-pressed', 'false');
      activeIndex = 0;
      renderResults();
      inputEl.focus();
    });

    // Keyboard navigation inside modal
    inputEl.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (flatItems.length) setActive((activeIndex + 1) % flatItems.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (flatItems.length) setActive((activeIndex - 1 + flatItems.length) % flatItems.length);
      } else if (e.key === 'Enter') {
        if (flatItems.length && flatItems[activeIndex]) {
          e.preventDefault();
          navigateToItem(flatItems[activeIndex]);
        }
      }
    });

    // Click & hover inside results container
    resultsEl.addEventListener('click', function (e) {
      const topicBtn = e.target.closest('[data-quick-topic]');
      if (topicBtn) {
        inputEl.value = topicBtn.dataset.quickTopic;
        clearBtnEl.hidden = false;
        visualsOnly = false;
        const visBtn = tabsEl.querySelector('[data-visuals-toggle]');
        if (visBtn) visBtn.setAttribute('aria-pressed', 'false');
        activeIndex = 0;
        renderResults();
        inputEl.focus();
        return;
      }
      const itemEl = e.target.closest('[data-result-index]');
      if (!itemEl) return;
      const item = flatItems[Number(itemEl.dataset.resultIndex)];
      if (item) {
        e.preventDefault();
        navigateToItem(item);
      }
    });

    resultsEl.addEventListener('mousemove', function (e) {
      const itemEl = e.target.closest('[data-result-index]');
      if (!itemEl) return;
      const idx = Number(itemEl.dataset.resultIndex);
      if (idx !== activeIndex) setActive(idx, false);
    });
  }

  function setActive(index, scroll) {
    if (scroll === undefined) scroll = true;
    activeIndex = index;
    const nodes = resultsEl.querySelectorAll('[data-result-index]');
    nodes.forEach(function (n) {
      const on = Number(n.dataset.resultIndex) === activeIndex;
      n.classList.toggle('is-active', on);
      n.setAttribute('aria-selected', String(on));
      if (on) {
        inputEl.setAttribute('aria-activedescendant', n.id);
        if (scroll) n.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function navigateToItem(item) {
    closeSearch();

    if (item.newTab) {
      window.open(item.url, '_blank', 'noopener');
      return;
    }

    // Same-page section jump: scroll directly without reload
    const curFile = currentDocFile();
    if (item.hash && curFile && item.href === curFile) {
      const targetHash = '#' + encodeURIComponent(item.hash);
      if (window.location.hash === targetHash) {
        const el = document.getElementById(item.hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          el.classList.remove('search-target-flash');
          void el.offsetWidth;
          el.classList.add('search-target-flash');
          setTimeout(function () { el.classList.remove('search-target-flash'); }, 1800);
        }
      } else {
        window.location.hash = targetHash;
      }
      return;
    }

    window.location.href = item.url;
  }

  function renderResultRow(item, idx, tokens) {
    const isActive = idx === activeIndex;
    const titleHtml = highlightText(item.title, tokens);
    const subHtml = item.sub ? highlightText(item.sub, tokens) : '';
    const breadcrumb = item.kind === 'section'
      ? '<span class="fa-sr-crumb">' + esc(item.parentTitle) + '</span>'
      : '';
    const widgetsBadge = item.widgets
      ? '<span class="fa-sr-vis"><fa-icon name="sparkle"></fa-icon> ' + item.widgets + ' visuals</span>'
      : '';
    const partBadge = '<span class="fa-sr-part is-' + esc(item.part) + '">' + esc(item.partLabel) + '</span>';

    return (
      '<a href="' + esc(item.url) + '" id="fa-sr-opt-' + idx + '" class="fa-sr-item' + (isActive ? ' is-active' : '') + '" ' +
        'role="option" aria-selected="' + (isActive ? 'true' : 'false') + '" data-result-index="' + idx + '"' +
        (item.newTab ? ' target="_blank" rel="noopener"' : '') + '>' +
        '<span class="fa-sr-icon"><fa-icon name="' + esc(item.icon) + '"></fa-icon></span>' +
        '<span class="fa-sr-main">' +
          '<span class="fa-sr-top">' +
            '<span class="fa-sr-title">' + titleHtml + '</span>' +
            widgetsBadge +
          '</span>' +
          (breadcrumb || subHtml
            ? '<span class="fa-sr-sub">' + breadcrumb + (breadcrumb && subHtml ? ' · ' : '') + subHtml + '</span>'
            : '') +
        '</span>' +
        '<span class="fa-sr-right">' +
          partBadge +
          '<span class="fa-sr-enter" aria-hidden="true">↵</span>' +
        '</span>' +
      '</a>'
    );
  }

  function renderEmptyState() {
    const idx = window.FA_SEARCH_INDEX;
    const recent = getRecentLessons();
    flatItems = [];
    let html = '';

    // 1. Recently visited lessons
    if (recent.length && idx && activeFilter === 'all') {
      const validRecent = [];
      recent.forEach(function (r) {
        const found = idx.lessons.find((l) => l.h === r.h);
        if (!found) return;
        const partMeta = idx.parts[found.p] || {};
        validRecent.push({
          kind: 'lesson',
          title: found.t,
          sub: found.d || partMeta.full || '',
          part: found.p,
          partLabel: partMeta.label || found.p,
          icon: found.ic || partMeta.icon || 'clock',
          widgets: found.w || 0,
          url: resolveLessonUrl(found.h),
          href: found.h,
        });
      });

      if (validRecent.length) {
        html += '<div class="fa-sr-group-label"><fa-icon name="clock"></fa-icon> Recently visited</div>';
        validRecent.slice(0, 5).forEach(function (item) {
          const i = flatItems.length;
          flatItems.push(item);
          html += renderResultRow(item, i, []);
        });
      }
    }

    // 2. If user clicked a specific category chip while query is empty, list its lessons/projects!
    if (idx && activeFilter !== 'all') {
      const partMeta = idx.parts[activeFilter] || {};
      const list = activeFilter === 'proj'
        ? idx.projects.map(function (proj) {
            return {
              kind: 'project',
              title: proj.t,
              sub: proj.d || 'Practice Project',
              part: 'proj',
              partLabel: 'Project',
              icon: proj.ic || 'wrench',
              widgets: 0,
              url: resolveProjectUrl(proj.h),
              href: proj.h,
              newTab: true,
            };
          })
        : idx.lessons
            .filter((l) => l.p === activeFilter)
            .map(function (les) {
              return {
                kind: 'lesson',
                title: les.t,
                sub: les.d || '',
                part: les.p,
                partLabel: partMeta.label || les.p,
                icon: les.ic || partMeta.icon || 'book',
                widgets: les.w || 0,
                url: resolveLessonUrl(les.h),
                href: les.h,
              };
            });

      html += '<div class="fa-sr-group-label">' + esc(partMeta.full || activeFilter) + ' (' + list.length + ')</div>';
      list.forEach(function (item) {
        const i = flatItems.length;
        flatItems.push(item);
        html += renderResultRow(item, i, []);
      });
    } else {
      // 3. Quick topic pills
      html += '<div class="fa-sr-group-label"><fa-icon name="sparkle"></fa-icon> Popular topics</div>';
      html += '<div class="fa-sr-topics">' +
        QUICK_TOPICS.map(function (topic) {
          return '<button type="button" class="fa-sr-topic" data-quick-topic="' + esc(topic) + '">' + esc(topic) + '</button>';
        }).join('') +
        '</div>';
    }

    resultsEl.innerHTML = html;
    if (flatItems.length) {
      activeIndex = Math.min(activeIndex, flatItems.length - 1);
      setActive(activeIndex, false);
    } else {
      inputEl.removeAttribute('aria-activedescendant');
    }

    if (idx) {
      statusEl.textContent = idx.lessons.length + ' lessons · ' + idx.sections.length + ' sections · ' + idx.projects.length + ' projects';
    }
  }

  function renderResults() {
    if (!modalEl) return;
    if (!window.FA_SEARCH_INDEX) {
      resultsEl.innerHTML = '<div class="fa-sr-empty"><fa-icon name="clock"></fa-icon> Loading search index…</div>';
      statusEl.textContent = 'Loading…';
      return;
    }

    const q = inputEl.value.trim();
    if (!q && !visualsOnly) {
      renderEmptyState();
      return;
    }

    const tokens = q ? q.toLowerCase().split(/\s+/).filter(Boolean) : [];
    const hits = runSearch(q, activeFilter, visualsOnly);
    flatItems = hits;

    if (!hits.length) {
      resultsEl.innerHTML =
        '<div class="fa-sr-empty">' +
          '<fa-icon name="search"></fa-icon>' +
          '<p>No results for <strong>“' + esc(q) + '”</strong>' +
          (activeFilter !== 'all' ? ' in <strong>' + esc((FILTER_TABS.find((t) => t.key === activeFilter) || {}).label || activeFilter) + '</strong>' : '') +
          '.</p>' +
          '<p class="fa-sr-empty-hint">Try another keyword like <code>flexbox</code>, <code>Promise</code>, <code>useState</code>, or switch filter to <strong>All</strong>.</p>' +
        '</div>';
      statusEl.textContent = '0 results';
      inputEl.removeAttribute('aria-activedescendant');
      return;
    }

    let html = '';
    if (visualsOnly) {
      html += '<div class="fa-sr-group-label"><fa-icon name="sparkle"></fa-icon> Lessons with Interactive Animations (' + hits.length + ')</div>';
    }
    hits.forEach(function (item, idx) {
      html += renderResultRow(item, idx, tokens);
    });

    resultsEl.innerHTML = html;
    activeIndex = 0;
    setActive(0, false);
    statusEl.textContent = hits.length + (hits.length === 1 ? ' result' : ' results');
  }

  function openSearch(initialQuery) {
    buildModal();
    if (!isOpen) {
      lastFocused = document.activeElement;
      isOpen = true;
      modalEl.hidden = false;
      document.body.classList.add('fa-search-open');
      // Close mobile sidebar if open
      const sidebar = document.querySelector('.sidebar.active');
      if (sidebar) {
        sidebar.classList.remove('active');
        const toggle = document.querySelector('.mobile-menu-toggle');
        if (toggle) toggle.innerHTML = '☰';
      }
    }

    if (typeof initialQuery === 'string') {
      inputEl.value = initialQuery;
      clearBtnEl.hidden = !initialQuery;
    }

    renderResults();
    requestAnimationFrame(function () {
      inputEl.focus();
      inputEl.select();
    });

    ensureIndex()
      .then(function () {
        if (isOpen) renderResults();
      })
      .catch(function () {
        if (isOpen) {
          resultsEl.innerHTML = '<div class="fa-sr-empty"><fa-icon name="warn"></fa-icon> Could not load the search index.</div>';
        }
      });
  }

  function closeSearch() {
    if (!isOpen || !modalEl) return;
    isOpen = false;
    modalEl.hidden = true;
    document.body.classList.remove('fa-search-open');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      try { lastFocused.focus(); } catch (e) {}
    }
  }

  function toggleSearch() {
    if (isOpen) closeSearch();
    else openSearch();
  }

  function isEditableTarget(el) {
    if (!el) return false;
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    return !!el.isContentEditable;
  }

  function syncShortcutHints() {
    document.querySelectorAll('[data-search-kbd]').forEach(function (el) {
      el.textContent = SHORTCUT_LABEL;
    });
  }

  // Global keyboard shortcuts: Ctrl+K / Cmd+K, /, Esc
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      toggleSearch();
      return;
    }
    if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      closeSearch();
      return;
    }
    if (e.key === '/' && !isOpen && !e.ctrlKey && !e.metaKey && !e.altKey && !isEditableTarget(e.target)) {
      e.preventDefault();
      openSearch();
    }
  });

  // Wire any [data-search-open] button (sidebar, dashboard hero, mobile bar)
  document.addEventListener('click', function (e) {
    const trigger = e.target.closest('[data-search-open]');
    if (!trigger) return;
    e.preventDefault();
    openSearch();
  });

  syncShortcutHints();

  // Preload search index quietly when browser is idle so first Ctrl+K is instant
  if ('requestIdleCallback' in window) {
    requestIdleCallback(function () { ensureIndex().catch(function () {}); }, { timeout: 2500 });
  } else {
    setTimeout(function () { ensureIndex().catch(function () {}); }, 1200);
  }

  window.FaSearch = {
    open: openSearch,
    close: closeSearch,
    toggle: toggleSearch,
    search: runSearch,
    ensureIndex: ensureIndex,
  };

  if (window.FA_SEARCH_PENDING) {
    window.FA_SEARCH_PENDING = false;
    openSearch();
  }
})();
