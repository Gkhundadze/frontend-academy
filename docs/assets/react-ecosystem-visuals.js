/**
 * Part 5: React Ecosystem — Interactive Simulators
 *
 * Widgets (data-wv="…"):
 *   routerLab   – SPA Client-Side Router Simulator (useParams + useSearchParams + Outlet)
 *   cacheLab    – Raw useEffect vs TanStack Query Cache & Stale-While-Revalidate Lab
 *   renderModes – CSR vs SSR vs SSG vs RSC Rendering Waterfall Comparator
 */
(() => {
  'use strict';

  const { $, $$, esc, pop, wait } = window.Visuals;

  /* ======================================================================== */
  /* 1. SPA Router Simulator (react-router.html)                              */
  /* ======================================================================== */

  const MOVIES = [
    { id: '42', title: 'Interstellar', year: 2014, genre: 'sci-fi' },
    { id: '88', title: 'Spirited Away', year: 2001, genre: 'anime' },
    { id: '99', title: 'Dune: Part Two', year: 2024, genre: 'sci-fi' },
  ];

  function initRouterLab(root) {
    const urlEl = $(root, '[data-rt-url]');
    const outletEl = $(root, '[data-rt-outlet]');
    const inspectEl = $(root, '[data-rt-inspect]');
    const navBtns = $$(root, '[data-rt-go]');
    const searchIn = $(root, '[data-rt-q]');
    let route = '/movies';
    let query = '';
    let reloads = 0;

    function render() {
      const fullUrl = 'https://cinema.ge' + route + (route === '/movies' && query ? `?q=${encodeURIComponent(query)}` : '');
      urlEl.textContent = fullUrl;

      navBtns.forEach((b) => {
        const target = b.dataset.rtGo;
        const active = target === route || (target === '/movies' && route.startsWith('/movies/'));
        b.setAttribute('aria-pressed', String(active));
      });

      if (route === '/') {
        outletEl.innerHTML =
          '<strong>&lt;HomePage /&gt;</strong><p style="margin:6px 0 0;font-size:0.86rem">Welcome! Click <strong>Movies</strong> or any movie card—notice the browser reloads <strong>0 times</strong>.</p>';
        inspectEl.innerHTML =
          `<div><span class="k">Matched Route:</span> <span class="v">"/"</span></div>` +
          `<div><span class="k">useParams():</span> <span class="v">{}</span></div>` +
          `<div><span class="k">useSearchParams():</span> <span class="v">""</span></div>` +
          `<div><span class="k">Full Page Reloads:</span> <span class="v">${reloads} (SPA!)</span></div>`;
      } else if (route === '/movies') {
        const filtered = MOVIES.filter((m) => m.title.toLowerCase().includes(query.toLowerCase()));
        outletEl.innerHTML =
          '<strong>&lt;MoviesPage /&gt;</strong>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">' +
          (filtered.length
            ? filtered.map((m) => `<button type="button" class="wv-btn" data-open-movie="${m.id}">${esc(m.title)} (${m.year}) →</button>`).join('')
            : '<em style="font-size:0.84rem">No movies match that URL query!</em>') +
          '</div>';
        $$(outletEl, '[data-open-movie]').forEach((btn) => {
          btn.addEventListener('click', () => {
            route = '/movies/' + btn.dataset.openMovie;
            render();
          });
        });
        inspectEl.innerHTML =
          `<div><span class="k">Matched Route:</span> <span class="v">"/movies"</span></div>` +
          `<div><span class="k">useParams():</span> <span class="v">{}</span></div>` +
          `<div><span class="k">searchParams.get("q"):</span> <span class="v">${JSON.stringify(query || null)}</span></div>` +
          `<div><span class="k">Full Page Reloads:</span> <span class="v">${reloads}</span></div>`;
      } else if (route.startsWith('/movies/')) {
        const id = route.split('/')[2];
        const movie = MOVIES.find((m) => m.id === id);
        outletEl.innerHTML = movie
          ? `<strong>&lt;MovieDetailPage /&gt;</strong><p style="margin:6px 0;font-size:0.88rem"><strong>${esc(movie.title)}</strong> (${movie.year}) · Genre: <code>${esc(movie.genre)}</code></p><button type="button" class="wv-btn" data-back>← Back to /movies</button>`
          : '<strong>&lt;NotFoundPage /&gt; (404)</strong>';
        const back = $(outletEl, '[data-back]');
        if (back) back.addEventListener('click', () => { route = '/movies'; render(); });
        inspectEl.innerHTML =
          `<div><span class="k">Matched Route:</span> <span class="v">"/movies/:id"</span></div>` +
          `<div><span class="k">useParams():</span> <span class="v">{ id: "${esc(id)}" }</span></div>` +
          `<div><span class="k">Component:</span> <span class="v">&lt;MovieDetailPage /&gt;</span></div>` +
          `<div><span class="k">Full Page Reloads:</span> <span class="v">${reloads}</span></div>`;
      } else {
        outletEl.innerHTML =
          '<strong>&lt;NotFoundPage /&gt; (Catch-all <code>path="*"</code>)</strong><p style="margin:6px 0 0;font-size:0.86rem">No route matched <code>' + esc(route) + '</code>.</p>';
        inspectEl.innerHTML =
          `<div><span class="k">Matched Route:</span> <span class="v">"*" (404 Fallback)</span></div>` +
          `<div><span class="k">Full Page Reloads:</span> <span class="v">${reloads}</span></div>`;
      }
      pop(outletEl);
    }

    navBtns.forEach((b) => b.addEventListener('click', () => { route = b.dataset.rtGo; render(); }));
    if (searchIn) {
      searchIn.addEventListener('input', () => {
        query = searchIn.value.trim();
        route = '/movies';
        render();
      });
    }
    render();
  }

  /* ======================================================================== */
  /* 2. TanStack Query Cache Simulator (react-data-fetching.html)             */
  /* ======================================================================== */

  function initCacheLab(root) {
    const btnVisit = $(root, '[data-cache-visit]');
    const btnReset = $(root, '[data-act="reset"]');
    const naiveBox = $(root, '[data-cache-naive]');
    const rqBox = $(root, '[data-cache-rq]');
    const rqCard = rqBox.closest('.wv-cache-card');
    const visitsEl = $(root, '[data-cache-count]');

    let visits = 0;
    let cached = false;
    let busy = false;

    function reset() {
      visits = 0;
      cached = false;
      busy = false;
      visitsEl.textContent = 'Visits to /movies: 0';
      rqCard.classList.remove('is-hit');
      naiveBox.textContent = 'Click "Open /movies Page" to compare a raw useEffect fetch vs TanStack Query.';
      rqBox.textContent = 'Cache: empty — waiting for first query ["movies"].';
      btnVisit.disabled = false;
    }

    btnVisit.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      btnVisit.disabled = true;
      visits++;
      visitsEl.textContent = `Visits to /movies: ${visits}`;

      if (!cached) {
        naiveBox.textContent = `Visit #${visits}: Spinner shown… fetching /api/movies (700ms)…`;
        rqBox.textContent = `Visit #${visits}: Cache miss for ["movies"] → fetching (700ms)…`;
        await wait(root, 700);
        naiveBox.textContent = `Visit #${visits}: Loaded 24 movies (700ms wait). Data will be thrown away when you leave!`;
        rqBox.textContent = `Visit #${visits}: Loaded 24 movies & saved in Query Cache ["movies"]!`;
        cached = true;
      } else {
        rqCard.classList.add('is-hit');
        naiveBox.textContent = `Visit #${visits}: ❌ Full loading spinner AGAIN… refetching /api/movies (700ms)…`;
        rqBox.textContent = `Visit #${visits}: ⚡ INSTANT 0ms UI from Cache ["movies"]!\n   ↳ Silently revalidating fresh data in background…`;
        await wait(root, 700);
        naiveBox.textContent = `Visit #${visits}: Finally finished another 700ms spinner wait.`;
        rqBox.textContent = `Visit #${visits}: ⚡ UI stayed instant (0ms) + background sync confirmed data is fresh ✓`;
      }
      busy = false;
      btnVisit.disabled = false;
    });

    btnReset.addEventListener('click', reset);
    reset();
  }

  /* ======================================================================== */
  /* 3. CSR vs SSR vs SSG vs RSC Comparator (nextjs-rendering-overview.html)  */
  /* ======================================================================== */

  const RENDER_MODES = {
    csr: {
      title: 'CSR — Client-Side Rendering (Vite + React SPA)',
      bars: [
        { lbl: '1. Server Sends HTML', cls: 'html', left: 0, width: 12, txt: 'Empty #root' },
        { lbl: '2. Download JS Bundle', cls: 'js',   left: 12, width: 34, txt: 'React + App JS' },
        { lbl: '3. Fetch API Data',     cls: 'api',  left: 46, width: 34, txt: 'fetch(/api)' },
        { lbl: '4. Visible Content',    cls: 'srv',  left: 80, width: 20, txt: 'Interactive!' },
      ],
      htmlSent: '<div id="root"></div> <!-- Blank until JS + API finish -->',
      bestFor: 'Logged-in dashboards, admin panels, interactive design tools & games where SEO is not needed.',
    },
    ssr: {
      title: 'SSR — Server-Side Rendering (Next.js Dynamic Route)',
      bars: [
        { lbl: '1. Server Fetches DB',  cls: 'api',  left: 0,  width: 24, txt: 'DB on Server' },
        { lbl: '2. Server Sends HTML',  cls: 'html', left: 24, width: 20, txt: 'Full HTML ✓' },
        { lbl: '3. Hydrate React JS',   cls: 'js',   left: 44, width: 28, txt: 'Attach Events' },
        { lbl: '4. Visible Content',    cls: 'srv',  left: 24, width: 76, txt: 'Visible early (SEO-ready!)' },
      ],
      htmlSent: '<main><h1>Dune: Part Two</h1><p>Rating: 8.6</p>...</main> <!-- Crawlable immediately! -->',
      bestFor: 'E-commerce product pages, job boards, news feeds — fresh per-request data + top SEO.',
    },
    ssg: {
      title: 'SSG — Static Site Generation (Pre-Built at Deploy Time)',
      bars: [
        { lbl: '1. CDN Instant HTML',   cls: 'html', left: 0,  width: 14, txt: 'CDN ~20ms!' },
        { lbl: '2. Hydrate JS (Small)', cls: 'js',   left: 14, width: 18, txt: 'Hydrate' },
        { lbl: '3. API Needed?',        cls: 'api',  left: 0,  width: 0,  txt: '' },
        { lbl: '4. Visible Content',    cls: 'srv',  left: 14, width: 86, txt: 'Fastest possible LCP!' },
      ],
      htmlSent: '<article><h1>Frontend Academy Docs</h1>...</article> <!-- Pre-rendered once at build! -->',
      bestFor: 'Marketing landing pages, blogs, portfolios, and documentation sites.',
    },
    rsc: {
      title: 'RSC — React Server Components (Next.js App Router)',
      bars: [
        { lbl: '1. Server Runs DB/UI',  cls: 'srv',  left: 0,  width: 24, txt: 'Zero-JS Components' },
        { lbl: '2. Stream HTML + Tree', cls: 'html', left: 24, width: 20, txt: 'Streamed UI' },
        { lbl: '3. Client Islands JS',  cls: 'js',   left: 44, width: 16, txt: 'Tiny JS!' },
        { lbl: '4. Visible Content',    cls: 'html', left: 24, width: 76, txt: 'Fast + Tiny Bundle ✓' },
      ],
      htmlSent: '<!-- Heavy markdown/DB libraries stay on the server; ONLY "use client" widgets ship JS! -->',
      bestFor: 'Large content + interactive hybrid apps wanting minimal browser JS bundles.',
    },
  };

  function initRenderModes(root) {
    const btns = $$(root, '[data-rm]');
    const tl = $(root, '.wv-rm-timeline');
    const detail = $(root, '.wv-fd-detail');

    function show(key) {
      const m = RENDER_MODES[key] || RENDER_MODES.csr;
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.rm === key)));
      tl.innerHTML = m.bars.map((b) =>
        `<div class="wv-rm-step">` +
          `<strong>${esc(b.lbl)}</strong>` +
          `<div class="wv-rm-bar-wrap">` +
            (b.width > 0 ? `<div class="wv-rm-bar ${b.cls}" style="left:${b.left}%;width:${b.width}%">${esc(b.txt)}</div>` : `<div style="font-size:0.74rem;color:var(--text-muted);padding:2px 8px">No server wait at request time!</div>`) +
          `</div>` +
        `</div>`
      ).join('');
      detail.innerHTML =
        `<div><strong>${esc(m.title)}</strong></div>` +
        `<div style="margin-top:6px"><strong>First HTML received by browser:</strong> <code>${esc(m.htmlSent)}</code></div>` +
        `<div class="muted" style="margin-top:4px"><strong>Best fit for:</strong> ${esc(m.bestFor)}</div>`;
      pop(detail);
    }

    btns.forEach((b) => b.addEventListener('click', () => show(b.dataset.rm)));
    show('csr');
  }

  Visuals.register({
    routerLab: initRouterLab,
    cacheLab: initCacheLab,
    renderModes: initRenderModes,
  });
})();
