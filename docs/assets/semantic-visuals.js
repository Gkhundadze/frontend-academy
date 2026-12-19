/**
 * Semantic HTML: interactive illustrations.
 *
 * Widgets (data-wv="…"), wired up by Visuals.register() at the end:
 *   sxray      – div soup vs semantic tags: the same look, an X-ray, and what readers get from it
 *   stag       – tag the parts of a page (header, nav, main, article, section, aside, …)
 *   sarticle   – article or section? Take a block out of its page and see if it still makes sense
 *   slandmarks – jumping between landmarks like a screen reader user; aria-label on two navs
 *   sskip      – how many key presses to reach the main content, with and without a skip link
 */
(() => {
  'use strict';

  const { reduced, wait, speedOf, addSpeed, $, $$, esc } = window.Visuals;

  /** Buttons with data-<key>: pressing one marks it and calls fn(value). */
  function choice(root, key, fn) {
    const btns = $$(root, `[data-${key}]`);
    btns.forEach((b) =>
      b.addEventListener('click', () => {
        press(btns, b);
        fn(b.dataset[key]);
      })
    );
    return (value) => press(btns, btns.find((b) => b.dataset[key] === value));
  }
  const press = (btns, on) => btns.forEach((x) => x.setAttribute('aria-pressed', String(x === on)));

  /** Restart a one-shot CSS animation class. */
  function flash(el, cls = 'is-new') {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  /** Types text into el at the widget's speed, like a screen reader speaking. */
  function typer(root, el) {
    let token = 0;
    return async (text) => {
      const my = ++token;
      root.classList.add('is-speaking');
      if (reduced()) el.textContent = text;
      else {
        for (let i = 1; i <= text.length; i++) {
          if (my !== token) return false;
          el.textContent = text.slice(0, i);
          await wait(root, 22);
        }
      }
      if (my === token) root.classList.remove('is-speaking');
      return my === token;
    };
  }

  /* ------------------------------------------------------------------ */
  /* 1. Div soup vs semantic                                              */
  /* ------------------------------------------------------------------ */

  const SX_ORDER = ['header', 'nav', 'main', 'article', 'footer'];
  const SX_TEXT = {
    header: '<code>&lt;div id="header"&gt;</code> → <code>&lt;header&gt;</code>: the top of the page. Screen readers now list it as the <strong>banner</strong> landmark.',
    nav: '<code>&lt;nav&gt;</code>: a group of links to other pages. Users can jump straight to it, and the extra <code>&lt;div&gt;</code> around each link is gone too.',
    main: '<code>&lt;main&gt;</code>: the content that is unique to this page. “Skip to content” links and reader modes look for it.',
    article: '<code>&lt;article&gt;</code>, <code>&lt;h1&gt;</code>, <code>&lt;p&gt;</code>: a post that stands on its own, with a real heading. Screen readers can list the headings; search engines know the title.',
    footer: '<code>&lt;footer&gt;</code>: the end of the page, announced as <strong>contentinfo</strong>. Done: the page looks exactly the same, but now it <em>means</em> something.',
  };
  const SX_LM = { header: 'banner', nav: 'navigation', main: 'main', footer: 'contentinfo' };

  function initSxray(root) {
    addSpeed(root);
    const view = $(root, '.wv-sx-page');
    const code = $(root, '.wv-sx-code');
    const lm = $(root, '.wv-sx-lm');
    const seo = $(root, '.wv-sx-seo');
    const btnMorph = $(root, '[data-act="morph"]');
    const cap = $(root, '.wv-caption');
    const sem = Object.fromEntries(SX_ORDER.map((k) => [k, false]));
    let token = 0;

    function render(hot) {
      const box = (k, tag, divLabel, inner) => {
        const real = sem[k] ? tag : 'div';
        const label = sem[k] ? `<${tag}>` : divLabel;
        return `<${real} class="wv-sx-${k}${hot === k ? ' is-hot' : ''}" data-tag="${esc(label)}">${inner}</${real}>`;
      };
      const links = ['Home', 'About', 'Blog']
        .map((t) => (sem.nav ? `<a href="#" tabindex="-1">${t}</a>` : `<div class="wv-sx-li" data-tag="<div>"><a href="#" tabindex="-1">${t}</a></div>`))
        .join('');
      const art = sem.article
        ? '<h1 class="wv-sx-title" data-tag="<h1>">Article Title</h1><p class="wv-sx-text" data-tag="<p>">Article content: learning web development is an exciting journey…</p>'
        : `<div class="wv-sx-title" data-tag="${esc('<div class="title">')}">Article Title</div><div class="wv-sx-text" data-tag="${esc('<div class="content">')}">Article content: learning web development is an exciting journey…</div>`;
      view.innerHTML =
        box('header', 'header', '<div id="header">', box('nav', 'nav', '<div id="nav">', links)) +
        box('main', 'main', '<div id="main">', box('article', 'article', '<div class="post">', art)) +
        box('footer', 'footer', '<div id="footer">', sem.footer ? '<p>© 2026 My Website</p>' : '<div>© 2026 My Website</div>');

      const L = [];
      const line = (k, ind, txt) => L.push(`<span class="wv-sx-l${hot === k ? ' is-hot' : ''}">${'  '.repeat(ind)}${esc(txt)}</span>`);
      line('header', 0, sem.header ? '<header>' : '<div id="header">');
      line('nav', 1, sem.nav ? '<nav>' : '<div id="nav">');
      ['Home', 'About', 'Blog'].forEach((t) => line('nav', 2, sem.nav ? `<a href="/">${t}</a>` : `<div><a href="/">${t}</a></div>`));
      line('nav', 1, sem.nav ? '</nav>' : '</div>');
      line('header', 0, sem.header ? '</header>' : '</div>');
      line('main', 0, sem.main ? '<main>' : '<div id="main">');
      line('article', 1, sem.article ? '<article>' : '<div class="post">');
      line('article', 2, sem.article ? '<h1>Article Title</h1>' : '<div class="title">Article Title</div>');
      line('article', 2, sem.article ? '<p>Article content…</p>' : '<div class="content">Article content…</div>');
      line('article', 1, sem.article ? '</article>' : '</div>');
      line('main', 0, sem.main ? '</main>' : '</div>');
      line('footer', 0, sem.footer ? '<footer>' : '<div id="footer">');
      line('footer', 1, sem.footer ? '<p>© 2026 My Website</p>' : '<div>© 2026 My Website</div>');
      line('footer', 0, sem.footer ? '</footer>' : '</div>');
      code.innerHTML = L.join('\n');

      const marks = SX_ORDER.filter((k) => sem[k] && SX_LM[k]);
      lm.innerHTML =
        (marks.length
          ? marks.map((k) => `<li${hot === k ? ' class="is-new"' : ''}>${SX_LM[k]}</li>`).join('')
          : '<li class="none">No landmarks: one long stream of text</li>') +
        `<li class="wv-sx-h${hot === 'article' ? ' is-new' : ''}">Headings: ${sem.article ? '1 (“Article Title”)' : '0'}</li>`;
      seo.innerHTML = [
        sem.main ? '✓ Main content: inside <code>&lt;main&gt;</code>' : '✗ Main content: has to guess',
        sem.article ? '✓ Title: “Article Title” (<code>&lt;h1&gt;</code>)' : '✗ Title: just bold text?',
        sem.nav ? '✓ Menu links: inside <code>&lt;nav&gt;</code>' : '✗ Menu links: look like any other links',
      ]
        .map((t) => `<li class="${t[0] === '✓' ? 'ok' : 'bad'}">${t}</li>`)
        .join('');
    }

    const setMode = choice(root, 'code', (m) => {
      token++;
      btnMorph.disabled = false;
      SX_ORDER.forEach((k) => (sem[k] = m === 'sem'));
      render();
      cap.innerHTML =
        m === 'sem'
          ? 'Semantic tags: the same page, but browsers, screen readers and search engines now know what every part is.'
          : 'Only <code>&lt;div&gt;</code>s. The page looks fine, but nothing tells a program which part is the menu or the article. Turn on <fa-icon name="search"></fa-icon> X-ray, then press <fa-icon name="sparkle"></fa-icon>.';
    });

    btnMorph.addEventListener('click', async () => {
      const my = ++token;
      SX_ORDER.forEach((k) => (sem[k] = false));
      setMode('div');
      render();
      btnMorph.disabled = true;
      root.classList.add('is-xray');
      $(root, '[data-opt="xray"]').checked = true;
      await wait(root, 500);
      for (const k of SX_ORDER) {
        if (my !== token) return;
        sem[k] = true;
        render(k);
        cap.innerHTML = SX_TEXT[k];
        await wait(root, 2200);
      }
      if (my !== token) return;
      render();
      setMode('sem');
      btnMorph.disabled = false;
    });

    $(root, '[data-opt="xray"]').addEventListener('change', (e) => root.classList.toggle('is-xray', e.target.checked));
    render();
    cap.innerHTML =
      'Only <code>&lt;div&gt;</code>s. The page looks fine, but nothing tells a program which part is the menu or the article. Turn on <fa-icon name="search"></fa-icon> X-ray, then press <fa-icon name="sparkle"></fa-icon>.';
  }

  /* ------------------------------------------------------------------ */
  /* 2. Tag the page                                                      */
  /* ------------------------------------------------------------------ */

  const ST_HINT = {
    header: 'It is the introduction at the top of the page: the logo, the menu, the search.',
    nav: 'It is a group of links that take you to other pages.',
    search: 'It holds a search form, and there is an element just for that.',
    main: 'It is the content unique to this page. There is only one per page.',
    article: 'It makes sense on its own: you could share this post somewhere else and it would still be complete.',
    section: 'It is a part of the post with its own heading, but it does not stand on its own.',
    aside: 'It is related, but not part of the main story: a sidebar.',
    footer: 'It is the closing part of the page: copyright, small links, contact.',
    address: 'It is contact information.',
  };

  function initStag(root) {
    const page = $(root, '.wv-st-page');
    const cap = $(root, '.wv-caption');
    const progress = $(root, '.wv-st-progress');
    const chips = $$(root, '[data-tag]');
    const ph = (n) => `<span class="wv-st-ph">${'<i></i>'.repeat(n)}</span>`;
    const r = (ans, name, inner, cls = '') =>
      `<div class="wv-st-r ${cls}" data-ans="${ans}" data-name="${name}" tabindex="0" role="button" aria-label="${name}"><span class="wv-st-tag">?</span>${inner}</div>`;

    page.innerHTML =
      r(
        'header',
        'Top bar',
        '<span class="wv-st-logo">◆ DevBlog</span>' + r('nav', 'Menu', '<span class="wv-st-links">Home · Posts · About</span>') + r('search', 'Search box', '<span class="wv-st-input">🔍 Search…</span>'),
        'wv-st-header'
      ) +
      r(
        'main',
        'Main area',
        r(
          'article',
          'Blog post',
          '<b class="wv-st-h">How to Learn Web Development</b>' + ph(2) + r('section', 'Step 1', '<b>Step 1: Learn HTML</b>' + ph(1)) + r('section', 'Step 2', '<b>Step 2: Learn CSS</b>' + ph(1)),
          'wv-st-article'
        ) + r('aside', 'Sidebar', '<b>Related posts</b>' + ph(3), 'wv-st-aside'),
        'wv-st-main'
      ) +
      r('footer', 'Bottom bar', '<span>© 2026 DevBlog</span>' + r('address', 'Contact', '<span><fa-icon name="mail"></fa-icon> hello@devblog.ge</span>'), 'wv-st-footer');

    const regions = $$(page, '.wv-st-r');
    let sel = null;

    function select(el) {
      sel = el;
      regions.forEach((x) => x.classList.toggle('is-sel', x === el));
      if (el && !el.dataset.done) cap.innerHTML = `Which tag fits the <strong>${el.dataset.name}</strong>? Pick one below.`;
    }
    function count() {
      const done = regions.filter((x) => x.dataset.done).length;
      progress.textContent = `${done} / ${regions.length}`;
      if (done === regions.length) cap.innerHTML = '<fa-icon name="sparkle"></fa-icon> Every part has its tag. Compare with the “Complete Page Structure Example” above.';
    }
    function mark(el) {
      el.dataset.done = '1';
      el.classList.add('is-ok');
      $(el, ':scope > .wv-st-tag').textContent = `<${el.dataset.ans}>`;
    }

    page.addEventListener('click', (e) => {
      const el = e.target.closest('.wv-st-r');
      if (el) select(el);
    });
    page.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('wv-st-r')) {
        e.preventDefault();
        select(e.target);
      }
    });

    chips.forEach((chip) =>
      chip.addEventListener('click', () => {
        if (!sel) {
          cap.innerHTML = 'First click a part of the page.';
          return;
        }
        const ans = sel.dataset.ans;
        const pick = chip.dataset.tag;
        if (sel.dataset.done) {
          cap.innerHTML = `This one is already done: <code>&lt;${ans}&gt;</code>. ${ST_HINT[ans]}`;
          return;
        }
        if (pick === ans) {
          mark(sel);
          flash(sel);
          cap.innerHTML = `✓ <code>&lt;${ans}&gt;</code>. ${ST_HINT[ans]}`;
          const next = regions.find((x) => !x.dataset.done);
          count();
          if (next) {
            sel = next;
            regions.forEach((x) => x.classList.toggle('is-sel', x === next));
          } else select(null);
        } else {
          flash(sel, 'is-wrong');
          cap.innerHTML =
            pick === 'div'
              ? `✗ A <code>&lt;div&gt;</code> works, but it says nothing. There is a meaningful element for the ${sel.dataset.name.toLowerCase()}: ${ST_HINT[ans]}`
              : `✗ Not <code>&lt;${pick}&gt;</code>. ${ST_HINT[ans]}`;
        }
      })
    );

    $(root, '[data-act="answers"]').addEventListener('click', () => {
      regions.forEach(mark);
      count();
      select(null);
    });
    $(root, '[data-act="reset"]').addEventListener('click', () => {
      regions.forEach((x) => {
        delete x.dataset.done;
        x.classList.remove('is-ok');
        $(x, ':scope > .wv-st-tag').textContent = '?';
      });
      count();
      select(regions[0]);
    });

    count();
    select(regions[0]);
  }

  /* ------------------------------------------------------------------ */
  /* 3. Article or section?                                               */
  /* ------------------------------------------------------------------ */

  const SA = [
    {
      kind: 'article',
      meta: 'Blog post',
      title: 'How to Learn Web Development',
      text: 'Learning web development is an exciting journey. Here is the path that worked for me…',
      alone: 'Makes sense on its own: it has a title, a beginning and an end.',
    },
    {
      kind: 'section',
      meta: 'Part of that blog post',
      title: 'Step 2: Learn CSS',
      text: 'Once you know HTML, move to CSS…',
      alone: '“Once you know HTML”: which HTML? Step 2 of what? It needs the post around it.',
    },
    {
      kind: 'article',
      meta: 'A comment under the post',
      title: 'Nino wrote:',
      text: 'Great guide! Step 2 helped me a lot.',
      alone: 'A comment is a complete little text with an author. It can be shown anywhere.',
    },
    {
      kind: 'section',
      meta: 'Chapter of a guide',
      title: 'Introduction',
      text: 'CSS stands for Cascading Style Sheets. In this guide we will…',
      alone: '“In this guide”: which guide? A chapter belongs to its article.',
    },
    {
      kind: 'article',
      meta: 'Product card',
      title: 'Wireless mouse · ₾45',
      text: 'Silent clicks, 18 months of battery. ★★★★☆',
      alone: 'A product card works in a search result, a newsletter or a shared link.',
    },
    {
      kind: 'section',
      meta: 'A tab on the product page',
      title: 'Reviews',
      text: '4.5 out of 5, based on 120 reviews.',
      alone: 'Reviews of <em>what</em>? Without the product page it means nothing.',
    },
  ];

  function initSarticle(root) {
    addSpeed(root);
    const list = $(root, '.wv-sa-list');
    const target = $(root, '.wv-sa-target');
    const empty = target.innerHTML;
    let token = 0;

    list.innerHTML = SA.map(
      (s, i) =>
        `<button type="button" class="wv-sa-card" data-i="${i}"><span class="wv-sa-meta">${s.meta}</span><b>${esc(s.title)}</b><span class="wv-sa-text">${esc(s.text)}</span><span class="wv-sa-badge">?</span></button>`
    ).join('');

    list.addEventListener('click', async (e) => {
      const card = e.target.closest('.wv-sa-card');
      if (!card) return;
      const my = ++token;
      const s = SA[card.dataset.i];
      $$(list, '.wv-sa-card').forEach((c) => c.classList.toggle('is-sel', c === card));

      // A copy of the card flies to the "on its own" box
      target.innerHTML = '<div class="wv-sa-wait">…</div>';
      if (!reduced()) {
        const ghost = card.cloneNode(true);
        ghost.classList.add('wv-sa-ghost');
        root.appendChild(ghost);
        const rb = root.getBoundingClientRect();
        const a = card.getBoundingClientRect();
        const b = target.getBoundingClientRect();
        ghost.style.width = `${a.width}px`;
        ghost.style.left = `${a.left - rb.left}px`;
        ghost.style.top = `${a.top - rb.top}px`;
        const dx = b.left + b.width / 2 - (a.left + a.width / 2);
        const dy = b.top + 24 - a.top;
        const anim = ghost.animate(
          [
            { transform: 'translate(0, 0) rotate(0)', opacity: 1 },
            { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 30}px) rotate(-4deg)`, opacity: 1, offset: 0.5 },
            { transform: `translate(${dx}px, ${dy}px) rotate(0)`, opacity: 0.2 },
          ],
          { duration: 800 / speedOf(root), easing: 'ease-in-out' }
        );
        try {
          await anim.finished;
        } catch (err) {
          /* replaced by a newer click */
        }
        ghost.remove();
      }
      if (my !== token) return;

      const ok = s.kind === 'article';
      target.innerHTML =
        `<div class="wv-sa-alone"><b>${esc(s.title)}</b><p>${esc(s.text)}</p></div>` +
        `<p class="wv-sa-verdict ${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✗'} ${s.alone}</p>` +
        `<p class="wv-sa-tag">→ <code>&lt;${s.kind}&gt;</code></p>`;
      flash(target);
      const badge = $(card, '.wv-sa-badge');
      badge.textContent = `<${s.kind}>`;
      badge.className = `wv-sa-badge is-${s.kind}`;
    });

    $(root, '[data-act="reset"]').addEventListener('click', () => {
      token++;
      target.innerHTML = empty;
      $$(list, '.wv-sa-card').forEach((c) => {
        c.classList.remove('is-sel');
        const badge = $(c, '.wv-sa-badge');
        badge.textContent = '?';
        badge.className = 'wv-sa-badge';
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 4. Landmarks                                                         */
  /* ------------------------------------------------------------------ */

  const LMK = [
    { k: 'header', tag: 'header', role: 'banner' },
    { k: 'navmain', tag: 'nav', role: 'navigation', label: 'Main' },
    { k: 'search', tag: 'search', role: 'search' },
    { k: 'navcrumb', tag: 'nav', role: 'navigation', label: 'Breadcrumb' },
    { k: 'main', tag: 'main', role: 'main' },
    { k: 'aside', tag: 'aside', role: 'complementary' },
    { k: 'footer', tag: 'footer', role: 'contentinfo' },
  ];

  function initSlandmarks(root) {
    addSpeed(root);
    const page = $(root, '.wv-sl-page');
    const menu = $(root, '.wv-sl-menu');
    const sayEl = $(root, '.wv-sl-say');
    const codeEl = $(root, '.wv-sl-code');
    const cap = $(root, '.wv-caption');
    const labelsOpt = $(root, '[data-opt="labels"]');
    const btnTour = $(root, '[data-act="tour"]');
    const say = typer(root, sayEl);
    let sem = true;
    let cur = -1;
    let tour = 0;

    page.innerHTML =
      '<div class="wv-sl-r" data-k="header"><span class="wv-sl-logo">◆ Shop</span>' +
      '<div class="wv-sl-r" data-k="navmain">Home · Phones · Laptops</div>' +
      '<div class="wv-sl-r" data-k="search"><fa-icon name="search"></fa-icon> Search…</div></div>' +
      '<div class="wv-sl-r" data-k="navcrumb">Home › Phones › Model A</div>' +
      '<div class="wv-sl-row"><div class="wv-sl-r" data-k="main"><b>Model A</b><span class="wv-sl-ph"><i></i><i></i><i></i></span></div>' +
      '<div class="wv-sl-r" data-k="aside"><b>You may also like</b><span class="wv-sl-ph"><i></i><i></i></span></div></div>' +
      '<div class="wv-sl-r" data-k="footer">© 2026 Shop · Privacy · Terms</div>';

    const name = (m) => (labelsOpt.checked && m.label ? `${m.label} ${m.role}` : m.role);
    const tagOf = (m) => (sem ? `<${m.tag}${labelsOpt.checked && m.label ? ` aria-label="${m.label}"` : ''}>` : `<div class="${m.k}">`);

    function show(i) {
      cur = i;
      $$(page, '.wv-sl-r').forEach((el) => el.classList.toggle('is-cur', i >= 0 && el.dataset.k === LMK[i].k));
      $$(menu, 'button').forEach((b, j) => b.classList.toggle('is-cur', j === i));
      codeEl.textContent = i >= 0 ? tagOf(LMK[i]) : '';
    }

    function render() {
      tour++;
      btnTour.dataset.on = '';
      btnTour.innerHTML = '<fa-icon name="play"></fa-icon> Tour';
      $$(page, '.wv-sl-r').forEach((el) => {
        const m = LMK.find((x) => x.k === el.dataset.k);
        el.dataset.tag = tagOf(m);
      });
      root.classList.toggle('is-divs', !sem);
      labelsOpt.disabled = !sem;
      if (!sem) {
        menu.innerHTML = '<li class="none">No landmarks found</li>';
        cap.innerHTML =
          'With only <code>&lt;div&gt;</code>s there is nothing to jump to: a screen reader user has to listen to the page from the top, every time.';
      } else {
        menu.innerHTML = LMK.map((m, i) => `<li><button type="button" class="wv-sl-item" data-i="${i}">${name(m)}</button></li>`).join('');
        cap.innerHTML = labelsOpt.checked
          ? 'Each landmark has a clear name. Two <code>&lt;nav&gt;</code>s are told apart by their <code>aria-label</code>: “Main” and “Breadcrumb”.'
          : 'Two landmarks are both called just “navigation”. Which one is the menu? Add <code>aria-label</code> to tell them apart.';
      }
      show(-1);
    }

    async function go(i) {
      if (!sem) {
        show(-1);
        return say('No landmarks on this page');
      }
      show(i);
      return say(`${name(LMK[i])} landmark`);
    }

    $(root, '[data-act="next"]').addEventListener('click', () => {
      tour++;
      btnTour.dataset.on = '';
      btnTour.innerHTML = '<fa-icon name="play"></fa-icon> Tour';
      go(sem ? (cur + 1) % LMK.length : -1);
    });
    menu.addEventListener('click', (e) => {
      const b = e.target.closest('[data-i]');
      if (!b) return;
      tour++;
      btnTour.dataset.on = '';
      btnTour.innerHTML = '<fa-icon name="play"></fa-icon> Tour';
      go(Number(b.dataset.i));
    });
    btnTour.addEventListener('click', async () => {
      const my = ++tour;
      if (btnTour.dataset.on === '1') {
        btnTour.dataset.on = '';
        btnTour.innerHTML = '<fa-icon name="play"></fa-icon> Tour';
        return;
      }
      btnTour.dataset.on = '1';
      btnTour.innerHTML = '<fa-icon name="pause"></fa-icon> Stop';
      if (!sem) {
        await go(-1);
      } else {
        for (let i = 0; i < LMK.length; i++) {
          if (my !== tour) return;
          if (!(await go(i)) || my !== tour) return;
          await wait(root, 700);
        }
      }
      if (my === tour) {
        btnTour.dataset.on = '';
        btnTour.innerHTML = '<fa-icon name="play"></fa-icon> Tour';
      }
    });

    choice(root, 'code', (m) => {
      sem = m === 'sem';
      render();
      sayEl.textContent = sem ? 'Press “Next landmark” (the D key in NVDA)' : 'No landmarks on this page';
    });
    labelsOpt.addEventListener('change', render);
    render();
    sayEl.textContent = 'Press “Next landmark” (the D key in NVDA)';
  }

  /* ------------------------------------------------------------------ */
  /* 5. Skip link                                                         */
  /* ------------------------------------------------------------------ */

  const SK_LINKS = ['Home', 'Phones', 'Laptops', 'Tablets', 'Deals', 'Blog', 'Help', 'Contact', 'Login'];

  function initSskip(root) {
    addSpeed(root);
    const page = $(root, '.wv-sk-page');
    const opt = $(root, '[data-opt="skip"]');
    const keysEl = $(root, '.wv-sk-keys');
    const countEl = $(root, '.wv-sk-count');
    const score = $(root, '.wv-sk-score');
    const cap = $(root, '.wv-caption');
    const btnAuto = $(root, '[data-act="auto"]');
    const results = {};
    let stops = [];
    let at = -1; // index in stops; 'main' after the skip link jumped
    let tabs = 0;
    let enters = 0;
    let token = 0;

    page.innerHTML =
      '<a class="wv-sk-stop wv-sk-skip" data-s="skip">Skip to main content</a>' +
      '<div class="wv-sk-header"><a class="wv-sk-stop wv-sk-logo" data-s="logo">◆ Shop</a><nav class="wv-sk-nav">' +
      SK_LINKS.map((t, i) => `<a class="wv-sk-stop" data-s="l${i}">${t}</a>`).join('') +
      '</nav></div><div class="wv-sk-main" data-s="main"><b>Model A</b><span class="wv-sk-ph"><i></i><i></i></span>' +
      '<a class="wv-sk-stop wv-sk-buy" data-s="buy"><fa-icon name="cart"></fa-icon> Add to cart</a></div>';

    function reset() {
      token++;
      stops = [...(opt.checked ? ['skip'] : []), 'logo', ...SK_LINKS.map((_, i) => `l${i}`), 'buy'];
      at = -1;
      tabs = 0;
      enters = 0;
      root.classList.toggle('has-skip', opt.checked);
      keysEl.innerHTML = '';
      btnAuto.disabled = false;
      draw();
      cap.innerHTML = opt.checked
        ? 'The skip link is the <strong>first</strong> thing on the page. It stays hidden until it gets keyboard focus.'
        : 'Goal: reach the <fa-icon name="cart"></fa-icon> button with the keyboard only. Press <strong>Tab</strong> yourself, or let it run.';
    }

    function draw() {
      const id = at === 'main' ? 'main' : stops[at];
      $$(page, '[data-s]').forEach((el) => el.classList.toggle('is-focus', el.dataset.s === id));
      countEl.textContent = `Tab × ${tabs}${enters ? ` · Enter × ${enters}` : ''}`;
    }

    function key(name) {
      const k = document.createElement('kbd');
      k.textContent = name;
      keysEl.appendChild(k);
      keysEl.scrollLeft = keysEl.scrollWidth;
    }

    function done() {
      const id = at === 'main' ? 'main' : stops[at];
      if (id !== 'buy') return false;
      const total = tabs + enters;
      results[opt.checked ? 'with' : 'without'] = total;
      score.innerHTML =
        `<li>Without a skip link: <strong>${results.without ?? '?'}</strong> key presses</li>` +
        `<li>With a skip link: <strong>${results.with ?? '?'}</strong> key presses</li>`;
      cap.innerHTML = `<fa-icon name="target"></fa-icon> Reached the button with <strong>${total}</strong> key presses.${
        opt.checked ? '' : ' Now turn on the skip link and try again.'
      } On a real site the menu often has 30+ links, and you go through them on <em>every</em> page.`;
      btnAuto.disabled = true;
      return true;
    }

    function tab() {
      if (at !== 'main' && at >= stops.length - 1) return;
      tabs++;
      key('Tab');
      at = at === 'main' ? stops.indexOf('buy') : at + 1;
      draw();
      if (!done() && stops[at] === 'skip') cap.innerHTML = 'The first Tab shows the skip link. Now press <strong>Enter</strong>.';
    }

    function enter() {
      enters++;
      key('Enter');
      if (stops[at] === 'skip') {
        at = 'main';
        cap.innerHTML = 'Enter on the skip link: focus jumps over the whole menu to <code>&lt;main&gt;</code>. One more Tab reaches the button.';
      } else if (at !== -1 && at !== 'main') {
        cap.innerHTML = 'Enter would open this link. Keep pressing Tab to reach the button.';
      }
      draw();
    }

    $(root, '[data-act="tab"]').addEventListener('click', () => {
      token++;
      tab();
    });
    $(root, '[data-act="enter"]').addEventListener('click', () => {
      token++;
      enter();
    });
    $(root, '[data-act="reset"]').addEventListener('click', reset);
    opt.addEventListener('change', reset);

    btnAuto.addEventListener('click', async () => {
      reset();
      const my = token;
      btnAuto.disabled = true;
      while (my === token) {
        if (stops[at] === 'skip') enter();
        else tab();
        if ((at === 'main' ? 'main' : stops[at]) === 'buy') break;
        await wait(root, 420);
      }
    });

    reset();
  }

  window.Visuals.register({
    sxray: initSxray,
    stag: initStag,
    sarticle: initSarticle,
    slandmarks: initSlandmarks,
    sskip: initSskip,
  });
})();
