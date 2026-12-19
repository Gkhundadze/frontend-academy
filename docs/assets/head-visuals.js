/**
 * Head, Meta & SEO: interactive illustrations.
 *
 * Widgets (data-wv="…"), wired up by Visuals.register() at the end:
 *   hwhere   – where each line of <head> shows up: tab, phone, search result, link preview
 *   hphone   – charset, viewport and user-scalable on a phone
 *   hserp    – a search result built from <title> and the description, with length limits
 *   hog      – a link preview card built from the og: tags, and what happens when one is missing
 *   hscript  – script loading race: in head, end of body, defer, async
 */
(() => {
  'use strict';

  const { reduced, wait, speedOf, addSpeed, $, $$, esc } = window.Visuals;

  /** Buttons with data-<key>: pressing one marks it and calls fn(value). */
  function choice(root, key, fn) {
    const btns = $$(root, `[data-${key}]`);
    const press = (on) => btns.forEach((x) => x.setAttribute('aria-pressed', String(x === on)));
    btns.forEach((b) =>
      b.addEventListener('click', () => {
        press(b);
        fn(b.dataset[key]);
      })
    );
    return (value) => press(btns.find((b) => b.dataset[key] === value));
  }

  /** A preview picture (an SVG, so nothing is downloaded). */
  const PREVIEW_IMG =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f46e5"/><stop offset="1" stop-color="#0ea5e9"/></linearGradient></defs>' +
        '<rect width="1200" height="630" fill="url(#g)"/><circle cx="1000" cy="120" r="220" fill="#fff" opacity=".12"/>' +
        '<text x="80" y="300" font-family="Arial, sans-serif" font-size="88" font-weight="700" fill="#fff">Ana Beridze</text>' +
        '<text x="80" y="390" font-family="Arial, sans-serif" font-size="48" fill="#e0e7ff">Frontend Developer</text>' +
        '<text x="80" y="540" font-family="monospace" font-size="36" fill="#c7d2fe">&lt;ana.dev/&gt;</text></svg>'
    );

  /* ------------------------------------------------------------------ */
  /* 1. Where does each line show up?                                     */
  /* ------------------------------------------------------------------ */

  const HW_LINES = [
    ['lang', '<html lang="en">', 'The language of the page. Screen readers pick the right voice, and the browser offers to translate pages in other languages.'],
    ['charset', '<meta charset="UTF-8">', 'The text encoding. With it, letters like ქ, ჟ and € show up correctly.'],
    ['viewport', '<meta name="viewport" content="width=device-width, initial-scale=1">', 'Phones show the page at their real width instead of shrinking a 980px desktop page.'],
    ['title', '<title>Ana Beridze – Frontend Developer</title>', 'The text in the browser tab, in bookmarks and the blue link in search results.'],
    ['description', '<meta name="description" content="Portfolio of Ana…">', 'The grey text under the link in search results.'],
    ['canonical', '<link rel="canonical" href="https://ana.dev/">', 'The one “real” address of the page: the one search engines show.'],
    ['ogtitle', '<meta property="og:title" content="Ana Beridze – Frontend Developer">', 'The bold title of the link preview in chat apps and social media.'],
    ['ogdesc', '<meta property="og:description" content="Accessible websites…">', 'The short text in the link preview.'],
    ['ogimage', '<meta property="og:image" content="https://ana.dev/preview.png">', 'The big picture of the link preview (1200 × 630).'],
    ['icon', '<link rel="icon" href="/icon.svg" type="image/svg+xml">', 'The small icon in the browser tab and bookmarks.'],
    ['touch', '<link rel="apple-touch-icon" href="/apple-touch-icon.png">', 'The icon when someone adds the site to their phone’s home screen.'],
    ['theme', '<meta name="theme-color" content="#4f46e5">', 'The color of the browser bar on some phones.'],
    ['css', '<link rel="stylesheet" href="css/style.css">', 'The look of the whole page.'],
    ['js', '<script src="js/main.js" defer></script>', 'The behavior: here, the button that opens the contact form.'],
  ];

  function initHwhere(root) {
    const list = $(root, '.wv-hw-code');
    const explain = $(root, '.wv-explain');
    list.innerHTML =
      '<span class="wv-hw-x">&lt;head&gt;</span>' +
      HW_LINES.map(([k, code]) => `<button type="button" class="wv-hw-line" data-k="${k}">${esc(code)}</button>`).join('') +
      '<span class="wv-hw-x">&lt;/head&gt;</span>';

    function light(k) {
      $$(root, '[data-k]').forEach((el) => el.classList.toggle('is-lit', el.dataset.k.split(' ').includes(k)));
      const line = HW_LINES.find((l) => l[0] === k);
      explain.innerHTML = `<code>${esc(line[1].length > 60 ? line[1].slice(0, 58) + '…' : line[1])}</code>: ${line[2]}`;
    }
    root.addEventListener('mouseover', (e) => {
      const el = e.target.closest('[data-k]');
      if (el) light(el.dataset.k.split(' ')[0]);
    });
    root.addEventListener('focusin', (e) => {
      const el = e.target.closest('[data-k]');
      if (el) light(el.dataset.k.split(' ')[0]);
    });
    $(root, '.wv-hw-og-img').src = PREVIEW_IMG;
  }

  /* ------------------------------------------------------------------ */
  /* 2. charset, viewport and zoom on a phone                              */
  /* ------------------------------------------------------------------ */

  function initHphone(root) {
    addSpeed(root);
    const screen = $(root, '.wv-hp-screen');
    const page = $(root, '.wv-hp-page');
    const code = $(root, '.wv-hp-code');
    const cap = $(root, '.wv-caption');
    const fingers = $(root, '.wv-hp-fingers');
    const btnZoom = $(root, '[data-act="zoom"]');
    const opt = (k) => $(root, `[data-opt="${k}"]`).checked;
    const TEXT = {
      h: 'გამარჯობა, მე ვარ ანა',
      p: 'ვქმნი ხელმისაწვდომ ვებსაიტებს HTML-ით, CSS-ით და JavaScript-ით.',
    };
    // What a browser shows when it reads UTF-8 bytes with the wrong (Western) encoding
    const latin = new TextDecoder('windows-1252');
    const utf8 = new TextEncoder();
    const garble = (s) => latin.decode(utf8.encode(s));
    let token = 0;

    function render() {
      token++;
      const charset = opt('charset');
      const viewport = opt('viewport');
      const noZoom = opt('noscale');
      $(page, 'h4').textContent = charset ? TEXT.h : garble(TEXT.h);
      $(page, 'p').textContent = charset ? TEXT.p : garble(TEXT.p);
      // Without the viewport tag the phone lays the page out 980px wide and shrinks it to fit
      const w = screen.clientWidth;
      page.style.width = viewport ? `${w}px` : '980px';
      page.style.transform = viewport ? '' : `scale(${w / 980})`;
      root.classList.toggle('is-tiny', !viewport);
      $(root, '[data-opt="noscale"]').disabled = !viewport;

      const vp = viewport
        ? esc('<meta name="viewport" content="width=device-width, initial-scale=1') +
          (noZoom ? ', <span class="bad">user-scalable=no</span>' : '') +
          esc('">')
        : '<span class="gone">&lt;!-- no viewport tag --&gt;</span>';
      code.innerHTML = (charset ? esc('<meta charset="UTF-8">') : '<span class="gone">&lt;!-- no charset --&gt;</span>') + '\n' + vp;

      const msgs = [];
      if (!charset) msgs.push('✗ Without <code>charset</code> the browser may guess the wrong encoding: every Georgian letter turns into 2–3 strange symbols.');
      if (!viewport) msgs.push('✗ Without <code>viewport</code> the phone pretends to be a 980px-wide desktop and shrinks everything: the text is far too small to read.');
      else if (noZoom) msgs.push('✗ <code>user-scalable=no</code>: people who need bigger text can’t zoom in. Try <fa-icon name="hand"></fa-icon>.');
      cap.innerHTML = msgs.length ? msgs.join(' ') : '✓ Correct text and a readable size. Try turning the tags off.';
    }

    btnZoom.addEventListener('click', async () => {
      const my = ++token;
      const blocked = opt('viewport') && opt('noscale');
      const base = page.style.transform || 'scale(1)';
      btnZoom.disabled = true;
      fingers.hidden = false;
      const dur = (reduced() ? 1 : 900) / speedOf(root);
      const f = fingers.animate([{ gap: '4px' }, { gap: '90px' }], { duration: dur, easing: 'ease-in-out', fill: 'forwards' });
      let z = null;
      if (!blocked) z = page.animate([{ transform: base }, { transform: `${base} scale(2.2)` }], { duration: dur, easing: 'ease-in-out', fill: 'forwards' });
      else cap.innerHTML = '✗ Blocked: <code>user-scalable=no</code> ignores the pinch. (Some browsers now ignore this rule because it hurts so many people.)';
      await f.finished.catch(() => {});
      if (my === token) await wait(root, 1200);
      f.cancel();
      if (z) z.cancel();
      fingers.hidden = true;
      btnZoom.disabled = false;
      if (my === token && !blocked) cap.innerHTML = opt('viewport') ? '✓ Pinch-zoom works: anyone can make the text bigger.' : 'Zooming helps a little, but you have to scroll sideways on every line. The fix is the viewport tag.';
    });

    $$(root, '[data-opt]').forEach((el) => el.addEventListener('change', render));
    new ResizeObserver(render).observe(screen);
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 3. A search result                                                   */
  /* ------------------------------------------------------------------ */

  const SERP = {
    good: {
      title: 'Ana Beridze – Frontend Developer from Tbilisi',
      desc: 'Portfolio of Ana Beridze: accessible, fast websites built with HTML, CSS, JavaScript and React. See projects and get in touch.',
    },
    long: {
      title: 'Ana Beridze Portfolio Website – Frontend Developer, Web Designer, React, JavaScript, HTML, CSS Expert from Tbilisi Georgia',
      desc: 'Welcome to my website! On this website you can find information about me, my projects, my skills, my experience, my education, my hobbies, my contact information and much more, so please take a look around and enjoy.',
    },
    home: { title: 'Home', desc: '' },
  };

  function initHserp(root) {
    const title = $(root, '[data-in="title"]');
    const desc = $(root, '[data-in="desc"]');
    const out = $(root, '.wv-hs-results');
    const meters = $(root, '.wv-hs-meters');
    const cap = $(root, '.wv-caption');
    const ctx = document.createElement('canvas').getContext('2d');
    let preset = 'good';

    /** Cut text so it fits maxPx at the given font, as search results do. */
    function fit(text, font, maxPx) {
      ctx.font = font;
      if (ctx.measureText(text).width <= maxPx) return text;
      let s = text;
      while (s.length && ctx.measureText(s + ' …').width > maxPx) s = s.slice(0, -1);
      return s.replace(/\s+\S*$/, '') + ' …';
    }

    function meter(label, n, lo, hi) {
      const state = n === 0 ? 'bad' : n < lo ? 'short' : n > hi ? 'bad' : 'ok';
      const note = n === 0 ? 'missing' : n < lo ? 'short' : n > hi ? 'too long: it gets cut' : 'good';
      return `<div class="wv-hs-meter is-${state}"><span>${label}: <strong>${n}</strong> characters <em>(${lo}–${hi})</em></span><span class="wv-hs-bar"><i style="width:${Math.min(100, (n / (hi * 1.6)) * 100)}%"></i><b style="left:${(lo / (hi * 1.6)) * 100}%;width:${((hi - lo) / (hi * 1.6)) * 100}%"></b></span><span>${note}</span></div>`;
    }

    function result(t, d, url) {
      const shown = d || 'Home About Projects Contact © 2026 Ana Beridze. All rights reserved. Made with ♥ in Tbilisi …';
      return (
        `<div class="wv-hs-result"><div class="wv-hs-site"><span class="wv-hs-fav">A</span><span><b>Ana Beridze</b><br><span class="wv-hs-url">${esc(url)}</span></span></div>` +
        `<div class="wv-hs-title">${esc(fit(t || 'ana.dev', '20px Arial', 560))}</div>` +
        `<div class="wv-hs-desc${d ? '' : ' is-guess'}">${esc(fit(shown, '14px Arial', 1040))}</div></div>`
      );
    }

    function render() {
      const t = title.value.trim();
      const d = desc.value.trim();
      if (preset === 'home') {
        out.innerHTML = ['https://ana.dev', 'https://ana.dev › projects', 'https://ana.dev › contact'].map((u) => result(t, d, u)).join('');
      } else out.innerHTML = result(t, d, 'https://ana.dev');
      meters.innerHTML = meter('Title', t.length, 30, 60) + meter('Description', d.length, 70, 160);
      const notes = [];
      if (preset === 'home' && t === 'Home') notes.push('✗ Every page is called “Home”: in the results nobody can tell them apart. Give every page its own title.');
      if (!d) notes.push('✗ No description: the search engine grabs some text from the page itself, often the menu or the footer.');
      if (t.length > 60) notes.push('✗ The title is cut off: put the important words first.');
      if (d.length > 160) notes.push('✗ The description is cut off after about two lines.');
      cap.innerHTML = notes.length ? notes.join(' ') : '✓ A clear title with the important words first, and a description that makes people want to click.';
    }

    const setPreset = choice(root, 'preset', (p) => {
      preset = p;
      title.value = SERP[p].title;
      desc.value = SERP[p].desc;
      render();
    });
    [title, desc].forEach((el) =>
      el.addEventListener('input', () => {
        if (preset === 'home' && title.value !== 'Home') {
          preset = 'custom';
          setPreset('custom');
        }
        render();
      })
    );
    title.value = SERP.good.title;
    desc.value = SERP.good.desc;
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 4. The link preview card                                             */
  /* ------------------------------------------------------------------ */

  function initHog(root) {
    const card = $(root, '.wv-og-card');
    const code = $(root, '.wv-og-code');
    const cap = $(root, '.wv-caption');
    const opt = (k) => $(root, `[data-opt="${k}"]`).checked;
    const path = $(root, '[data-sel="path"]');
    const PAGE_TITLE = 'Ana Beridze – Frontend Developer from Tbilisi';
    const OG_TITLE = 'Ana Beridze – Frontend Developer';
    const DESC = 'Accessible websites built with HTML, CSS, JavaScript and React.';

    function render() {
      const hasT = opt('title');
      const hasD = opt('desc');
      const hasI = opt('image');
      const big = opt('large');
      const rel = path.value === 'rel';
      const imgUrl = rel ? '/images/preview.png' : 'https://ana.dev/images/preview.png';

      const img = hasI && !rel ? `<img class="wv-og-img" src="${PREVIEW_IMG}" alt="">` : '';
      card.className = `wv-og-card${img && !big ? ' is-small' : ''}`;
      card.innerHTML =
        img +
        `<div class="wv-og-body"><div class="wv-og-domain">ana.dev</div>` +
        `<div class="wv-og-title">${esc(hasT ? OG_TITLE : PAGE_TITLE)}</div>` +
        (hasD ? `<div class="wv-og-desc">${esc(DESC)}</div>` : '') +
        '</div>';

      const line = (on, txt) => (on ? esc(txt) : `<span class="gone">${esc(`<!-- ${txt} -->`)}</span>`);
      code.innerHTML = [
        esc(`<title>${PAGE_TITLE}</title>`),
        line(hasT, `<meta property="og:title" content="${OG_TITLE}">`),
        line(hasD, `<meta property="og:description" content="${DESC}">`),
        hasI ? (rel ? `<span class="bad">${esc(`<meta property="og:image" content="${imgUrl}">`)}</span>` : esc(`<meta property="og:image" content="${imgUrl}">`)) : line(false, '<meta property="og:image" …>'),
        esc(`<meta name="twitter:card" content="${big ? 'summary_large_image' : 'summary'}">`),
      ].join('\n');

      const notes = [];
      if (!hasT) notes.push('No <code>og:title</code>: the app falls back to <code>&lt;title&gt;</code>.');
      if (!hasD) notes.push('No <code>og:description</code>: some apps use the meta description, others show nothing.');
      if (!hasI) notes.push('No <code>og:image</code>: a plain text card that few people click.');
      else if (rel) notes.push('✗ <code>/images/preview.png</code> is relative: the chat app’s server doesn’t know which site it belongs to, so there is no picture. Use a full <code>https://</code> URL.');
      else if (!big) notes.push('<code>summary</code> shows a small square picture; <code>summary_large_image</code> a big one.');
      cap.innerHTML = notes.length ? notes.join(' ') : '✓ Every tag is there: a big picture, a title and a short text.';
    }

    $$(root, '[data-opt]').forEach((el) => el.addEventListener('change', render));
    path.addEventListener('change', render);
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 5. Script loading race                                               */
  /* ------------------------------------------------------------------ */

  const PARSE = 2000; // ms of HTML parsing work
  const ITEMS = [
    ['h1', 300],
    ['p', 700],
    ['btn', 1200],
    ['foot', 1800],
  ];

  /** Bars for one mode. Parse segments map time [t0,t1] to parsing work [w0,w1]. */
  function plan(mode) {
    const A = 1600;
    const B = 600;
    const RUN = 300;
    const p = { parse: [], bars: [], waits: [] };
    const dl = (s, t0, t1) => p.bars.push({ lane: s, kind: 'dl', t0, t1 });
    const run = (s, t0) => p.bars.push({ lane: s, kind: 'run', t0, t1: t0 + RUN });
    if (mode === 'head') {
      p.parse.push({ t0: 0, t1: 200, w0: 0, w1: 200 });
      dl('a', 200, 200 + A);
      dl('b', 200, 200 + B);
      run('a', 1800);
      run('b', 2100);
      p.waits.push([200, 2400]);
      p.parse.push({ t0: 2400, t1: 4200, w0: 200, w1: PARSE });
    } else if (mode === 'body') {
      p.parse.push({ t0: 0, t1: 1900, w0: 0, w1: 1900 });
      dl('a', 1900, 1900 + A);
      dl('b', 1900, 1900 + B);
      run('a', 3500);
      run('b', 3800);
      p.waits.push([1900, 4100]);
      p.parse.push({ t0: 4100, t1: 4200, w0: 1900, w1: PARSE });
    } else if (mode === 'defer') {
      p.parse.push({ t0: 0, t1: 2000, w0: 0, w1: PARSE });
      dl('a', 200, 200 + A);
      dl('b', 200, 200 + B);
      run('a', 2000);
      run('b', 2300);
    } else {
      dl('a', 200, 200 + A);
      dl('b', 200, 200 + B);
      run('b', 800);
      run('a', 1800);
      p.parse.push({ t0: 0, t1: 800, w0: 0, w1: 800 }, { t0: 1100, t1: 1800, w0: 800, w1: 1500 }, { t0: 2100, t1: 2600, w0: 1500, w1: PARSE });
      p.waits.push([800, 1100], [1800, 2100]);
    }
    p.end = Math.max(...p.bars.map((b) => b.t1), ...p.parse.map((s) => s.t1));
    p.parsed = (t) => {
      let w = 0;
      p.parse.forEach((s) => {
        if (t >= s.t1) w = s.w1;
        else if (t > s.t0) w = s.w0 + ((t - s.t0) / (s.t1 - s.t0)) * (s.w1 - s.w0);
      });
      return w;
    };
    p.timeOfWork = (w) => {
      const s = p.parse.find((x) => w <= x.w1 && w >= x.w0);
      return s.t0 + ((w - s.w0) / (s.w1 - s.w0 || 1)) * (s.t1 - s.t0);
    };
    return p;
  }

  const HSCRIPT_TEXT = {
    head: 'The parser <strong>stops</strong> at the scripts until they are downloaded and run, so the screen stays blank. And <code>a.js</code> runs before the <code>&lt;h1&gt;</code> exists: <code>querySelector</code> returns <code>null</code>.',
    body: 'The content shows early, but the scripts are found only at the very end, so they start downloading late and the button works last.',
    defer: '✓ The scripts download <em>while</em> the HTML is parsed, then run in order right after it. Content early, scripts early, and the <code>&lt;h1&gt;</code> exists.',
    async: 'The scripts download in parallel and run <strong>as soon as they arrive</strong>: the small <code>b.js</code> runs before <code>a.js</code>, and each run pauses the parser. Fine for independent scripts like analytics.',
  };
  const HSCRIPT_CODE = {
    head: '<head>\n  <script src="a.js"></script>\n  <script src="b.js"></script>\n</head>\n<body> … </body>',
    body: '<head> … </head>\n<body>\n  …\n  <script src="a.js"></script>\n  <script src="b.js"></script>\n</body>',
    defer: '<head>\n  <script src="a.js" defer></script>\n  <script src="b.js" defer></script>\n</head>\n<body> … </body>',
    async: '<head>\n  <script src="a.js" async></script>\n  <script src="b.js" async></script>\n</head>\n<body> … </body>',
  };

  function initHscript(root) {
    addSpeed(root);
    const lanes = $(root, '.wv-hx-lanes');
    const cursor = $(root, '.wv-hx-cursor');
    const clock = $(root, '.wv-hx-clock');
    const view = $(root, '.wv-hx-view');
    const log = $(root, '.wv-hx-log');
    const code = $(root, '.wv-hx-code');
    const stats = $(root, '.wv-hx-stats');
    const cap = $(root, '.wv-caption');
    const btnPlay = $(root, '[data-act="play"]');
    const MAX = 4500;
    const pct = (t) => `${(t / MAX) * 100}%`;
    let mode = 'head';
    let p = plan(mode);
    let t = 0;
    let playing = false;
    let token = 0;

    function build() {
      p = plan(mode);
      code.textContent = HSCRIPT_CODE[mode];
      const bar = (b) =>
        `<span class="wv-hx-bar is-${b.kind}" style="left:${pct(b.t0)};width:${pct(b.t1 - b.t0)}" data-t0="${b.t0}" data-t1="${b.t1}"><i></i><em>${b.kind === 'dl' ? '⬇ download' : '▶ run'}</em></span>`;
      lanes.innerHTML =
        `<div class="wv-hx-lane"><span class="wv-hx-name">HTML parser</span><div class="wv-hx-track">${p.parse
          .map((s) => `<span class="wv-hx-bar is-parse" style="left:${pct(s.t0)};width:${pct(s.t1 - s.t0)}" data-t0="${s.t0}" data-t1="${s.t1}"><i></i></span>`)
          .join('')}${p.waits
          .map(([a, b]) => `<span class="wv-hx-bar is-wait" style="left:${pct(a)};width:${pct(b - a)}" data-t0="${a}" data-t1="${b}"><i></i><em>⏸ waiting</em></span>`)
          .join('')}</div></div>` +
        ['a', 'b']
          .map(
            (s) =>
              `<div class="wv-hx-lane"><span class="wv-hx-name">${s}.js <small>${s === 'a' ? '(big)' : '(small)'}</small></span><div class="wv-hx-track">${p.bars
                .filter((b) => b.lane === s)
                .map(bar)
                .join('')}</div></div>`
          )
          .join('');
      const first = p.timeOfWork(ITEMS[0][1]);
      const ready = Math.max(...p.bars.filter((b) => b.kind === 'run').map((b) => b.t1));
      stats.innerHTML =
        `<li>First text visible: <strong data-at="${first}">${(first / 1000).toFixed(1)} s</strong></li>` +
        `<li>Whole page parsed: <strong data-at="${p.parse.at(-1).t1}">${(p.parse.at(-1).t1 / 1000).toFixed(1)} s</strong></li>` +
        `<li>Scripts done, button works: <strong data-at="${ready}">${(ready / 1000).toFixed(1)} s</strong></li>`;
      draw(0);
    }

    function draw(time) {
      t = time;
      cursor.style.setProperty('--k', String(t / MAX));
      clock.textContent = `${(t / 1000).toFixed(2)} s`;
      $$(lanes, '.wv-hx-bar').forEach((b) => {
        const t0 = Number(b.dataset.t0);
        const t1 = Number(b.dataset.t1);
        const k = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
        b.firstChild.style.width = `${k * 100}%`;
        b.classList.toggle('is-on', k > 0);
      });
      const w = p.parsed(t);
      ITEMS.forEach(([id, at]) => $(view, `[data-i="${id}"]`).classList.toggle('is-shown', w >= at));
      const scriptsRan = p.bars.filter((b) => b.kind === 'run' && t >= b.t0);
      $(view, '[data-i="btn"]').classList.toggle('is-live', scriptsRan.length === 2);
      log.innerHTML = scriptsRan
        .sort((x, y) => x.t0 - y.t0)
        .map((b) => {
          const found = p.parsed(b.t0) >= ITEMS[0][1];
          return `<li class="${found ? 'ok' : 'bad'}">${b.lane}.js runs at ${(b.t0 / 1000).toFixed(1)} s: <code>querySelector('h1')</code> → ${found ? '&lt;h1&gt;' : 'null'}</li>`;
        })
        .join('');
      $$(stats, '[data-at]').forEach((s) => s.parentElement.classList.toggle('is-done', t >= Number(s.dataset.at)));
      if (t >= p.end) cap.innerHTML = HSCRIPT_TEXT[mode];
    }

    async function play() {
      const my = ++token;
      playing = true;
      btnPlay.innerHTML = '<fa-icon name="pause"></fa-icon> Pause';
      if (t >= p.end) draw(0);
      cap.innerHTML = '…';
      let last = performance.now();
      while (my === token && t < p.end) {
        await new Promise((r) => requestAnimationFrame(r));
        const now = performance.now();
        const dt = Math.min(now - last, 100) * speedOf(root) * (reduced() ? 4 : 1);
        last = now;
        draw(Math.min(p.end, t + dt));
      }
      if (my === token) {
        playing = false;
        btnPlay.innerHTML = '<fa-icon name="reset"></fa-icon> Replay';
      }
    }

    btnPlay.addEventListener('click', () => {
      if (playing) {
        token++;
        playing = false;
        btnPlay.innerHTML = '<fa-icon name="play"></fa-icon> Continue';
      } else play();
    });
    $(root, '[data-act="reset"]').addEventListener('click', () => {
      token++;
      playing = false;
      btnPlay.innerHTML = '<fa-icon name="play"></fa-icon> Play';
      draw(0);
      cap.innerHTML = 'Press <fa-icon name="play"></fa-icon> Play to load the page.';
    });
    choice(root, 'mode', (m) => {
      token++;
      mode = m;
      build();
      play();
    });

    build();
    cap.innerHTML = 'Press <fa-icon name="play"></fa-icon> Play to load the page.';
  }

  window.Visuals.register({
    hwhere: initHwhere,
    hphone: initHphone,
    hserp: initHserp,
    hog: initHog,
    hscript: initHscript,
  });
})();
