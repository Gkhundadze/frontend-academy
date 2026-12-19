/**
 * Links, Images & Media: interactive illustrations.
 *
 * Widgets (data-wv="…"), wired up by Visuals.register() at the end:
 *   hrefs     – where a link takes you: a page, another site, #id, mailto:, tel:, download
 *   fragment  – #id links in a page with a fixed header and scroll-margin-top
 *   tabnab    – target="_blank" without rel="noopener" ("tabnabbing"), step by step
 *   linklist  – "click here" in a screen reader's list of links
 *   focus     – link or button? Tab, Enter and Space on real and fake buttons
 *   cls       – an image without width/height makes the page jump
 *   lazy      – loading="lazy" with a network log
 *   alt       – what a screen reader says for different alt texts
 *   formats   – file sizes of image formats, raster vs vector zoom
 *   video     – <video> attributes and the autoplay rules
 *   vtt       – captions and subtitles from a WebVTT file
 *   iframe    – embeds: title, sandbox, sites that refuse to be embedded
 *   ratio     – a responsive 16:9 embed
 *   svg       – an inline SVG icon: viewBox, currentColor, size, labels
 * The link anatomy uses the shared "anatomy" widget from visuals.js.
 */
(() => {
  'use strict';

  const { STOP, reduced, sleep, speedOf, addSpeed, $, $$, esc, pop, stageTools, setActive, stepper } = window.Visuals;

  const svgURI = (s) => 'data:image/svg+xml,' + encodeURIComponent(s);

  /** Grey "text" lines: n full lines and a shorter last one. */
  const ph = (n) => `<div class="wv-ph" aria-hidden="true">${'<i></i>'.repeat(n)}<i class="s"></i></div>`;

  const SCENES = [
    { sky: '#bae6fd', sun: '#fde047', far: '#64748b', near: '#15803d' },
    { sky: '#fed7aa', sun: '#f97316', far: '#9a3412', near: '#7c2d12' },
    { sky: '#c7d2fe', sun: '#f8fafc', far: '#6366f1', near: '#312e81' },
    { sky: '#bbf7d0', sun: '#facc15', far: '#0f766e', near: '#365314' },
    { sky: '#fecdd3', sun: '#fb7185', far: '#be123c', near: '#4c0519' },
  ];

  /** A small landscape "photo" (16:9) drawn as SVG, so no image has to be downloaded. */
  function scene(i) {
    const c = SCENES[i % SCENES.length];
    const sx = 110 + ((i * 97) % 260);
    return svgURI(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 270"><rect width="480" height="270" fill="${c.sky}"/><circle cx="${sx}" cy="80" r="30" fill="${c.sun}"/><path d="M0 200 L100 110 L170 170 L270 80 L380 180 L480 130 V270 H0Z" fill="${c.far}"/><path d="M0 235 Q120 190 240 228 T480 220 V270 H0Z" fill="${c.near}"/></svg>`
    );
  }

  /** Runs an async animation and ignores the STOP thrown when it is cancelled. */
  async function guarded(fn) {
    try {
      await fn();
    } catch (e) {
      if (e !== STOP) throw e;
    }
  }

  /** Buttons with data-<key>: pressing one marks it and calls fn(value). */
  function choice(root, key, fn) {
    const btns = $$(root, `[data-${key}]`);
    btns.forEach((b) =>
      b.addEventListener('click', () => {
        btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        fn(b.dataset[key]);
      })
    );
  }

  /* ------------------------------------------------------------------ */
  /* 1. Where does a link take you?                                       */
  /* ------------------------------------------------------------------ */

  const NO_REQUEST = '<li class="none">∅ No request to any server: the page did not change</li>';

  const HREFS = {
    rel: {
      page: 'about',
      url: 'https://my-site.ge/about.html',
      net: '<li class="req"><fa-icon name="globe"></fa-icon> <strong>GET</strong> /about.html <span>→ my-site.ge (your own server)</span></li>' +
        '<li class="resolve"><span class="b">https://my-site.ge/</span> + <span class="r">about.html</span> = <strong>https://my-site.ge/about.html</strong></li>',
      cap: 'A <strong>relative path</strong>: the browser adds it to the folder of the current page and loads the new page from your own server.',
    },
    abs: {
      page: 'mdn',
      url: 'https://developer.mozilla.org/',
      net: '<li class="req"><fa-icon name="globe"></fa-icon> <strong>GET</strong> / <span>→ developer.mozilla.org (another server)</span></li>',
      cap: 'An <strong>absolute URL</strong> starts with <code>https://</code>: the full address. The browser leaves your site and asks another server for the page.',
    },
    frag: {
      cap: '<code>#</code> + an id: <strong>no request at all</strong>. The page stays, the browser scrolls to <code>id="pricing"</code> and adds <code>#pricing</code> to the address (you can share that link).',
    },
    mail: {
      app: 'mail',
      html: '<div class="t"><fa-icon name="mail"></fa-icon> New message</div><div class="f"><span>To</span> hello@example.com</div><div class="f"><span>Subject</span> Question</div><div class="body"></div><span class="send">Send</span>',
      cap: '<code>mailto:</code> opens the visitor\'s <strong>email app</strong> with the address filled in, and the subject from <code>?subject=</code>. Your page stays where it is. (No email app set up? Then nothing happens: show the address as text too.)',
    },
    tel: {
      app: 'dial',
      html: '<div class="num">+995 555 12 34 56</div><div class="keys" aria-hidden="true">' + '<i></i>'.repeat(9) + '</div><span class="call"><fa-icon name="phone"></fa-icon> Call</span>',
      cap: '<code>tel:</code> opens the <strong>phone dialer</strong> on phones (a computer asks which app to use). Write the number with the country code, without spaces: <code>tel:+995555123456</code>.',
    },
    dl: {
      app: 'dl',
      net: '<li class="req"><fa-icon name="globe"></fa-icon> <strong>GET</strong> /files/price-list.pdf <span>→ my-site.ge</span></li>',
      html: '<span class="ic"><fa-icon name="file"></fa-icon></span><div class="dlx"><div class="nm">price-list.pdf <span>240 KB</span></div><div class="prog"><i></i></div><div class="st">Downloading…</div></div>',
      cap: '<code>download</code>: the file is requested and <strong>saved</strong> to the Downloads folder instead of being opened in the tab. The page stays.',
    },
  };

  const HR_PAGES = {
    home: `<div class="wv-hr-top"><fa-icon name="home"></fa-icon> my-site.ge</div><div class="wv-hr-h">Welcome!</div>${ph(3)}<div class="wv-hr-h2">Features</div>${ph(4)}${ph(3)}<div class="wv-hr-h2" data-id="pricing">Pricing</div><div class="wv-hr-price"><span>Basic<b>9 ₾</b></span><span>Pro<b>19 ₾</b></span></div>${ph(2)}`,
    about: `<div class="wv-hr-top"><fa-icon name="home"></fa-icon> my-site.ge</div><div class="wv-hr-h">About us</div>${ph(3)}${ph(2)}`,
    mdn: `<div class="wv-hr-top other">developer.mozilla.org</div><div class="wv-hr-h">Resources for developers, by developers</div>${ph(3)}${ph(2)}`,
  };

  function initHrefs(root) {
    const view = $(root, '.wv-hr-view');
    const page = $(root, '.wv-hr-page');
    const url = $(root, '.wv-urlbar');
    const load = $(root, '.wv-hr-load');
    const app = $(root, '.wv-hr-app');
    const net = $(root, '.wv-hr-net');
    const caption = $(root, '.wv-caption');
    const links = $$(root, '[data-href]');
    const tools = stageTools(root);

    function home() {
      page.innerHTML = HR_PAGES.home;
      page.classList.remove('other');
      url.textContent = 'https://my-site.ge/index.html';
      app.className = 'wv-hr-app';
      app.innerHTML = '';
      view.scrollTop = 0;
    }

    function go(k) {
      tools.cancel();
      const h = HREFS[k];
      links.forEach((l) => l.classList.toggle('is-on', l.dataset.href === k));
      home(); // every link sits on index.html: start from there
      caption.innerHTML = h.cap;
      net.innerHTML = '';
      guarded(async () => {
        await tools.wait(200);
        if (k === 'frag') {
          net.innerHTML = NO_REQUEST;
          url.innerHTML = 'https://my-site.ge/index.html<mark>#pricing</mark>';
          const t = $(page, '[data-id="pricing"]');
          view.scrollTo({ top: t.offsetTop - 8, behavior: reduced() ? 'auto' : 'smooth' });
          t.classList.remove('is-target');
          void t.offsetWidth;
          t.classList.add('is-target');
        } else if (h.page) {
          net.innerHTML = h.net;
          load.classList.add('is-on');
          await tools.wait(reduced() ? 200 : 750);
          load.classList.remove('is-on');
          page.innerHTML = HR_PAGES[h.page];
          url.textContent = h.url;
          pop(page);
        } else {
          net.innerHTML = h.net || NO_REQUEST;
          app.innerHTML = h.html;
          app.className = `wv-hr-app ${h.app} is-on`;
          if (k === 'dl') {
            await tools.wait(reduced() ? 100 : 1000);
            $(app, '.st').textContent = '✓ Saved to Downloads';
            app.classList.add('is-done');
          }
        }
      });
    }

    links.forEach((l) => l.addEventListener('click', () => go(l.dataset.href)));
    home();
  }

  /* ------------------------------------------------------------------ */
  /* 2. Links to a part of the page                                       */
  /* ------------------------------------------------------------------ */

  function initFragment(root) {
    const view = $(root, '.wv-fr-view');
    const url = $(root, '.wv-urlbar');
    const css = $(root, '.wv-fr-css');
    const caption = $(root, '.wv-caption');
    const opt = (k) => $(root, `[data-opt="${k}"]`).checked;
    let token = 0;

    const sec = (id, title, extra = '') =>
      `<div class="wv-fr-sec" data-id="${id}"><div class="wv-fr-h">${title}<span class="wv-fr-warn"><fa-icon name="warn"></fa-icon> heading hidden under the header</span></div>${ph(4)}${ph(3)}${extra}</div>`;
    view.innerHTML =
      '<div class="wv-fr-header"><fa-icon name="compass"></fa-icon> Tbilisi Tours <span>☰</span></div>' +
      '<div class="wv-fr-nav"><button type="button" data-to="intro">Intro</button> · <button type="button" data-to="pricing">Pricing</button> · <button type="button" data-to="faq">FAQ</button></div>' +
      sec('intro', 'Intro') +
      sec('pricing', 'Pricing') +
      sec('faq', 'FAQ', '<button type="button" class="wv-fr-back" data-to="intro">↑ Back to top</button>');
    const header = $(view, '.wv-fr-header');

    function render() {
      view.classList.toggle('has-fixed', opt('header'));
      const rows = [`<span class="s">html</span> { scroll-behavior: <mark>${opt('smooth') ? 'smooth' : 'auto'}</mark>; }`];
      if (opt('header')) rows.push('<span class="s">header</span> { position: sticky; top: 0; }');
      if (opt('margin')) rows.push('<span class="s">section</span> { <mark>scroll-margin-top: 48px</mark>; }  <span class="c">/* header + a little */</span>');
      css.innerHTML = rows.join('\n');
      $$(view, '.is-covered').forEach((s) => s.classList.remove('is-covered'));
    }

    async function jump(id) {
      const my = ++token;
      const t = $(view, `[data-id="${id}"]`);
      const smooth = opt('smooth') && !reduced();
      const margin = opt('margin') ? 48 : 0;
      $$(view, '.wv-fr-sec').forEach((s) => s.classList.remove('is-target', 'is-covered'));
      view.scrollTo({ top: Math.max(0, t.offsetTop - margin), behavior: smooth ? 'smooth' : 'auto' });
      url.innerHTML = `https://tbilisi-tours.ge/<mark>#${id}</mark>`;
      t.classList.add('is-target');
      await sleep(smooth ? 700 : 60);
      if (my !== token) return;
      const head = $(t, '.wv-fr-h');
      const covered = opt('header') && head.getBoundingClientRect().top < header.getBoundingClientRect().bottom - 2;
      t.classList.toggle('is-covered', covered);
      if (covered) caption.innerHTML = '<fa-icon name="warn"></fa-icon> The browser scrolled exactly to the section, so its top is now <strong>under the fixed header</strong>. Switch on <code>scroll-margin-top</code>.';
      else if (opt('header')) caption.innerHTML = `✓ <code>scroll-margin-top</code> makes the browser stop 48px earlier, so "${head.firstChild.textContent}" shows up just below the header.`;
      else caption.innerHTML = `The browser scrolled until <code>id="${id}"</code> was at the top and added <code>#${id}</code> to the address.${smooth ? ' <code>scroll-behavior: smooth</code> animates the jump.' : ' Without <code>smooth</code> it jumps instantly.'}`;
    }

    view.addEventListener('click', (e) => {
      const b = e.target.closest('[data-to]');
      if (b) jump(b.dataset.to);
    });
    $$(root, '[data-opt]').forEach((c) => c.addEventListener('change', render));
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 3. target="_blank" and tabnabbing                                    */
  /* ------------------------------------------------------------------ */

  function initTabnab(root) {
    const stage = $(root, '.wv-stage');
    const chk = $(root, '[data-opt="noopener"]');
    const code = $(root, '.wv-tn-code');
    const caption = $(root, '.wv-caption');
    const A = $(stage, '[data-actor="a"]');
    const B = $(stage, '[data-actor="b"]');
    const winA = $(A, '.wv-box');
    const winB = $(B, '.wv-box');
    const tools = stageTools(stage);

    const SHOP = `<div class="wv-tn-url"><fa-icon name="lock"></fa-icon> my-shop.ge/account</div><div class="wv-tn-page"><div class="wv-tn-h"><fa-icon name="hand"></fa-icon> Hi, Nino</div>${ph(2)}<span class="wv-tn-link"><fa-icon name="flame"></fa-icon> Today's deals ↗</span></div>`;
    const FAKE = `<div class="wv-tn-url bad"><fa-icon name="lock"></fa-icon> my-sh<mark>0</mark>p.ge/login</div><div class="wv-tn-page"><div class="wv-tn-h">Session expired</div><div class="wv-tn-field">Email</div><div class="wv-tn-field">Password</div><span class="wv-tn-btn">Log in</span></div>`;
    const DEALS = `<div class="wv-tn-url"><fa-icon name="lock"></fa-icon> cool-deals.example</div><div class="wv-tn-page"><div class="wv-tn-h">-70% on everything!</div>${ph(3)}<div class="wv-tn-script"></div></div>`;

    const safe = () => chk.checked;

    function renderCode() {
      code.innerHTML = `&lt;a href="https://cool-deals.example" target="_blank"${safe() ? ' <mark>rel="noopener"</mark>' : ''}&gt;Today's deals&lt;/a&gt;`;
    }

    const steps = [
      async () => {
        setActive(stage, ['a']);
        $(winA, '.wv-tn-link').classList.add('is-click');
        caption.innerHTML = 'You are logged in to your shop and click a link that has <code>target="_blank"</code>.';
        await tools.wait(700);
      },
      async () => {
        await tools.packet('a', 'b', 'target="_blank"', 'info');
        B.classList.add('is-open');
        winB.innerHTML = DEALS;
        A.classList.add('is-bg');
        setActive(stage, ['b']);
        caption.innerHTML = 'A new tab opens and you read the deals. Tab 1 is still open, in the background: you are not looking at it.';
      },
      async () => {
        const script = $(winB, '.wv-tn-script');
        script.innerHTML = '&lt;script&gt; window.opener.location = "https://my-sh0p.ge/login" &lt;/script&gt;';
        pop(script);
        await tools.wait(600);
        if (safe()) {
          await tools.packet('b', 'a', 'window.opener → null', 'ok');
          caption.innerHTML = 'The deals page runs a script that reaches for <code>window.opener</code> (the tab that opened it). With <code>noopener</code> it gets <code>null</code>: <strong>no access</strong> to your tab.';
        } else {
          await tools.packet('b', 'a', 'opener.location = …', 'err');
          winA.innerHTML = FAKE;
          pop(winA);
          caption.innerHTML = 'The deals page runs a script: <code>window.opener</code> is <strong>your shop\'s tab</strong>, and it silently sends that tab to another address. You don\'t see it happen.';
        }
      },
      async () => {
        A.classList.remove('is-bg');
        B.classList.add('is-bg');
        setActive(stage, ['a']);
        caption.innerHTML = safe()
          ? '✓ You come back to tab 1: exactly as you left it. That\'s all <code>rel="noopener"</code> does, and it\'s enough.'
          : '<fa-icon name="cross"></fa-icon> You come back to tab 1: "Session expired, log in again". It looks like your shop, but the address is <strong>my-sh<mark>0</mark>p.ge</strong> (a zero). You type your password… for the attacker. Modern browsers now treat <code>_blank</code> as <code>noopener</code> by default, but older ones and <code>window.open()</code> don\'t: write it anyway.';
        await tools.wait(300);
      },
    ];

    function reset() {
      winA.innerHTML = SHOP;
      winB.innerHTML = '';
      A.classList.remove('is-bg');
      B.classList.remove('is-open', 'is-bg');
      setActive(stage, []);
      renderCode();
      caption.innerHTML = 'Press <strong><fa-icon name="play"></fa-icon> Play</strong>. Then switch <code>rel="noopener"</code> on and play it again.';
    }

    stepper(root, steps, tools, reset);
    chk.addEventListener('change', () => $(root, '[data-act="reset"]').click());
  }

  /* ------------------------------------------------------------------ */
  /* 4. Link text in a screen reader's list of links                       */
  /* ------------------------------------------------------------------ */

  const LINK_TEXTS = {
    bad: [
      ['To see our prices, ', 'click here', '.'],
      ['Our lunch menu is ready: ', 'click here', '.'],
      ['We opened a new café in Batumi. ', 'Read more', ''],
      ['Questions? Write to us ', 'here', '.'],
    ],
    good: [
      ['See ', 'our prices', '.'],
      ['Our ', 'lunch menu (PDF, 1 MB)', ' is ready.'],
      ['We opened ', 'a new café in Batumi', '.'],
      ['Questions? ', 'Email us', '.'],
    ],
  };

  function initLinklist(root) {
    const page = $(root, '.wv-ll-page');
    const list = $(root, '.wv-ll-list');
    const verdict = $(root, '.wv-ll-verdict');
    const btn = $(root, '[data-act="list"]');
    let version = 'bad';

    function render() {
      page.innerHTML =
        '<div class="wv-ll-h"><fa-icon name="coffee"></fa-icon> Café Sakhli</div>' +
        LINK_TEXTS[version].map(([a, b, c], i) => `<p>${a}<span class="wv-ll-a" data-i="${i}">${b}</span>${c}</p>`).join('');
      list.innerHTML = '<li class="empty">Press the button to hear only the links, without the text around them.</li>';
      verdict.textContent = '';
      verdict.className = 'wv-ll-verdict';
    }

    function showList() {
      const items = LINK_TEXTS[version];
      list.innerHTML = items.map(([, b], i) => `<li data-i="${i}" style="--k:${i}"><span class="r">link</span> ${b}</li>`).join('');
      verdict.className = `wv-ll-verdict ${version}`;
      verdict.innerHTML =
        version === 'bad'
          ? '<fa-icon name="cross"></fa-icon> Four links to four different places, and the list says "click here, click here, Read more, here". Which one is the menu?'
          : '<fa-icon name="check"></fa-icon> Every link says where it goes, even out of context. The file type and size warn users before a download.';
    }

    function light(e) {
      const el = e.target.closest('[data-i]');
      const i = el ? el.dataset.i : null;
      $$(root, '[data-i]').forEach((x) => x.classList.toggle('is-hot', x.dataset.i === i));
    }
    [page, list].forEach((el) => {
      el.addEventListener('mouseover', light);
      el.addEventListener('mouseleave', () => $$(root, '.is-hot').forEach((x) => x.classList.remove('is-hot')));
    });

    btn.addEventListener('click', showList);
    choice(root, 'version', (v) => {
      version = v;
      render();
    });
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 5. Link or button: what the keyboard can reach                       */
  /* ------------------------------------------------------------------ */

  const FOCUS_ITEMS = [
    {
      look: '<span class="wv-fc-link">Pricing</span>',
      code: '<a href="/pricing">',
      focus: true,
      enter: '→ Goes to /pricing: Enter follows a link.',
      space: '↓ Space scrolls the page: it does <strong>not</strong> follow links.',
      click: '→ Goes to /pricing.',
    },
    {
      look: '<span class="wv-fc-btn"><fa-icon name="cart"></fa-icon> Add to cart</span>',
      code: '<button>',
      focus: true,
      enter: '<fa-icon name="cart"></fa-icon> Added to cart: Enter presses a button.',
      space: '<fa-icon name="cart"></fa-icon> Added to cart: Space presses a button too.',
      click: '<fa-icon name="cart"></fa-icon> Added to cart.',
    },
    {
      look: '<span class="wv-fc-link">Menu</span>',
      code: '<a onclick="…"> (no href)',
      focus: false,
      click: '<fa-icon name="folder"></fa-icon> Menu opened, but only with a mouse.',
    },
    {
      look: '<span class="wv-fc-btn"><fa-icon name="tag"></fa-icon> Buy now</span>',
      code: '<div onclick="…">',
      focus: false,
      click: '<fa-icon name="tag"></fa-icon> Checkout opened, but only with a mouse.',
    },
    {
      look: '<span class="wv-fc-btn ghost">☰ Open menu</span>',
      code: '<button>',
      focus: true,
      enter: '<fa-icon name="folder"></fa-icon> Menu opened.',
      space: '<fa-icon name="folder"></fa-icon> Menu opened.',
      click: '<fa-icon name="folder"></fa-icon> Menu opened.',
    },
  ];

  function initFocus(root) {
    const row = $(root, '.wv-fc-row');
    const ring = $(root, '.wv-fc-ring');
    const log = $(root, '.wv-fc-log');
    let at = -1;

    row.insertAdjacentHTML(
      'afterbegin',
      FOCUS_ITEMS.map((it, i) => `<div class="wv-fc-item${it.focus ? '' : ' no'}" data-i="${i}">${it.look}<code>${esc(it.code)}</code></div>`).join('')
    );
    const items = $$(row, '.wv-fc-item');

    function say(html) {
      const li = document.createElement('li');
      li.innerHTML = html;
      log.prepend(li);
      while (log.children.length > 5) log.lastChild.remove();
    }

    function place() {
      ring.classList.toggle('is-on', at >= 0);
      if (at < 0) return;
      const el = items[at].firstElementChild;
      ring.style.transform = `translate(${el.offsetLeft - 4}px, ${el.offsetTop - 4}px)`;
      ring.style.width = `${el.offsetWidth + 8}px`;
      ring.style.height = `${el.offsetHeight + 8}px`;
    }

    function tab(dir) {
      let i = at;
      for (let n = 0; n < items.length; n++) {
        i += dir;
        if (i < 0 || i >= items.length) {
          at = -1;
          place();
          say('⇥ Focus left this group: it moved on to the rest of the page.');
          return;
        }
        if (FOCUS_ITEMS[i].focus) {
          at = i;
          place();
          say(`⇥ Focus on <code>${esc(FOCUS_ITEMS[i].code)}</code>`);
          return;
        }
        const skipped = items[i];
        skipped.classList.remove('is-skipped');
        void skipped.offsetWidth;
        skipped.classList.add('is-skipped');
        say(`⤼ Skipped <code>${esc(FOCUS_ITEMS[i].code)}</code>: it can't get keyboard focus.`);
      }
    }

    function press(key) {
      if (at < 0) {
        say('Nothing has focus: press <kbd>Tab</kbd> first.');
        return;
      }
      say(`<kbd>${key === 'enter' ? 'Enter' : 'Space'}</kbd> → ${FOCUS_ITEMS[at][key]}`);
      pop(items[at]);
    }

    $(root, '[data-key="tab"]').addEventListener('click', () => tab(1));
    $(root, '[data-key="shift"]').addEventListener('click', () => tab(-1));
    $(root, '[data-key="enter"]').addEventListener('click', () => press('enter'));
    $(root, '[data-key="space"]').addEventListener('click', () => press('space'));
    items.forEach((el, i) =>
      el.addEventListener('click', () => {
        say(`<fa-icon name="hand"></fa-icon> Mouse click on <code>${esc(FOCUS_ITEMS[i].code)}</code> → ${FOCUS_ITEMS[i].click}`);
        pop(el);
      })
    );
    window.addEventListener('resize', place);
    say('A keyboard user can reach <strong>3 of these 5</strong> controls. Press <kbd>Tab</kbd> to see which.');
  }

  /* ------------------------------------------------------------------ */
  /* 6. Layout shift: images without width and height                     */
  /* ------------------------------------------------------------------ */

  const CURSOR = svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22"><path d="M2 1 L2 18 L7 13.5 L10.5 21 L13.5 19.7 L10 12.3 L16.5 12.3 Z" fill="#111827" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>');

  function initCls(root) {
    const page = $(root, '.wv-cls-page');
    const dims = $(root, '[data-opt="dims"]');
    const code = $(root, '.wv-cls-code');
    const meter = $(root, '.wv-cls-meter');
    const caption = $(root, '.wv-caption');
    const tools = stageTools(root);

    page.innerHTML =
      `<div class="wv-cls-h">Hiking in Kazbegi</div>${ph(2)}` +
      '<div class="wv-cls-slot"><img alt="Mount Kazbegi above green hills" width="480" height="270"></div>' +
      `<span class="wv-cls-btn">Read the full guide →</span>${ph(3)}${ph(2)}` +
      `<img class="wv-cls-cursor" src="${CURSOR}" alt="" width="22" height="22"><span class="wv-cls-boom" aria-hidden="true"></span>`;
    const slot = $(page, '.wv-cls-slot');
    const img = $(slot, 'img');
    const btn = $(page, '.wv-cls-btn');
    const cursor = $(page, '.wv-cls-cursor');
    const boom = $(page, '.wv-cls-boom');

    function renderCode() {
      const on = dims.checked;
      code.innerHTML =
        `&lt;img src="kazbegi.jpg" alt="Mount Kazbegi above green hills"${on ? '\n     <mark>width="480" height="270"</mark>' : ''}&gt;\n\n` +
        '<span class="c">/* CSS */</span>\nimg { max-width: 100%; height: auto; }';
    }

    function renderMeter(score) {
      if (score === null) {
        meter.innerHTML = '<div class="wv-cls-score"><span>Layout shift score (CLS)</span><strong>…</strong></div><div class="wv-cls-scale"><i style="left:0%"></i></div>';
        return;
      }
      const rate = score <= 0.1 ? ['good', '✓ Good'] : score <= 0.25 ? ['mid', '<fa-icon name="warn"></fa-icon> Needs improvement'] : ['poor', '✕ Poor'];
      meter.innerHTML = `<div class="wv-cls-score"><span>Layout shift score (CLS)</span><strong>${score.toFixed(2)}</strong><span class="rate ${rate[0]}">${rate[1]}</span></div><div class="wv-cls-scale"><i style="left:${Math.min(score / 0.5, 1) * 100}%"></i></div><div class="wv-cls-ticks"><span>0</span><span>0.1</span><span>0.25</span><span>0.5+</span></div>`;
    }

    function moveCursor(x, y, animate) {
      cursor.style.transition = animate && !reduced() ? '' : 'none';
      cursor.style.transform = `translate(${x}px, ${y}px)`;
    }

    function loaded() {
      img.src = scene(3);
      slot.classList.add('is-loaded');
      slot.style.height = '';
    }

    function reload() {
      tools.cancel();
      const on = dims.checked;
      renderCode();
      slot.classList.toggle('is-reserved', on);
      slot.classList.remove('is-loaded', 'is-miss');
      btn.classList.remove('is-hit');
      boom.classList.remove('is-on');
      img.removeAttribute('src');
      slot.style.height = on ? '' : '0px';
      renderMeter(null);
      moveCursor(page.clientWidth - 40, page.clientHeight - 36, false);
      caption.innerHTML = 'The page is loading. The text is already there, the photo is still on its way… and you are about to click the button.';
      guarded(async () => {
        await tools.wait(250);
        moveCursor(btn.offsetLeft + btn.offsetWidth / 2, btn.offsetTop + btn.offsetHeight / 2, true);
        await tools.wait(reduced() ? 200 : 900);
        const pageH = page.clientHeight;
        const before = btn.offsetTop;
        const h = (slot.clientWidth * 270) / 480;
        img.src = scene(3);
        slot.classList.add('is-loaded');
        if (!on) slot.style.height = `${h}px`;
        await tools.wait(260);
        cursor.classList.remove('is-click');
        void cursor.offsetWidth;
        cursor.classList.add('is-click');
        if (on) {
          btn.classList.add('is-hit');
          renderMeter(0);
          caption.innerHTML = '✓ The browser knew the photo\'s proportions from <code>width</code> and <code>height</code>, so it kept the space free. Nothing moved: you clicked the button.';
        } else {
          slot.classList.add('is-miss');
          boom.style.transform = cursor.style.transform;
          boom.classList.add('is-on');
          const impact = Math.min(1, (pageH - before + h) / pageH);
          renderMeter(impact * Math.min(1, h / pageH));
          caption.innerHTML = `<fa-icon name="cross"></fa-icon> The browser didn't know how tall the photo would be, so it gave it <strong>0px</strong>. When it arrived, everything below jumped <strong>${Math.round(h)}px</strong> down, and you clicked the photo instead of the button.`;
        }
      });
    }

    $(root, '[data-act="reload"]').addEventListener('click', reload);
    dims.addEventListener('change', reload);
    renderCode();
    loaded();
    renderMeter(null);
    moveCursor(9999, 9999, false);
    cursor.style.opacity = '0';
    $(root, '[data-act="reload"]').addEventListener('click', () => (cursor.style.opacity = ''), { once: true });
    dims.addEventListener('change', () => (cursor.style.opacity = ''), { once: true });
    caption.innerHTML = 'Press <strong><fa-icon name="reset"></fa-icon> Reload the page</strong> and watch the button, then switch <code>width</code>/<code>height</code> on and reload again.';
  }

  /* ------------------------------------------------------------------ */
  /* 7. loading="lazy" and the network                                    */
  /* ------------------------------------------------------------------ */

  const LZ_SIZES = [320, 180, 240, 160, 210, 190, 230, 170];

  function initLazy(root) {
    addSpeed(root);
    const view = $(root, '.wv-lz-view');
    const log = $(root, '.wv-lz-log');
    const total = $(root, '.wv-lz-total');
    const lazy = $(root, '[data-opt="lazy"]');
    const hero = $(root, '[data-opt="hero"]');
    let gen = 0;
    let io = null;
    let t0 = 0;
    let heroAt = null;

    view.innerHTML = LZ_SIZES.map(
      (kb, i) =>
        `${i === 0 ? '<div class="wv-lz-h">Svaneti in 8 photos</div>' : ph(3)}<figure class="wv-lz-fig${i === 0 ? ' hero' : ''}" data-i="${i}"><img alt="" width="480" height="270"><figcaption>${i === 0 ? 'hero.avif' : `photo-${i}.avif`}</figcaption></figure>`
    ).join('') + ph(2);
    const figs = $$(view, '.wv-lz-fig');

    function renderTotal() {
      const done = figs.filter((f) => f.dataset.state === 'done');
      const kb = done.reduce((s, f) => s + LZ_SIZES[f.dataset.i], 0);
      const left = LZ_SIZES.reduce((s, v) => s + v, 0) - figs.filter((f) => f.dataset.state).reduce((s, f) => s + LZ_SIZES[f.dataset.i], 0);
      total.innerHTML =
        `<span><strong>${done.length}</strong> of 8 images · <strong>${kb} KB</strong> downloaded</span>` +
        (left ? `<span>Not requested (yet): ${left} KB</span>` : '') +
        (heroAt !== null ? `<span class="${heroAt > 0.8 ? 'slow' : ''}">Hero visible after <strong>${heroAt.toFixed(1)} s</strong></span>` : '');
    }

    function request(i, why) {
      const fig = figs[i];
      if (fig.dataset.state) return;
      fig.dataset.state = 'loading';
      const li = document.createElement('li');
      li.innerHTML = `<span class="f">${$(fig, 'figcaption').textContent}</span><span class="k">${LZ_SIZES[i]} KB</span><span class="w">${why}</span><i class="bar"></i>`;
      log.appendChild(li);
      log.scrollTop = log.scrollHeight;
      const my = gen;
      setTimeout(() => {
        if (my !== gen) return;
        $(fig, 'img').src = scene(i);
        fig.dataset.state = 'done';
        li.classList.add('is-done');
        if (i === 0) heroAt = ((performance.now() - t0) / 1000) * speedOf(root) + 0.3; // in demo seconds, + the time to get the HTML
        renderTotal();
      }, (reduced() ? 50 : i === 0 ? 350 : 450 + LZ_SIZES[i]) / speedOf(root));
      renderTotal();
    }

    function reload() {
      gen++;
      const my = gen;
      if (io) io.disconnect();
      io = null;
      log.innerHTML = '<li class="doc"><span class="f">index.html</span><span class="k">14 KB</span><span class="w">the page</span></li>';
      figs.forEach((f) => {
        delete f.dataset.state;
        $(f, 'img').removeAttribute('src');
      });
      view.scrollTop = 0;
      heroAt = null;
      t0 = performance.now();
      hero.disabled = !lazy.checked;
      const late = lazy.checked && hero.checked;
      setTimeout(() => my === gen && request(0, late ? 'lazy: waits for the layout' : 'at once, fetchpriority="high"'), (late ? 700 : 0) / speedOf(root));
      if (!lazy.checked) {
        figs.slice(1).forEach((f, k) => setTimeout(() => my === gen && request(k + 1, 'at once'), (90 * (k + 1)) / speedOf(root)));
      } else {
        io = new IntersectionObserver(
          (entries) => entries.forEach((e) => e.isIntersecting && request(Number(e.target.dataset.i), 'scrolled near')),
          { root: view, rootMargin: '0px 0px 120px 0px' }
        );
        figs.slice(1).forEach((f) => io.observe(f));
      }
      renderTotal();
    }

    $(root, '[data-act="reload"]').addEventListener('click', reload);
    lazy.addEventListener('change', reload);
    hero.addEventListener('change', reload);
    reload();
  }

  /* ------------------------------------------------------------------ */
  /* 8. Alt text and a screen reader                                      */
  /* ------------------------------------------------------------------ */

  const ALT_PICS = {
    photo: svgURI('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#e0f2fe"/><rect x="230" y="20" width="60" height="44" rx="4" fill="#bae6fd" stroke="#7dd3fc"/><circle cx="110" cy="72" r="22" fill="#f5d0a9"/><path d="M88 62 Q110 36 132 62 Q122 52 110 54 Q98 52 88 62Z" fill="#422006"/><path d="M66 150 Q110 92 154 150Z" fill="#4f46e5"/><circle cx="212" cy="72" r="22" fill="#c08457"/><path d="M190 66 Q212 34 234 66 Q232 48 212 48 Q192 48 190 66Z" fill="#111827"/><path d="M168 150 Q212 92 256 150Z" fill="#059669"/><rect x="0" y="140" width="320" height="40" fill="#a16207"/><rect x="132" y="98" width="58" height="40" rx="3" fill="#334155"/><rect x="136" y="102" width="50" height="30" fill="#38bdf8"/><rect x="122" y="137" width="78" height="6" rx="2" fill="#64748b"/></svg>'),
    logo: svgURI('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 48"><path d="M10 16h24l-3 24H13z" fill="#4f46e5"/><path d="M16 16v-4a6 6 0 0 1 12 0v4" fill="none" stroke="#4f46e5" stroke-width="3"/><text x="42" y="32" font-family="system-ui,sans-serif" font-size="22" font-weight="800" fill="#1e1b4b">MyShop</text></svg>'),
    deco: svgURI('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 24"><path d="M10 12 H120 M180 12 H290" stroke="#d97706" stroke-width="2"/><path d="M130 12 q10 -12 20 0 t20 0" fill="none" stroke="#d97706" stroke-width="2.5"/><circle cx="150" cy="12" r="3" fill="#d97706"/></svg>'),
    chart: svgURI('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150"><rect width="240" height="150" fill="#fff"/><line x1="30" y1="125" x2="230" y2="125" stroke="#94a3b8"/><rect x="50" y="85" width="36" height="40" rx="3" fill="#a5b4fc"/><rect x="110" y="70" width="36" height="55" rx="3" fill="#818cf8"/><rect x="170" y="45" width="36" height="80" rx="3" fill="#4f46e5"/><g font-family="system-ui,sans-serif" font-size="11" fill="#334155" text-anchor="middle"><text x="68" y="140">2024</text><text x="128" y="140">2025</text><text x="188" y="140">2026</text><text x="68" y="80">40k</text><text x="128" y="65">55k</text><text x="188" y="40">80k</text></g></svg>'),
  };

  const ALT_CASES = {
    photo: {
      file: 'IMG_4032.jpg',
      size: [320, 180],
      wrap: (img) => `<div class="wv-alt-cap">Our team</div>${img}<p>We are a small studio in Tbilisi.</p>`,
      choices: [
        { alt: null, sr: '"IMG_4032.jpg, image"', v: 'bad', why: 'No <code>alt</code> at all: many screen readers read the file name instead. Meaningless.' },
        { alt: 'Image of a photo', sr: '"image, Image of a photo"', v: 'bad', why: 'The reader already says "image". And this says nothing about what\'s in it.' },
        { alt: '', sr: '(silence: the image is skipped)', v: 'warn', why: 'Empty <code>alt</code> hides the image, but this one carries information: the team. It\'s lost.' },
        { alt: 'Two developers pair-programming at one laptop', sr: '"image, Two developers pair-programming at one laptop"', v: 'good', why: 'Short, and says what matters in this context.' },
      ],
    },
    logo: {
      file: 'logo.svg',
      size: [170, 48],
      wrap: (img) => `<div class="wv-alt-nav"><span class="wv-alt-link">${img}</span><span>Shop</span><span>Cart</span></div><p>The logo links to the home page.</p>`,
      link: true,
      choices: [
        { alt: null, sr: '"link, logo.svg"', v: 'bad', why: 'The link has no text, so the reader announces the file name (or just "link").' },
        { alt: 'Logo', sr: '"link, Logo"', v: 'bad', why: 'Which logo, and where does the link go?' },
        { alt: 'MyShop logo', sr: '"link, MyShop logo"', v: 'warn', why: 'Better, but it describes the picture. Inside a link, <code>alt</code> should say where the link goes.' },
        { alt: 'MyShop home', sr: '"link, MyShop home"', v: 'good', why: 'In a link or button, <code>alt</code> describes the <strong>action</strong>: go to MyShop\'s home page.' },
      ],
    },
    deco: {
      file: 'divider.svg',
      size: [300, 24],
      wrap: (img) => `<p>…and that was our first year.</p><div class="wv-alt-center">${img}</div><p>Next year we open a second café.</p>`,
      choices: [
        { alt: null, sr: '"divider.svg, image"', v: 'bad', why: 'Without <code>alt</code> the reader can\'t know it\'s decoration, so it reads the file name.' },
        { alt: 'Decorative orange swirly line', sr: '"image, Decorative orange swirly line"', v: 'bad', why: 'Accurate, but it\'s noise: the listener learns nothing they need.' },
        { alt: '', sr: '(silence: the image is skipped) ✓', v: 'good', why: 'Purely decorative: <code>alt=""</code> tells the reader to skip it. (A CSS background would also work.)' },
      ],
    },
    chart: {
      file: 'sales-chart.png',
      size: [240, 150],
      wrap: (img) => `<div class="wv-alt-cap">Our growth</div>${img}<p>Full numbers are in the table below.</p>`,
      choices: [
        { alt: null, sr: '"sales-chart.png, image"', v: 'bad', why: 'The most important picture on the page, and the reader only gets a file name.' },
        { alt: 'Chart', sr: '"image, Chart"', v: 'bad', why: 'A chart of what? What does it show?' },
        { alt: 'Bar chart of sales', sr: '"image, Bar chart of sales"', v: 'warn', why: 'Says what kind of image it is, not what it means.' },
        { alt: 'Sales doubled from 40k in 2024 to 80k in 2026', sr: '"image, Sales doubled from 40k in 2024 to 80k in 2026"', v: 'good', why: 'The <strong>conclusion</strong> in one sentence; the full data goes in a table or the text.' },
      ],
    },
  };

  function initAlt(root) {
    const ctx = $(root, '.wv-alt-ctx');
    const choices = $(root, '.wv-alt-choices');
    const code = $(root, '.wv-alt-code');
    const sr = $(root, '.wv-sr');
    const verdict = $(root, '.wv-alt-verdict');
    const broken = $(root, '[data-act="broken"]');
    let key = 'photo';
    let pick = 0;

    function imgHTML(c, ch) {
      const [w, h] = c.size;
      if (!broken.checked) return `<img src="${ALT_PICS[key]}" alt="${esc(ch.alt || '')}" width="${w}" height="${h}">`;
      if (ch.alt === '') return `<span class="wv-alt-gone" style="width:${w}px;height:${h}px" title="Nothing is shown"></span>`;
      return `<span class="wv-alt-broken" style="width:${w}px;height:${h}px"><span class="ic" aria-hidden="true"><fa-icon name="image"></fa-icon></span>${ch.alt ? esc(ch.alt) : ''}</span>`;
    }

    function render() {
      const c = ALT_CASES[key];
      const ch = c.choices[pick];
      ctx.innerHTML = c.wrap(imgHTML(c, ch));
      const attr = ch.alt === null ? '' : ` <mark>alt="${esc(ch.alt)}"</mark>`;
      const tag = `&lt;img src="${c.file}"${attr}&gt;`;
      code.innerHTML = c.link ? `&lt;a href="/"&gt;\n  ${tag}\n&lt;/a&gt;` : tag;
      sr.innerHTML = `<fa-icon name="speaker"></fa-icon> ${esc(ch.sr)}`;
      pop(sr);
      verdict.className = `wv-alt-verdict ${ch.v}`;
      verdict.innerHTML = `${{ good: '<fa-icon name="check"></fa-icon>', warn: '<fa-icon name="warn"></fa-icon>', bad: '<fa-icon name="cross"></fa-icon>' }[ch.v]} ${ch.why}`;
      $$(choices, 'button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === pick)));
    }

    function build() {
      choices.innerHTML = ALT_CASES[key].choices
        .map((ch) => `<button type="button" class="wv-alt-choice">${ch.alt === null ? '<em>no alt attribute</em>' : `alt="${esc(ch.alt)}"`}</button>`)
        .join('');
      $$(choices, 'button').forEach((b, i) =>
        b.addEventListener('click', () => {
          pick = i;
          render();
        })
      );
      render();
    }

    choice(root, 'case', (k) => {
      key = k;
      pick = 0;
      build();
    });
    broken.addEventListener('change', render);
    build();
  }

  /* ------------------------------------------------------------------ */
  /* 9. Image formats: size and sharpness                                 */
  /* ------------------------------------------------------------------ */

  const HEART = 'M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z';

  const FORMATS = {
    photo: {
      rows: [['PNG', 1900], ['JPEG', 240], ['WebP', 170], ['AVIF', 110]],
      note: 'A 1200 × 800 photo at the same visible quality. PNG keeps every pixel exactly (lossless): perfect for screenshots, huge for photos.',
    },
    logo: {
      rows: [['PNG, 512 px', 24], ['JPEG, 512 px', 31], ['SVG', 1.2]],
      note: 'A simple logo. SVG stores shapes, not pixels: a few lines of text, sharp at every size. JPEG has no transparency and blurs sharp edges.',
    },
    anim: {
      rows: [['GIF', 3800], ['MP4 video', 420], ['WebM video', 310]],
      note: 'A 5-second animation. A GIF stores every frame as a full picture with 256 colors; a video stores only what changes between frames.',
    },
  };

  const kbText = (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)} MB` : `${v} KB`);

  function initFormats(root) {
    const bars = $(root, '.wv-fm-bars');
    const note = $(root, '.wv-fm-note');
    const zoom = $(root, '[data-act="zoom"]');
    const zoomOut = $(root, '[data-out="zoom"]');
    const canvas = $(root, 'canvas');
    const vector = $(root, '.wv-fm-vector');

    function render(kind) {
      const f = FORMATS[kind];
      const max = Math.max(...f.rows.map((r) => r[1]));
      const min = Math.min(...f.rows.map((r) => r[1]));
      bars.innerHTML = f.rows
        .map(
          ([name, v]) =>
            `<div class="wv-fm-row${v === min ? ' best' : ''}" title="${name}: about ${kbText(v)}"><span class="n">${name}</span><span class="track"><i style="--w:${Math.max((v / max) * 100, 0.8)}%"></i></span><span class="v">${kbText(v)}${v === min ? ' <em>smallest</em>' : ''}</span></div>`
        )
        .join('');
      note.textContent = f.note;
      // let the bars grow from zero
      $$(bars, 'i').forEach((i) => {
        i.style.width = '0';
        requestAnimationFrame(() => requestAnimationFrame(() => (i.style.width = 'var(--w)')));
      });
    }

    // The raster version: the icon drawn once into 24 × 24 pixels
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e11d48';
    ctx.fill(new Path2D(HEART));

    function size() {
      const px = 24 * Number(zoom.value);
      canvas.style.width = canvas.style.height = `${px}px`;
      vector.style.width = vector.style.height = `${px}px`;
      zoomOut.textContent = `${zoom.value}×`;
    }

    choice(root, 'kind', render);
    zoom.addEventListener('input', size);
    render('photo');
    size();
  }

  /** Seconds since the previous frame (0 for the first one, at most 0.1 after a pause in rendering). */
  function frameClock() {
    let prev = null;
    const step = (now) => {
      const dt = prev === null ? 0 : Math.min((now - prev) / 1000, 0.1);
      prev = now;
      return dt;
    };
    step.reset = () => (prev = null);
    return step;
  }

  /* ------------------------------------------------------------------ */
  /* 10. Video attributes                                                 */
  /* ------------------------------------------------------------------ */

  const VIDEO_LEN = 8;
  const clock = (t) => `0:${String(Math.floor(t)).padStart(2, '0')}`;

  function initVideo(root) {
    addSpeed(root);
    const screen = $(root, '.wv-vd-screen');
    const code = $(root, '.wv-vd-code');
    const notes = $(root, '.wv-vd-notes');
    const toast = $(root, '.wv-vd-toast');
    const big = $(root, '.wv-vd-big');
    const playBtn = $(root, '[data-c="play"]');
    const muteBtn = $(root, '[data-c="mute"]');
    const fill = $(root, '.wv-vd-track i');
    const time = $(root, '.wv-vd-time');
    const sun = $(root, '.wv-vd-sun');
    const cloud = $(root, '.wv-vd-cloud');
    const opt = (k) => $(root, `[data-opt="${k}"]`);
    const on = (k) => opt(k).checked;
    const preload = $(root, '[data-opt="preload"]');
    let t = 0;
    let playing = false;
    let started = false;
    const frameStep = frameClock();
    let toastTimer;

    function draw() {
      const p = t / VIDEO_LEN;
      sun.setAttribute('cx', String(30 + p * 260));
      sun.setAttribute('cy', String(110 - Math.sin(p * Math.PI) * 80));
      cloud.setAttribute('transform', `translate(${p * 60} 0)`);
      fill.style.width = `${p * 100}%`;
      time.textContent = `${clock(t)} / ${clock(VIDEO_LEN)}`;
      const showPoster = on('poster') && !started;
      screen.classList.toggle('show-poster', showPoster);
      screen.classList.toggle('show-black', !showPoster && !started && preload.value === 'none');
      screen.classList.toggle('has-controls', on('controls'));
      screen.classList.toggle('is-playing', playing);
      big.hidden = !on('controls') || playing;
      playBtn.innerHTML = playing ? '<fa-icon name="pause"></fa-icon>' : '<fa-icon name="play"></fa-icon>';
      playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      muteBtn.innerHTML = on('muted') ? '<fa-icon name="mute"></fa-icon>' : '<fa-icon name="speaker"></fa-icon>';
      muteBtn.setAttribute('aria-label', on('muted') ? 'Unmute' : 'Mute');
    }

    function tick(now) {
      if (!playing) return;
      t += frameStep(now) * speedOf(root);
      if (t >= VIDEO_LEN) {
        if (on('loop')) t = 0;
        else {
          t = VIDEO_LEN;
          playing = false;
        }
      }
      draw();
      if (playing) requestAnimationFrame(tick);
    }

    function play() {
      if (playing) return;
      if (t >= VIDEO_LEN) t = 0;
      playing = true;
      started = true;
      frameStep.reset();
      requestAnimationFrame(tick);
      draw();
    }

    function pause() {
      playing = false;
      draw();
    }

    function say(text, kind) {
      clearTimeout(toastTimer);
      toast.innerHTML = text;
      toast.className = `wv-vd-toast is-on ${kind}`;
      toastTimer = setTimeout(() => toast.classList.remove('is-on'), 3200);
    }

    function renderCode() {
      const attrs = ['controls', 'autoplay', 'muted', 'loop', 'playsinline'].filter(on);
      const rows = ['&lt;video'];
      if (attrs.length) rows.push(`  <mark>${attrs.join(' ')}</mark>`);
      if (on('poster')) rows.push('  poster="sunrise.jpg"');
      rows.push(`  preload="${preload.value}"`, '  src="sunrise.mp4"', '  width="400"&gt;', '&lt;/video&gt;');
      code.innerHTML = rows.join('\n');

      const n = [];
      if (!on('controls') && !on('autoplay')) n.push(['bad', 'No <code>controls</code> and no <code>autoplay</code>: nobody can start this video.']);
      if (!on('controls') && on('autoplay')) n.push(['warn', 'Fine for a silent background video, but give users a way to pause anything that moves for more than 5 seconds.']);
      if (on('autoplay') && !on('muted')) n.push(['bad', 'Autoplay with sound is blocked by browsers. Add <code>muted</code>, or let the user press play.']);
      if (preload.value === 'none') n.push(['', `<code>preload="none"</code>: nothing is downloaded before play.${on('poster') ? '' : ' Without a <code>poster</code> the box stays empty.'}`]);
      if (preload.value === 'metadata') n.push(['', '<code>preload="metadata"</code>: only the length, size and first frame (about 50 KB).']);
      if (preload.value === 'auto') n.push(['warn', '<code>preload="auto"</code>: the browser may download the whole 4.8 MB file, even if nobody watches.']);
      n.push(['', on('playsinline') ? '<fa-icon name="phone"></fa-icon> On iPhone it plays inside the page.' : '<fa-icon name="phone"></fa-icon> On iPhone, playing may switch to fullscreen. Add <code>playsinline</code> to keep it in the page.']);
      if (on('loop')) n.push(['', '<code>loop</code>: starts again from the beginning at the end.']);
      notes.innerHTML = n.map(([k, h]) => `<li class="${k}">${h}</li>`).join('');
    }

    function reload() {
      playing = false;
      started = false;
      t = 0;
      toast.classList.remove('is-on');
      renderCode();
      draw();
      if (on('autoplay')) {
        if (on('muted')) {
          play();
          say('<fa-icon name="play"></fa-icon> Autoplay allowed: the video is muted', 'ok');
        } else say('<fa-icon name="stop"></fa-icon> Autoplay blocked: browsers don\'t start a video with sound by themselves', 'bad');
      }
    }

    const toggle = () => (playing ? pause() : play());
    playBtn.addEventListener('click', toggle);
    big.addEventListener('click', play);
    screen.addEventListener('click', (e) => {
      if (on('controls') && e.target.closest('.wv-vd-scene, .wv-vd-poster')) toggle();
    });
    muteBtn.addEventListener('click', () => {
      opt('muted').checked = !on('muted');
      renderCode();
      draw();
    });
    $$(root, '[data-opt]').forEach((el) => el.addEventListener('change', reload));
    $(root, '[data-act="reload"]').addEventListener('click', reload);
    reload();
  }

  /* ------------------------------------------------------------------ */
  /* 11. Captions from a WebVTT file                                      */
  /* ------------------------------------------------------------------ */

  const VTT_LEN = 14;
  const SPEECH = [[0.5, 3], [3.5, 6.5], [10, 12.5]];
  const MUSIC = [7, 9.5];
  const TRACKS = {
    en: {
      tag: '&lt;track kind="captions" src="lesson.en.vtt" srclang="en"&gt;',
      cues: [
        [0.5, 3, 'Hi! Welcome to the lesson.'],
        [3.5, 6.5, 'Today we add captions to a video.'],
        [7, 9.5, '[♪ upbeat music]'],
        [10, 12.5, 'Captions help everyone. Let\'s start!'],
      ],
      note: '<strong>Captions</strong> (<code>kind="captions"</code>) are for people who can\'t hear the video: they include sounds too, like <em>[♪ upbeat music]</em>.',
    },
    ka: {
      tag: '&lt;track kind="subtitles" src="lesson.ka.vtt" srclang="ka"&gt;',
      cues: [
        [0.5, 3, 'გამარჯობა! კეთილი იყოს თქვენი მობრძანება.'],
        [3.5, 6.5, 'დღეს ვიდეოს სუბტიტრებს დავამატებთ.'],
        [10, 12.5, 'სუბტიტრები ყველას ეხმარება. დავიწყოთ!'],
      ],
      note: '<strong>Subtitles</strong> (<code>kind="subtitles"</code>) translate the speech for people who hear the video but don\'t speak its language: no sound descriptions. Watch the music part.',
    },
    off: { note: 'No track selected: a deaf viewer gets nothing at all.' },
  };

  const vttTime = (s) => {
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${(s - m * 60).toFixed(3).padStart(6, '0')}`;
  };

  function initVtt(root) {
    addSpeed(root);
    const file = $(root, '.wv-vt-file');
    const label = $(root, '.wv-vt-label');
    const cc = $(root, '.wv-vt-cc');
    const range = $(root, '.wv-vt-controls input[type="range"]');
    const time = $(root, '.wv-vt-time');
    const playBtn = $(root, '[data-act="play"]');
    const mouth = $(root, '.wv-vt-mouth');
    const caption = $(root, '.wv-caption');
    let track = 'en';
    let t = 0;
    let playing = false;
    const frameStep = frameClock();

    function renderFile() {
      const tr = TRACKS[track];
      caption.innerHTML = tr.note;
      if (!tr.cues) {
        label.innerHTML = 'no &lt;track&gt;';
        file.innerHTML = '<span class="c">(no captions file)</span>';
        return;
      }
      label.innerHTML = tr.tag;
      file.innerHTML =
        'WEBVTT\n\n' +
        tr.cues
          .map(([a, b, text], i) => `<span class="cue" data-i="${i}" role="button" tabindex="0"><span class="tm">${vttTime(a)} --&gt; ${vttTime(b)}</span>\n${esc(text)}</span>`)
          .join('\n\n');
    }

    function draw() {
      range.value = String(t);
      time.textContent = `${clock(t)} / ${clock(VTT_LEN)}`;
      playBtn.innerHTML = playing ? '<fa-icon name="pause"></fa-icon> Pause' : t >= VTT_LEN ? '<fa-icon name="reset"></fa-icon> Replay' : '<fa-icon name="play"></fa-icon> Play';
      const talking = SPEECH.some(([a, b]) => t >= a && t < b);
      mouth.setAttribute('ry', talking ? String(2 + Math.abs(Math.sin(t * 14)) * 5) : '1.5');
      root.classList.toggle('is-music', t >= MUSIC[0] && t < MUSIC[1]);
      const cues = TRACKS[track].cues || [];
      const i = cues.findIndex(([a, b]) => t >= a && t < b);
      cc.textContent = i >= 0 ? cues[i][2] : '';
      cc.hidden = i < 0;
      $$(file, '.cue').forEach((c) => c.classList.toggle('is-on', Number(c.dataset.i) === i));
    }

    function tick(now) {
      if (!playing) return;
      t = Math.min(VTT_LEN, t + frameStep(now) * speedOf(root));
      if (t >= VTT_LEN) playing = false;
      draw();
      if (playing) requestAnimationFrame(tick);
    }

    playBtn.addEventListener('click', () => {
      if (playing) playing = false;
      else {
        if (t >= VTT_LEN) t = 0;
        playing = true;
        frameStep.reset();
        requestAnimationFrame(tick);
      }
      draw();
    });
    range.addEventListener('input', () => {
      t = Number(range.value);
      draw();
    });
    const seek = (e) => {
      const c = e.target.closest('.cue');
      if (!c) return;
      t = TRACKS[track].cues[c.dataset.i][0] + 0.05;
      draw();
    };
    file.addEventListener('click', seek);
    file.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), seek(e)));
    choice(root, 'track', (k) => {
      track = k;
      renderFile();
      draw();
    });
    renderFile();
    draw();
  }

  /* ------------------------------------------------------------------ */
  /* 12. iframe: title, sandbox and sites that refuse                     */
  /* ------------------------------------------------------------------ */

  const MAP = svgURI('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#f2efe9"/><path d="M-10 40 C60 70 90 30 150 80 S250 150 330 120" fill="none" stroke="#93c5fd" stroke-width="14"/><g stroke="#fff" stroke-width="6"><path d="M0 130 L320 60"/><path d="M90 0 L140 180"/><path d="M220 0 L190 180"/><path d="M0 20 L320 170"/></g><g fill="#d1fae5"><rect x="240" y="20" width="50" height="30" rx="4"/><rect x="20" y="140" width="40" height="28" rx="4"/></g><path d="M160 58c-9 0-15 7-15 15 0 11 15 25 15 25s15-14 15-25c0-8-6-15-15-15z" fill="#e11d48"/><circle cx="160" cy="73" r="5" fill="#fff"/><g font-family="system-ui,sans-serif" font-size="10" fill="#475569"><text x="176" y="62">Tbilisi</text><text x="20" y="62">Mtkvari</text></g></svg>');

  const EMBEDS = {
    map: {
      src: 'https://www.openstreetmap.org/export/embed.html?…',
      host: 'openstreetmap.org',
      title: 'Map of central Tbilisi',
      body: `<img src="${MAP}" alt="">`,
      log: ['<fa-icon name="play"></fa-icon> Runs its own JavaScript, in its own box: it can\'t read or change your page'],
    },
    video: {
      src: 'https://www.youtube-nocookie.com/embed/VIDEO_ID',
      host: 'youtube-nocookie.com',
      title: 'How to build a landing page (video)',
      body: `<div class="wv-if-video"><img src="${scene(2)}" alt=""><span><fa-icon name="play"></fa-icon></span></div>`,
      log: ['<fa-icon name="play"></fa-icon> The player runs inside the frame', '<fa-icon name="shield"></fa-icon> nocookie: no tracking cookies until the video is played'],
    },
    bank: {
      src: 'https://my-bank.ge/',
      host: 'my-bank.ge',
      title: 'My bank',
      refused: true,
      body: '<div class="wv-if-refused"><span>☹</span><strong>my-bank.ge refused to connect.</strong></div>',
      log: [
        '<fa-icon name="stop"></fa-icon> The server answered with <code>X-Frame-Options: DENY</code> (or CSP <code>frame-ancestors</code>)',
        '<fa-icon name="shield"></fa-icon> Banks forbid embedding to stop "clickjacking": their real page hidden under your fake button',
        'Not a bug in your code: nothing you write can change it',
      ],
    },
    ad: {
      src: 'https://free-widgets.example/weather',
      host: 'free-widgets.example',
      title: 'Weather in Tbilisi',
      body: '<div class="wv-if-weather"><span class="ic"><fa-icon name="sun"></fa-icon></span><strong>24°</strong><span>Tbilisi</span></div>',
      untrusted: true,
    },
  };

  function initIframe(root) {
    const frame = $(root, '.wv-if-frame');
    const inner = $(root, '.wv-if-inner');
    const fhost = $(root, '.wv-if-host-url');
    const code = $(root, '.wv-if-code');
    const sr = $(root, '.wv-sr');
    const log = $(root, '.wv-if-log');
    const alertBox = $(root, '.wv-if-alert');
    const hasTitle = $(root, '[data-opt="title"]');
    const sandbox = $(root, '[data-opt="sandbox"]');
    let key = 'map';
    let timer;

    function render() {
      const e = EMBEDS[key];
      clearTimeout(timer);
      alertBox.hidden = true;
      fhost.textContent = e.host;
      const blocked = sandbox.checked && !e.refused;
      frame.classList.toggle('is-refused', !!e.refused);
      frame.classList.toggle('is-sandboxed', blocked);
      inner.innerHTML = e.body + (blocked && !e.untrusted ? '<div class="wv-if-blocked"><fa-icon name="warn"></fa-icon> This embed needs JavaScript, and <code>sandbox</code> blocked it.</div>' : '');
      pop(inner);

      const rows = ['&lt;iframe', `  src="${e.src}"`];
      if (hasTitle.checked) rows.push(`  <mark>title="${e.title}"</mark>`);
      if (sandbox.checked) rows.push('  <mark>sandbox</mark>');
      rows.push('  loading="lazy"', '  width="480" height="300"&gt;', '&lt;/iframe&gt;');
      code.innerHTML = rows.join('\n');

      sr.innerHTML = hasTitle.checked ? `<fa-icon name="speaker"></fa-icon> "frame, ${e.title}"` : '<fa-icon name="speaker"></fa-icon> "frame" <span class="q">…a frame of what? The user has to go inside to find out.</span>';

      let items = e.log;
      if (e.untrusted) {
        items = blocked
          ? ['<fa-icon name="hand"></fa-icon> JavaScript blocked', '<fa-icon name="hand"></fa-icon> No <code>alert()</code> pop-ups', '<fa-icon name="hand"></fa-icon> No forms, no new windows', '<fa-icon name="hand"></fa-icon> Can\'t send your page to another address']
          : ['<fa-icon name="play"></fa-icon> Runs any JavaScript it wants', '<fa-icon name="chat"></fa-icon> Can show <code>alert()</code> pop-ups over your page', '<fa-icon name="note"></fa-icon> Can submit forms and open new windows', '↪ After a click, can send your whole page to another address'];
        if (!blocked) {
          timer = setTimeout(() => {
            alertBox.hidden = false;
            pop(alertBox);
          }, reduced() ? 50 : 900);
        }
      } else if (blocked) items = ['<fa-icon name="hand"></fa-icon> <code>sandbox</code> blocks scripts, so this embed breaks. Allow only what it needs: <code>sandbox="allow-scripts allow-same-origin"</code>'];
      log.innerHTML = items.map((x) => `<li>${x}</li>`).join('');
    }

    $(root, '.wv-if-alert button').addEventListener('click', () => (alertBox.hidden = true));
    choice(root, 'embed', (k) => {
      key = k;
      render();
    });
    [hasTitle, sandbox].forEach((c) => c.addEventListener('change', render));
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 13. A responsive 16:9 embed                                          */
  /* ------------------------------------------------------------------ */

  function initRatio(root) {
    const box = $(root, '.wv-ra-box');
    const frame = $(root, '.wv-ra-frame');
    const width = $(root, '[data-act="width"]');
    const out = $(root, '[data-out="width"]');
    const ratio = $(root, '[data-opt="ratio"]');
    const code = $(root, '.wv-ra-code');
    const caption = $(root, '.wv-caption');
    $(root, '.wv-ra-frame img').src = scene(1);

    function render() {
      box.style.width = `${width.value}%`;
      out.textContent = `${width.value}%`;
      frame.classList.toggle('is-ratio', ratio.checked);
      code.innerHTML = ratio.checked
        ? 'iframe {\n  width: 100%;\n  <mark>aspect-ratio: 16 / 9;</mark>\n  height: auto;\n}'
        : 'iframe {\n  width: 100%;\n  <mark>height: 200px;</mark>\n}';
      const w = frame.clientWidth;
      const h = frame.clientHeight;
      const video = w / h;
      if (ratio.checked) caption.innerHTML = `The frame is ${Math.round(w)} × ${Math.round(h)} px: always 16:9, so the video fills it at every width.`;
      else if (Math.abs(video - 16 / 9) < 0.08) caption.innerHTML = `At this one width the fixed height happens to fit. Drag the slider.`;
      else caption.innerHTML = `The frame is ${Math.round(w)} × ${Math.round(h)} px, but the video is 16:9: the player adds <strong>black bars</strong> ${video > 16 / 9 ? 'left and right' : 'above and below'}.`;
    }

    width.addEventListener('input', render);
    ratio.addEventListener('change', render);
    window.addEventListener('resize', render);
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 14. Inside an SVG icon                                               */
  /* ------------------------------------------------------------------ */

  function initSvg(root) {
    addSpeed(root);
    const big = $(root, '.wv-sv-big');
    const path = $(big, '.heart');
    const grid = $(big, '.grid');
    const coords = $(root, '.wv-sv-xy');
    const btn = $(root, '.wv-sv-btn');
    const icon = $(btn, 'svg');
    const text = $(btn, '.label');
    const sizeIn = $(root, '[data-act="size"]');
    const sizeOut = $(root, '[data-out="size"]');
    const only = $(root, '[data-opt="only"]');
    const label = $(root, '[data-opt="label"]');
    const code = $(root, '.wv-sv-code');
    const sr = $(root, '.wv-sr');
    let color = '#e11d48';

    // the grid: one line per unit of the viewBox, labels every 4
    let g = '';
    for (let i = 0; i <= 24; i++) {
      const cls = i % 4 ? '' : ' class="major"';
      g += `<line x1="${i}" y1="0" x2="${i}" y2="24"${cls}/><line x1="0" y1="${i}" x2="24" y2="${i}"${cls}/>`;
      if (i % 4 === 0) g += `<text x="${i}" y="-0.6">${i}</text><text x="-0.7" y="${i + 0.3}" text-anchor="end">${i}</text>`;
    }
    grid.innerHTML = g;

    function render() {
      const s = sizeIn.value;
      icon.setAttribute('width', s);
      icon.setAttribute('height', s);
      sizeOut.textContent = `${s}px`;
      btn.style.color = color;
      text.hidden = only.checked;
      label.disabled = !only.checked;
      const aria = only.checked && label.checked;
      if (aria) btn.setAttribute('aria-label', 'Like');
      else btn.removeAttribute('aria-label');
      code.innerHTML =
        `&lt;button${aria ? ' <mark>aria-label="Like"</mark>' : ''}&gt;\n` +
        `  &lt;svg width="${s}" height="${s}" viewBox="0 0 24 24"\n       <mark>fill="currentColor"</mark> aria-hidden="true"&gt;\n    &lt;path d="M12 21s-7-4.5…z"/&gt;\n  &lt;/svg&gt;\n` +
        (only.checked ? '' : '  Like\n') +
        `&lt;/button&gt;\n\n<span class="c">/* CSS */</span>\nbutton { <mark>color: ${color}</mark>; }`;
      if (!only.checked) sr.innerHTML = '<fa-icon name="speaker"></fa-icon> "Like, button" <span class="ok">✓ the icon is hidden, the text names the button</span>';
      else if (aria) sr.innerHTML = '<fa-icon name="speaker"></fa-icon> "Like, button" <span class="ok">✓ aria-label gives the icon-only button a name</span>';
      else sr.innerHTML = '<fa-icon name="speaker"></fa-icon> "button" <span class="bad">✕ a button without a name: what does it do?</span>';
    }

    $$(root, '[data-color]').forEach((b) =>
      b.addEventListener('click', () => {
        color = b.dataset.color;
        $$(root, '[data-color]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        render();
        pop(btn);
      })
    );
    [sizeIn, only, label].forEach((el) => el.addEventListener('input', render));

    $(root, '[data-opt="grid"]').addEventListener('change', (e) => big.classList.toggle('no-grid', !e.target.checked));

    $(root, '[data-act="draw"]').addEventListener('click', () => {
      if (reduced()) {
        pop(big);
        return;
      }
      const len = path.getTotalLength();
      path.getAnimations().forEach((a) => a.cancel());
      path.animate(
        [
          { strokeDasharray: len, strokeDashoffset: len, fillOpacity: 0 },
          { strokeDasharray: len, strokeDashoffset: 0, fillOpacity: 0, offset: 0.8 },
          { strokeDasharray: len, strokeDashoffset: 0, fillOpacity: 1 },
        ],
        { duration: 2400 / speedOf(root), easing: 'ease-in-out' }
      );
    });

    big.addEventListener('mousemove', (e) => {
      const pt = big.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const p = pt.matrixTransform(big.getScreenCTM().inverse());
      const inside = p.x >= 0 && p.x <= 24 && p.y >= 0 && p.y <= 24;
      coords.textContent = inside ? `x: ${p.x.toFixed(1)}  y: ${p.y.toFixed(1)}` : 'Hover the grid';
    });
    big.addEventListener('mouseleave', () => (coords.textContent = 'Hover the grid'));

    render();
  }

  Visuals.register({
    hrefs: initHrefs,
    fragment: initFragment,
    tabnab: initTabnab,
    linklist: initLinklist,
    focus: initFocus,
    cls: initCls,
    lazy: initLazy,
    alt: initAlt,
    formats: initFormats,
    video: initVideo,
    vtt: initVtt,
    iframe: initIframe,
    ratio: initRatio,
    svg: initSvg,
  });
})();
