/**
 * CSS Basics: interactive animations & illustrations.
 *
 * Widgets (data-wv="…"), wired up by Visuals.register() at the end:
 *   linkcss     – External vs Internal vs Inline CSS across 3 pages
 *   ruleAnatomy – interactive CSS rule anatomy with live clickable value cycling
 *   selectors   – live DOM tree + mini page Selector Lab with animated scan
 *   backgrounds – cover / contain / repeat / container resizer & gradient angle dial
 *   display     – block / inline / inline-block / none (+ visibility) with live sliders
 *   cascade     – animated 3-gate Cascade Arena (Importance → Specificity → Order)
 *   specificity – live Specificity Calculator & Duel (IDs, Classes, Elements)
 *   inheritance – animated Inheritance Cascade SVG tree + <button> inherit toggle
 *
 * Shared helpers come from visuals.js (window.Visuals).
 */
(() => {
  'use strict';

  const {
    STOP, reduced, wait, speedOf, addSpeed, $, $$, esc, pop,
    stageTools, initAnatomy, moveAlong,
  } = window.Visuals;

  async function guarded(fn) {
    try {
      await fn();
    } catch (e) {
      if (e !== STOP) throw e;
    }
  }

  /* ======================================================================== */
  /* 1. External vs Internal vs Inline CSS across 3 Pages                      */
  /* ======================================================================== */

  const BRAND_COLORS = {
    indigo:  { hex: '#4f46e5', name: 'indigo' },
    emerald: { hex: '#059669', name: 'emerald' },
    rose:    { hex: '#e11d48', name: 'rose' },
    amber:   { hex: '#d97706', name: 'amber' },
  };

  function initLinkCss(root) {
    const stage = $(root, '.wv-lc-stage');
    const tools = stageTools(stage);
    const modeBtns = $$(root, '[data-lc-mode]');
    const swatches = $$(root, '[data-color]');
    const btnApply = $(root, '[data-act="play"]');
    const btnReset = $(root, '[data-act="reset"]');
    const sheetEl = $(root, '.wv-lc-sheet');
    const sheetCode = $(root, '[data-lc-sheet-code]');
    const pages = $$(root, '.wv-lc-page');
    const statsEl = $(root, '.wv-lc-stats');
    const caption = $(root, '.wv-caption');

    let mode = 'external';
    let currentColor = 'indigo';
    let targetColor = 'rose';
    let token = 0;

    function applyColorToPage(pageEl, hex) {
      pageEl.querySelector('.wv-lc-p-h1').style.color = hex;
      pageEl.querySelector('.wv-lc-p-btn').style.backgroundColor = hex;
    }

    function renderStatic() {
      const c = BRAND_COLORS[currentColor];
      modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lcMode === mode)));
      swatches.forEach((s) => s.setAttribute('aria-pressed', String(s.dataset.color === targetColor)));

      sheetEl.classList.toggle('is-dim', mode !== 'external');
      sheetEl.classList.remove('is-active');
      sheetCode.innerHTML = mode === 'external'
        ? `h1 { color: <strong>${c.hex}</strong>; }\n.btn { background: <strong>${c.hex}</strong>; }`
        : `/* Not used in ${mode} mode */`;

      pages.forEach((p, idx) => {
        p.classList.remove('is-active');
        applyColorToPage(p, c.hex);
        const codeEl = p.querySelector('.wv-lc-page-code');
        if (mode === 'external') {
          codeEl.innerHTML = `&lt;link rel="stylesheet" href="style.css"&gt;`;
        } else if (mode === 'internal') {
          codeEl.innerHTML = `&lt;style&gt; h1 { color: ${c.hex}; } .btn { bg: ${c.hex}; } &lt;/style&gt;`;
        } else {
          codeEl.innerHTML = `&lt;h1 style="color:${c.hex}"&gt;…&lt;/h1&gt;\n&lt;a style="bg:${c.hex}"&gt;…&lt;/a&gt;`;
        }
        p.querySelector('.wv-lc-edit-tag').textContent = idx === 0 ? 'Page 1' : idx === 1 ? 'Page 2' : 'Page 3';
      });

      const editsNeeded = mode === 'external' ? '1 file edit' : mode === 'internal' ? '3 file edits' : '6 tag edits';
      const pillCls = mode === 'external' ? 'ok' : mode === 'internal' ? 'warn' : 'err';
      const cacheNote = mode === 'external' ? 'Cached across all pages ✓' : 'Duplicated in every HTML file';
      statsEl.innerHTML =
        `<span class="wv-cb-pill ${pillCls}">Edits needed: ${editsNeeded}</span>` +
        `<span class="wv-cb-pill brand">${cacheNote}</span>`;

      caption.innerHTML = `Pick a new brand color and press <strong><fa-icon name="play"></fa-icon> Apply Color Change</strong> to watch how many places must be edited in <strong>${mode}</strong> CSS.`;
    }

    function runApply() {
      tools.cancel();
      const my = ++token;
      const stale = () => my !== token;
      const next = BRAND_COLORS[targetColor];
      btnApply.disabled = true;

      guarded(async () => {
        if (mode === 'external') {
          sheetEl.classList.add('is-active');
          sheetCode.innerHTML = `h1 { color: <mark>${next.hex}</mark>; }\n.btn { background: <mark>${next.hex}</mark>; }`;
          caption.innerHTML = `<strong>Edit 1 of 1:</strong> Updated <code>style.css</code> once — the browser applies it to all 3 pages automatically!`;
          await Promise.all([
            tools.packet('sheet', 'p1', next.hex, 'ok'),
            tools.packet('sheet', 'p2', next.hex, 'ok'),
            tools.packet('sheet', 'p3', next.hex, 'ok'),
          ]);
          if (stale()) return;
          pages.forEach((p) => {
            p.classList.add('is-active');
            applyColorToPage(p, next.hex);
            p.querySelector('.wv-lc-edit-tag').textContent = 'Synced ✓';
          });
          await wait(root, 400);
          if (stale()) return;
          sheetEl.classList.remove('is-active');
          pages.forEach((p) => p.classList.remove('is-active'));
          caption.innerHTML = `<strong>Done in 1 edit!</strong> Whether your site has 3 pages or 300 pages, one change in <code>style.css</code> updates every page.`;
        } else if (mode === 'internal') {
          for (let i = 0; i < pages.length; i++) {
            const p = pages[i];
            p.classList.add('is-active');
            p.querySelector('.wv-lc-page-code').innerHTML =
              `&lt;style&gt; h1 { color: <mark>${next.hex}</mark>; } .btn { bg: <mark>${next.hex}</mark>; } &lt;/style&gt;`;
            p.querySelector('.wv-lc-edit-tag').textContent = `Edit ${i + 1}/3`;
            applyColorToPage(p, next.hex);
            pop(p);
            caption.innerHTML = `<strong>Edit ${i + 1} of 3:</strong> Manually editing the <code>&lt;style&gt;</code> tag inside page ${i + 1}…`;
            await wait(root, 650);
            if (stale()) return;
            p.classList.remove('is-active');
          }
          caption.innerHTML = `<strong>Finished after 3 separate file edits.</strong> Easy to forget one page and end up with mismatched colors!`;
        } else {
          let count = 0;
          for (let i = 0; i < pages.length; i++) {
            const p = pages[i];
            p.classList.add('is-active');
            count++;
            p.querySelector('.wv-lc-p-h1').style.color = next.hex;
            p.querySelector('.wv-lc-page-code').innerHTML =
              `&lt;h1 style="color:<mark>${next.hex}</mark>"&gt;…&lt;/h1&gt;\n&lt;a style="bg:${BRAND_COLORS[currentColor].hex}"&gt;…&lt;/a&gt;`;
            p.querySelector('.wv-lc-edit-tag').textContent = `Edit ${count}/6`;
            caption.innerHTML = `<strong>Edit ${count} of 6:</strong> Changing inline <code>style</code> on <code>&lt;h1&gt;</code> in page ${i + 1}…`;
            await wait(root, 460);
            if (stale()) return;

            count++;
            p.querySelector('.wv-lc-p-btn').style.backgroundColor = next.hex;
            p.querySelector('.wv-lc-page-code').innerHTML =
              `&lt;h1 style="color:<mark>${next.hex}</mark>"&gt;…&lt;/h1&gt;\n&lt;a style="bg:<mark>${next.hex}</mark>"&gt;…&lt;/a&gt;`;
            p.querySelector('.wv-lc-edit-tag').textContent = `Edit ${count}/6`;
            caption.innerHTML = `<strong>Edit ${count} of 6:</strong> Now changing inline <code>style</code> on <code>&lt;a&gt;</code> in page ${i + 1}…`;
            await wait(root, 460);
            if (stale()) return;
            p.classList.remove('is-active');
          }
          caption.innerHTML = `<strong>6 tedious edits for just 3 tiny pages!</strong> Imagine a real site with 50 buttons — that's why external stylesheets win.`;
        }
        currentColor = targetColor;
        btnApply.disabled = false;
      });
    }

    modeBtns.forEach((b) => b.addEventListener('click', () => {
      tools.cancel();
      token++;
      btnApply.disabled = false;
      mode = b.dataset.lcMode;
      renderStatic();
    }));

    swatches.forEach((s) => s.addEventListener('click', () => {
      targetColor = s.dataset.color;
      swatches.forEach((x) => x.setAttribute('aria-pressed', String(x === s)));
      runApply();
    }));

    btnApply.addEventListener('click', runApply);
    btnReset.addEventListener('click', () => {
      tools.cancel();
      token++;
      btnApply.disabled = false;
      currentColor = 'indigo';
      targetColor = 'rose';
      renderStatic();
    });

    renderStatic();
  }

  /* ======================================================================== */
  /* 2. Live CSS Rule Anatomy (uses shared initAnatomy)                        */
  /* ======================================================================== */

  function initRuleAnatomy(root) {
    initAnatomy(root);
  }

  /* ======================================================================== */
  /* 3. Live DOM Selector Lab                                                  */
  /* ======================================================================== */

  const SELECTOR_EXPLAINS = {
    'p':                '<strong>Element selector:</strong> matches every <code>&lt;p&gt;</code> anywhere in the page (all 4 paragraphs).',
    '.highlight':       '<strong>Class selector:</strong> matches every element with <code>class="highlight"</code> — reusable across different tags.',
    '#header':          '<strong>ID selector:</strong> matches the single element with <code>id="header"</code>.',
    'p.highlight':      '<strong>Compound selector (no space!):</strong> only a <code>&lt;p&gt;</code> that <em>also</em> has <code>class="highlight"</code>.',
    'article p':        '<strong>Descendant (space):</strong> any <code>&lt;p&gt;</code> at <em>any</em> depth inside <code>&lt;article&gt;</code> — including the one nested inside <code>&lt;aside&gt;</code>!',
    'article > p':      '<strong>Direct child (&gt;):</strong> only <code>&lt;p&gt;</code> elements directly inside <code>&lt;article&gt;</code> — skips the nested <code>&lt;aside&gt; &gt; &lt;p&gt;</code>!',
    'h2 + p':           '<strong>Adjacent sibling (+):</strong> ONLY the single <code>&lt;p&gt;</code> immediately after <code>&lt;h2&gt;</code>.',
    'h2 ~ p':           '<strong>General sibling (~):</strong> EVERY <code>&lt;p&gt;</code> that comes after <code>&lt;h2&gt;</code> inside the same parent.',
    'a[href^="https"]': '<strong>Attribute starts-with (^=):</strong> matches links whose <code>href</code> begins with <code>"https"</code> (external links).',
    'a[href$=".pdf"]':  '<strong>Attribute ends-with ($=):</strong> matches links whose <code>href</code> ends with <code>".pdf"</code> (PDF downloads).',
    'input[required]':  '<strong>Presence attribute:</strong> matches any <code>&lt;input&gt;</code> that has the <code>required</code> attribute.',
  };

  function initSelectors(root) {
    addSpeed(root);
    const input = $(root, '[data-sel-input]');
    const chips = $$(root, '[data-sel]');
    const countPill = $(root, '[data-sel-count]');
    const btnScan = $(root, '[data-act="play"]');
    const treeNodes = $$(root, '.wv-sel-node');
    const page = $(root, '.wv-sel-page');
    const caption = $(root, '.wv-caption');

    let token = 0;

    function clearHighlights() {
      treeNodes.forEach((n) => {
        n.classList.remove('is-match', 'is-scan', 'is-dim');
        const b = n.querySelector('.wv-sel-badge');
        if (b) b.remove();
      });
      page.querySelectorAll('[data-node-id]').forEach((el) => {
        el.classList.remove('is-hit', 'is-scan-hit');
      });
    }

    function applySelector(raw, dimUnmatched = true) {
      token++;
      clearHighlights();
      const sel = raw.trim();
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.sel === sel)));

      if (!sel) {
        countPill.className = 'wv-cb-pill warn';
        countPill.textContent = 'Type a selector';
        caption.innerHTML = 'Click any preset above or type your own CSS selector (for example <code>header, footer</code> or <code>article &gt; *</code>).';
        return null;
      }

      let matched;
      try {
        matched = Array.from(page.querySelectorAll(sel)).filter((el) => el.hasAttribute('data-node-id'));
      } catch (e) {
        countPill.className = 'wv-cb-pill err';
        countPill.textContent = 'Invalid syntax';
        caption.innerHTML = `<strong>Syntax error:</strong> <code>${esc(sel)}</code> is not a valid CSS selector.`;
        return null;
      }

      const hitIds = new Set(matched.map((el) => el.dataset.nodeId));
      matched.forEach((el) => el.classList.add('is-hit'));

      treeNodes.forEach((node) => {
        const id = node.dataset.forNode;
        if (hitIds.has(id)) {
          node.classList.add('is-match');
          const b = document.createElement('span');
          b.className = 'wv-sel-badge';
          b.textContent = 'MATCH';
          node.appendChild(b);
        } else if (dimUnmatched && hitIds.size > 0) {
          node.classList.add('is-dim');
        }
      });

      countPill.className = 'wv-cb-pill ' + (hitIds.size > 0 ? 'ok' : 'warn');
      countPill.textContent = `${hitIds.size} match${hitIds.size === 1 ? '' : 'es'}`;
      caption.innerHTML = SELECTOR_EXPLAINS[sel] ||
        (hitIds.size > 0
          ? `<code>${esc(sel)}</code> matched <strong>${hitIds.size}</strong> element${hitIds.size === 1 ? '' : 's'} in the DOM tree.`
          : `<code>${esc(sel)}</code> is valid CSS, but matched <strong>0</strong> elements in this sample tree.`);
      return hitIds;
    }

    function animateScan() {
      const sel = input.value.trim();
      let matched;
      try {
        matched = Array.from(page.querySelectorAll(sel)).filter((el) => el.hasAttribute('data-node-id'));
      } catch (e) {
        applySelector(sel);
        return;
      }
      const hitIds = new Set(matched.map((el) => el.dataset.nodeId));
      const my = ++token;
      const stale = () => my !== token;

      clearHighlights();
      btnScan.disabled = true;
      let found = 0;
      countPill.className = 'wv-cb-pill brand';
      countPill.textContent = 'Scanning DOM…';

      guarded(async () => {
        for (const node of treeNodes) {
          if (stale()) return;
          const id = node.dataset.forNode;
          const domEl = page.querySelector(`[data-node-id="${id}"]`);
          node.classList.add('is-scan');
          if (domEl) domEl.classList.add('is-scan-hit');
          await wait(root, 180);
          if (stale()) return;

          node.classList.remove('is-scan');
          if (domEl) domEl.classList.remove('is-scan-hit');

          if (hitIds.has(id)) {
            found++;
            node.classList.add('is-match');
            const b = document.createElement('span');
            b.className = 'wv-sel-badge';
            b.textContent = 'MATCH';
            node.appendChild(b);
            if (domEl) domEl.classList.add('is-hit');
            countPill.textContent = `${found} match${found === 1 ? '' : 'es'}`;
          } else {
            node.classList.add('is-dim');
          }
        }
        countPill.className = 'wv-cb-pill ' + (found > 0 ? 'ok' : 'warn');
        caption.innerHTML = SELECTOR_EXPLAINS[sel] || `Scan complete: <strong>${found}</strong> match${found === 1 ? '' : 'es'} for <code>${esc(sel)}</code>.`;
        btnScan.disabled = false;
      });
    }

    chips.forEach((c) => c.addEventListener('click', () => {
      input.value = c.dataset.sel;
      btnScan.disabled = false;
      applySelector(c.dataset.sel);
    }));

    input.addEventListener('input', () => {
      btnScan.disabled = false;
      applySelector(input.value);
    });

    btnScan.addEventListener('click', animateScan);
    page.addEventListener('click', (e) => {
      if (e.target.closest('a')) e.preventDefault();
    });
    input.value = 'article > p';
    applySelector('article > p');
  }

  /* ======================================================================== */
  /* 4. Backgrounds Playground (Image Sizing + Gradient Angle Wheel)           */
  /* ======================================================================== */

  const LANDSCAPE_SVG = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">' +
      '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#e0f2fe"/>' +
      '</linearGradient></defs>' +
      '<rect width="320" height="200" fill="url(#sky)"/>' +
      '<circle cx="250" cy="48" r="24" fill="#fde047"/>' +
      '<path d="M0 155 L75 72 L150 138 L225 58 L320 142 V200 H0Z" fill="#4f46e5"/>' +
      '<path d="M0 175 Q90 135 180 165 T320 155 V200 H0Z" fill="#10b981"/>' +
      '<text x="16" y="26" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="#0f172a">320×200 photo</text>' +
    '</svg>'
  );

  const GRAD_PALETTES = {
    sunset: ['#4f46e5', '#f43f5e'],
    ocean:  ['#0284c7', '#10b981'],
    gold:   ['#7c3aed', '#f59e0b'],
  };

  function initBackgrounds(root) {
    const modeBtns = $$(root, '[data-bg-mode]');
    const imgCtrl = $(root, '[data-bg-panel="image"]');
    const gradCtrl = $(root, '[data-bg-panel="gradient"]');
    const sizeSel = $(root, '[data-bg="size"]');
    const posSel = $(root, '[data-bg="pos"]');
    const repSel = $(root, '[data-bg="repeat"]');
    const widthSlider = $(root, '[data-bg="width"]');
    const widthOut = $(root, '[data-bg-out="width"]');
    const angleSlider = $(root, '[data-bg="angle"]');
    const angleOut = $(root, '[data-bg-out="angle"]');
    const paletteBtns = $$(root, '[data-palette]');
    const box = $(root, '.wv-bg-box');
    const dimTag = $(root, '.wv-bg-dim-tag');
    const dial = $(root, '.wv-bg-angle-dial');
    const dialSvg = $(dial, 'svg');
    const cssOut = $(root, '.wv-bg-css');
    const caption = $(root, '.wv-caption');

    let mode = 'image';
    let palette = 'sunset';

    function update() {
      modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.bgMode === mode)));
      imgCtrl.hidden = mode !== 'image';
      gradCtrl.hidden = mode !== 'gradient';
      dial.hidden = mode !== 'gradient';

      const w = Number(widthSlider.value);
      widthOut.textContent = `${w}px`;
      box.style.width = `${w}px`;
      dimTag.textContent = `${w} × 175 px`;

      if (mode === 'image') {
        const size = sizeSel.value;
        const pos = posSel.value;
        const rep = repSel.value;
        box.style.backgroundImage = `url("${LANDSCAPE_SVG}")`;
        box.style.backgroundSize = size;
        box.style.backgroundPosition = pos;
        box.style.backgroundRepeat = rep;

        cssOut.textContent =
          `.box {\n` +
          `  background-image: url('mountain.svg');\n` +
          `  background-size: ${size};\n` +
          `  background-position: ${pos};\n` +
          `  background-repeat: ${rep};\n` +
          `}`;

        if (size === 'cover') {
          caption.innerHTML = '<strong>cover:</strong> fills the entire box with zero empty gaps — drag the <strong>Box width</strong> slider to watch the edges crop cleanly.';
        } else if (size === 'contain') {
          caption.innerHTML = '<strong>contain:</strong> shows 100% of the image without cropping, leaving empty space when the aspect ratios differ.';
        } else {
          caption.innerHTML = `<strong>${esc(size)}:</strong> explicit pixel size — switch <code>background-repeat</code> to <code>repeat</code> to tile the image like wallpaper.`;
        }
      } else {
        const deg = Number(angleSlider.value);
        const [c1, c2] = GRAD_PALETTES[palette];
        angleOut.textContent = `${deg}°`;
        box.style.backgroundImage = `linear-gradient(${deg}deg, ${c1}, ${c2})`;
        box.style.backgroundSize = 'auto';
        box.style.backgroundPosition = 'center';
        box.style.backgroundRepeat = 'no-repeat';
        dialSvg.style.transform = `rotate(${deg}deg)`;

        cssOut.textContent = `.banner {\n  background: linear-gradient(${deg}deg, ${c1}, ${c2});\n}`;
        caption.innerHTML = `<strong>linear-gradient(${deg}deg):</strong> <code>0deg</code> points straight up, <code>90deg</code> points right (same as <code>to right</code>), and <code>180deg</code> points down.`;
      }
    }

    modeBtns.forEach((b) => b.addEventListener('click', () => { mode = b.dataset.bgMode; update(); }));
    paletteBtns.forEach((b) => b.addEventListener('click', () => {
      palette = b.dataset.palette;
      paletteBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      update();
    }));
    [sizeSel, posSel, repSel, widthSlider, angleSlider].forEach((el) => el.addEventListener('input', update));
    update();
  }

  /* ======================================================================== */
  /* 5. Display Property Lab                                                   */
  /* ======================================================================== */

  function initDisplay(root) {
    const modeBtns = $$(root, '[data-dp]');
    const wSlider = $(root, '[data-dp-in="w"]');
    const hSlider = $(root, '[data-dp-in="h"]');
    const mSlider = $(root, '[data-dp-in="m"]');
    const wOut = $(root, '[data-dp-out="w"]');
    const hOut = $(root, '[data-dp-out="h"]');
    const mOut = $(root, '[data-dp-out="m"]');
    const warnW = $(root, '[data-dp-warn="w"]');
    const warnH = $(root, '[data-dp-warn="h"]');
    const warnM = $(root, '[data-dp-warn="m"]');
    const boxes = $$(root, '.wv-dp-box');
    const ghostNote = $(root, '.wv-dp-ghost');
    const caption = $(root, '.wv-caption');

    let display = 'inline-block';

    function update() {
      modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dp === display)));
      const w = `${wSlider.value}px`;
      const h = `${hSlider.value}px`;
      const m = `${mSlider.value}px`;
      wOut.textContent = w;
      hOut.textContent = h;
      mOut.textContent = `${m} 6px`;

      const isInline = display === 'inline';
      warnW.hidden = !isInline;
      warnH.hidden = !isInline;
      warnM.hidden = !isInline;

      boxes.forEach((box) => {
        box.style.display = display === 'hidden' ? 'inline-block' : display;
        box.style.visibility = display === 'hidden' ? 'hidden' : 'visible';
        box.style.width = w;
        box.style.height = h;
        box.style.margin = `${m} 6px`;
      });

      ghostNote.hidden = display !== 'none' && display !== 'hidden';
      if (display === 'none') {
        ghostNote.innerHTML = '<fa-icon name="ghost"></fa-icon> <strong>Collapsed!</strong> With <code>display: none</code>, the 3 boxes are removed from layout — "after text." slides right next to "Before text".';
      } else if (display === 'hidden') {
        ghostNote.innerHTML = '<fa-icon name="ghost"></fa-icon> <strong>Space kept!</strong> Compare with <code>visibility: hidden</code>: the 3 boxes are invisible, yet their empty space stays reserved.';
      }

      const captions = {
        'block':        '<strong>display: block</strong> — every box starts on a new line and respects <code>width</code>, <code>height</code> and vertical <code>margin</code>.',
        'inline':       '<strong>display: inline</strong> — boxes flow inside the sentence, so the browser <strong>ignores</strong> <code>width</code>, <code>height</code> and vertical <code>margin</code>! Drag the sliders to see.',
        'inline-block': '<strong>display: inline-block</strong> — best of both: stays inline with the text, <em>and</em> respects <code>width</code>, <code>height</code> and vertical <code>margin</code>!',
        'none':         '<strong>display: none</strong> — completely removed from layout and hidden from screen readers. Compare with <code>visibility: hidden</code>!',
        'hidden':       '<strong>visibility: hidden</strong> — visually invisible, but the boxes still take up their exact space in the layout.',
      };
      caption.innerHTML = captions[display];
    }

    modeBtns.forEach((b) => b.addEventListener('click', () => { display = b.dataset.dp; update(); }));
    [wSlider, hSlider, mSlider].forEach((s) => s.addEventListener('input', update));
    update();
  }

  /* ======================================================================== */
  /* 6. The Cascade Arena (Importance → Specificity → Source Order)            */
  /* ======================================================================== */

  function initCascade(root) {
    addSpeed(root);
    const rulesWrap = $(root, '.wv-cs-rules');
    const gate1 = $(root, '[data-gate="1"]');
    const gate2 = $(root, '[data-gate="2"]');
    const gate3 = $(root, '[data-gate="3"]');
    const targetP = $(root, '.wv-cs-target');
    const btnPlay = $(root, '[data-act="play"]');
    const btnSwap = $(root, '[data-act="swap"]');
    const btnReset = $(root, '[data-act="reset"]');
    const caption = $(root, '.wv-caption');

    let token = 0;
    let rules = [];

    function defaultRules() {
      return [
        { id: 'r1', selector: 'p',       spec: [0, 0, 1], color: '#64748b', colorName: 'gray',   enabled: true, important: false },
        { id: 'r2', selector: '.intro',  spec: [0, 1, 0], color: '#059669', colorName: 'green',  enabled: true, important: false },
        { id: 'r3', selector: '.note',   spec: [0, 1, 0], color: '#7c3aed', colorName: 'purple', enabled: true, important: false },
        { id: 'r4', selector: '#hero',   spec: [1, 0, 0], color: '#e11d48', colorName: 'crimson', enabled: false, important: false },
      ];
    }

    function cmpSpec(a, b) {
      for (let i = 0; i < 3; i++) {
        if (a[i] !== b[i]) return a[i] - b[i];
      }
      return 0;
    }

    function computeWinner() {
      const active = rules.map((r, idx) => ({ ...r, order: idx })).filter((r) => r.enabled);
      if (active.length === 0) return { winner: null, gate: 0, reasons: {} };

      const reasons = {};
      // Gate 1: !important
      const imp = active.filter((r) => r.important);
      let pool = active;
      let decidedAt = 3;

      if (imp.length > 0 && imp.length < active.length) {
        active.filter((r) => !r.important).forEach((r) => {
          reasons[r.id] = 'Lost at Gate 1: beaten by !important';
        });
        pool = imp;
        if (pool.length === 1) decidedAt = 1;
      }

      // Gate 2: Specificity
      if (pool.length > 1) {
        let bestSpec = pool[0].spec;
        pool.forEach((r) => { if (cmpSpec(r.spec, bestSpec) > 0) bestSpec = r.spec; });
        const topSpec = pool.filter((r) => cmpSpec(r.spec, bestSpec) === 0);
        pool.filter((r) => cmpSpec(r.spec, bestSpec) < 0).forEach((r) => {
          reasons[r.id] = `Lost at Gate 2: (${r.spec.join(',')}) < (${bestSpec.join(',')})`;
        });
        pool = topSpec;
        if (pool.length === 1) decidedAt = 2;
      }

      // Gate 3: Source Order (last wins)
      const winner = pool[pool.length - 1];
      if (pool.length > 1) {
        pool.slice(0, -1).forEach((r) => {
          reasons[r.id] = `Lost at Gate 3: equal specificity (${r.spec.join(',')}), written earlier`;
        });
        decidedAt = 3;
      }

      return { winner, gate: decidedAt, reasons };
    }

    function render(highlightGate = null) {
      const { winner, gate, reasons } = computeWinner();
      const shownGate = highlightGate !== null ? highlightGate : gate;

      gate1.classList.toggle('is-decided', shownGate === 1);
      gate2.classList.toggle('is-decided', shownGate === 2);
      gate3.classList.toggle('is-decided', shownGate === 3);

      gate1.querySelector('span:last-child').textContent = shownGate === 1 ? 'Decided here!' : 'checked';
      gate2.querySelector('span:last-child').textContent = shownGate === 2 ? 'Decided here!' : shownGate === 1 ? 'skipped' : 'checked';
      gate3.querySelector('span:last-child').textContent = shownGate === 3 ? 'Decided here!' : shownGate < 3 && shownGate > 0 ? 'skipped' : 'checked';

      rulesWrap.innerHTML = rules.map((r, i) => {
        const isWin = winner && winner.id === r.id;
        const isLose = r.enabled && winner && winner.id !== r.id;
        const cls = !r.enabled ? 'is-off' : isWin ? 'is-winner' : isLose ? 'is-loser' : '';
        const impTag = r.important ? ' <strong>!important</strong>' : '';
        return (
          `<div class="wv-cs-rule ${cls}" data-rule-id="${r.id}">` +
            `<div class="wv-cs-rule-code">` +
              `<input type="checkbox" data-toggle="${r.id}" ${r.enabled ? 'checked' : ''} aria-label="Enable ${esc(r.selector)} rule">` +
              `<span>${i + 1}. <code>${esc(r.selector)}</code> { <span class="wv-cs-decl">color: <span class="wv-cs-dot" style="background:${r.color}"></span> ${r.colorName}${impTag};</span> }</span>` +
            `</div>` +
            `<div class="wv-cs-rule-meta">` +
              `<span class="wv-cs-spec">(${r.spec.join(', ')})</span>` +
              `<button type="button" class="wv-chip" data-imp="${r.id}" aria-pressed="${r.important}">${r.important ? '★ !important' : '+ !important'}</button>` +
              (isWin ? `<span class="wv-cb-pill ok"><fa-icon name="crown"></fa-icon> Winner</span>` : '') +
            `</div>` +
            (isLose && reasons[r.id] ? `<div class="wv-cs-reason">${esc(reasons[r.id])}</div>` : '') +
          `</div>`
        );
      }).join('');

      if (winner) {
        targetP.style.color = winner.color;
        const gateText = gate === 1 ? '<strong>Gate 1 (Importance: !important)</strong>'
          : gate === 2 ? `<strong>Gate 2 (Specificity: (${winner.spec.join(',')}))</strong>`
          : '<strong>Gate 3 (Source Order — written last)</strong>';
        caption.innerHTML = `<code>${esc(winner.selector)}</code> wins via ${gateText} → paragraph turns <strong>${winner.colorName}</strong>. Try enabling <code>#hero</code>, swapping <code>.intro</code>/<code>.note</code>, or adding <code>!important</code>!`;
      } else {
        targetP.style.color = '#0f172a';
        caption.innerHTML = 'All rules disabled — the browser falls back to its default black text.';
      }

      rulesWrap.querySelectorAll('[data-toggle]').forEach((cb) => {
        cb.addEventListener('change', () => {
          const item = rules.find((x) => x.id === cb.dataset.toggle);
          if (item) item.enabled = cb.checked;
          render();
        });
      });
      rulesWrap.querySelectorAll('[data-imp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = rules.find((x) => x.id === btn.dataset.imp);
          if (item) item.important = !item.important;
          render();
        });
      });
    }

    function animateJudge() {
      const my = ++token;
      const stale = () => my !== token;
      const { gate } = computeWinner();
      btnPlay.disabled = true;

      guarded(async () => {
        for (const g of [1, 2, 3]) {
          render(g);
          pop(g === 1 ? gate1 : g === 2 ? gate2 : gate3);
          await wait(root, 650);
          if (stale()) return;
          if (g === gate) break;
        }
        render();
        pop(targetP);
        btnPlay.disabled = false;
      });
    }

    btnSwap.addEventListener('click', () => {
      const i1 = rules.findIndex((r) => r.id === 'r2');
      const i2 = rules.findIndex((r) => r.id === 'r3');
      if (i1 !== -1 && i2 !== -1) {
        const tmp = rules[i1];
        rules[i1] = rules[i2];
        rules[i2] = tmp;
        render();
        pop(targetP);
      }
    });

    btnPlay.addEventListener('click', animateJudge);
    btnReset.addEventListener('click', () => {
      token++;
      btnPlay.disabled = false;
      rules = defaultRules();
      render();
    });

    rules = defaultRules();
    render();
  }

  /* ======================================================================== */
  /* 7. Interactive Specificity Calculator & Duel                              */
  /* ======================================================================== */

  function parseSpecificity(raw) {
    // Strip :where(...) completely (always 0 specificity)
    let s = raw.trim().replace(/:where\([^)]*\)/g, '');
    // Unwrap :is(...) / :not(...) / :has(...) so their inner tokens count
    s = s.replace(/:(?:not|is|has)\(([^)]*)\)/g, ' $1 ');

    const tokens = [];
    let ids = 0;
    let classes = 0;
    let elements = 0;

    // 1. IDs (#foo)
    s = s.replace(/#[A-Za-z_-][\w-]*/g, (m) => {
      ids++;
      tokens.push({ text: m, kind: 'id' });
      return ' ';
    });

    // 2. Attribute selectors ([type="email"])
    s = s.replace(/\[[^\]]+\]/g, (m) => {
      classes++;
      tokens.push({ text: m, kind: 'cls' });
      return ' ';
    });

    // 3. Pseudo-elements (::before, ::after...)
    s = s.replace(/::[A-Za-z-]+/g, (m) => {
      elements++;
      tokens.push({ text: m, kind: 'el' });
      return ' ';
    });

    // 4. Pseudo-classes (:hover, :nth-child(2n)...)
    s = s.replace(/:[A-Za-z-]+(?:\([^)]*\))?/g, (m) => {
      classes++;
      tokens.push({ text: m, kind: 'cls' });
      return ' ';
    });

    // 5. Classes (.card)
    s = s.replace(/\.[A-Za-z_-][\w-]*/g, (m) => {
      classes++;
      tokens.push({ text: m, kind: 'cls' });
      return ' ';
    });

    // 6. Element tags (ignore * and combinators > + ~)
    s = s.replace(/[>+~*,]/g, ' ');
    for (const word of s.split(/\s+/).filter(Boolean)) {
      if (/^[A-Za-z][\w-]*$/.test(word)) {
        elements++;
        tokens.push({ text: word, kind: 'el' });
      }
    }

    return { score: [ids, classes, elements], tokens };
  }

  function initSpecificity(root) {
    const inputA = $(root, '[data-sp-in="a"]');
    const inputB = $(root, '[data-sp-in="b"]');
    const cardA = $(root, '[data-sp-card="a"]');
    const cardB = $(root, '[data-sp-card="b"]');
    const verdict = $(root, '.wv-sp-verdict');
    const presets = $$(root, '[data-duel]');

    const DUELS = {
      'id-vs-classes': ['#header', '.a.b.c.d.e.f.g.h.i.j'],
      'compound':      ['p.intro', '.intro'],
      'nested':        ['nav ul li a', '.nav-link:hover'],
      'tie':           ['article .title', 'section .heading'],
    };

    function renderSide(card, parsed, deciderIdx) {
      const nums = card.querySelectorAll('.wv-sp-num');
      const cols = card.querySelectorAll('.wv-sp-col');
      parsed.score.forEach((v, i) => {
        nums[i].textContent = String(v);
        cols[i].classList.toggle('is-decider', i === deciderIdx);
      });
      const tokEl = card.querySelector('.wv-sp-tokens');
      tokEl.innerHTML = parsed.tokens.length
        ? parsed.tokens.map((t) => `<span class="wv-sp-tok ${t.kind}">${esc(t.text)}</span>`).join('')
        : '<span class="wv-muted">Specificity (0, 0, 0)</span>';
    }

    function update() {
      const a = parseSpecificity(inputA.value);
      const b = parseSpecificity(inputB.value);

      let winner = 0; // -1 = A, 1 = B, 0 = tie
      let deciderIdx = -1;
      for (let i = 0; i < 3; i++) {
        if (a.score[i] !== b.score[i]) {
          winner = a.score[i] > b.score[i] ? -1 : 1;
          deciderIdx = i;
          break;
        }
      }

      renderSide(cardA, a, deciderIdx);
      renderSide(cardB, b, deciderIdx);
      cardA.classList.toggle('is-win', winner === -1);
      cardB.classList.toggle('is-win', winner === 1);
      cardA.querySelector('[data-sp-win]').hidden = winner !== -1;
      cardB.querySelector('[data-sp-win]').hidden = winner !== 1;

      const colNames = ['Column 1 (IDs)', 'Column 2 (Classes / Attrs)', 'Column 3 (Elements)'];
      if (winner === 0) {
        verdict.innerHTML = `<fa-icon name="users"></fa-icon> <strong>Tie (${a.score.join(', ')})!</strong> Both selectors have identical specificity — the rule written <strong>later</strong> in the CSS file wins.`;
      } else {
        const winSel = winner === -1 ? inputA.value : inputB.value;
        const winScore = winner === -1 ? a.score : b.score;
        const loseScore = winner === -1 ? b.score : a.score;
        verdict.innerHTML =
          `<fa-icon name="trophy"></fa-icon> <code>${esc(winSel)}</code> wins! Comparing left-to-right, <strong>${colNames[deciderIdx]}</strong> breaks the tie: ` +
          `<strong>${winScore[deciderIdx]} &gt; ${loseScore[deciderIdx]}</strong> (${winScore.join(', ')} beats ${loseScore.join(', ')}).`;
      }
    }

    presets.forEach((btn) => {
      btn.addEventListener('click', () => {
        const [sa, sb] = DUELS[btn.dataset.duel];
        inputA.value = sa;
        inputB.value = sb;
        update();
      });
    });

    inputA.addEventListener('input', update);
    inputB.addEventListener('input', update);
    inputA.value = '#header';
    inputB.value = '.a.b.c.d.e.f.g.h.i.j';
    update();
  }

  /* ======================================================================== */
  /* 8. Inheritance Cascade Tree                                               */
  /* ======================================================================== */

  const INH_PROPS = {
    color: {
      css: 'color: #4f46e5;',
      inherits: true,
      buttonBlocks: true,
      explain: '<strong>color</strong> is inherited! It flows automatically from <code>&lt;body&gt;</code> into <code>&lt;article&gt;</code>, <code>&lt;h2&gt;</code> and <code>&lt;p&gt;</code> — but browsers give <code>&lt;button&gt;</code> its own default color unless you set <code>color: inherit</code>.',
    },
    font: {
      css: 'font-family: Georgia, serif;',
      inherits: true,
      buttonBlocks: true,
      explain: '<strong>font-family</strong> is inherited! Text inside headings and paragraphs becomes Georgia automatically — while <code>&lt;button&gt;</code> keeps the system UI font until you add <code>font: inherit</code>.',
    },
    align: {
      css: 'text-align: center;',
      inherits: true,
      buttonBlocks: false,
      explain: '<strong>text-align</strong> is inherited by block children, centering the text inside the whole card.',
    },
    border: {
      css: 'border: 3px solid #f59e0b;',
      inherits: false,
      buttonBlocks: false,
      explain: '<strong>border</strong> is a box property — it is <strong>NOT inherited</strong>! Only <code>&lt;body&gt;</code> gets the amber border; children stay untouched.',
    },
    padding: {
      css: 'padding: 22px;',
      inherits: false,
      buttonBlocks: false,
      explain: '<strong>padding</strong> is <strong>NOT inherited</strong> — otherwise adding padding to <code>&lt;body&gt;</code> would squeeze every heading, paragraph and span on the page!',
    },
    bg: {
      css: 'background: #fef3c7;',
      inherits: false,
      buttonBlocks: false,
      explain: '<strong>background</strong> is <strong>NOT inherited</strong>. Children look transparent by default (so you may see the parent behind them), but their own background stays unset.',
    },
  };

  function initInheritance(root) {
    addSpeed(root);
    const propBtns = $$(root, '[data-inh]');
    const btnCheck = $(root, '[data-opt="btn-inherit"]');
    const btnDrop = $(root, '[data-act="play"]');
    const svg = $(root, '.wv-inh-svg');
    const bodySim = $(root, '.wv-inh-body-sim');
    const btnSim = $(root, '.wv-inh-card-sim button');
    const caption = $(root, '.wv-caption');

    let propKey = 'color';
    let token = 0;

    const nodes = {
      body:    svg.querySelector('[data-inode="body"]'),
      article: svg.querySelector('[data-inode="article"]'),
      h2:      svg.querySelector('[data-inode="h2"]'),
      p:       svg.querySelector('[data-inode="p"]'),
      button:  svg.querySelector('[data-inode="button"]'),
    };
    const branches = {
      ba: svg.querySelector('[data-br="ba"]'),
      ah: svg.querySelector('[data-br="ah"]'),
      ap: svg.querySelector('[data-br="ap"]'),
      ab: svg.querySelector('[data-br="ab"]'),
    };
    const drops = {
      d1: svg.querySelector('[data-drop="1"]'),
      d2: svg.querySelector('[data-drop="2"]'),
      d3: svg.querySelector('[data-drop="3"]'),
      d4: svg.querySelector('[data-drop="4"]'),
    };

    function resetSvg() {
      Object.values(nodes).forEach((n) => n.setAttribute('class', 'inode'));
      Object.values(branches).forEach((b) => b.setAttribute('class', 'branch'));
      Object.values(drops).forEach((d) => d.classList.remove('is-on'));
    }

    function applyPreview() {
      bodySim.style.color = '';
      bodySim.style.fontFamily = '';
      bodySim.style.textAlign = '';
      bodySim.style.border = '1px dashed #cbd5e1';
      bodySim.style.padding = '12px';
      bodySim.style.background = '#ffffff';

      if (propKey === 'color')   bodySim.style.color = '#4f46e5';
      if (propKey === 'font')    bodySim.style.fontFamily = 'Georgia, "Times New Roman", serif';
      if (propKey === 'align')   bodySim.style.textAlign = 'center';
      if (propKey === 'border')  bodySim.style.border = '3px solid #f59e0b';
      if (propKey === 'padding') bodySim.style.padding = '26px';
      if (propKey === 'bg')      bodySim.style.background = '#fef3c7';

      btnSim.classList.toggle('is-inheriting', btnCheck.checked);
    }

    function runCascade() {
      const my = ++token;
      const stale = () => my !== token;
      const cfg = INH_PROPS[propKey];
      const allowBtn = btnCheck.checked || !cfg.buttonBlocks;

      propBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.inh === propKey)));
      resetSvg();
      applyPreview();
      nodes.body.setAttribute('class', 'inode is-source');
      nodes.body.querySelector('.isub').textContent = cfg.css;
      caption.innerHTML = cfg.explain;

      guarded(async () => {
        if (!cfg.inherits) {
          branches.ba.setAttribute('class', 'branch is-stop');
          nodes.article.setAttribute('class', 'inode is-none');
          nodes.article.querySelector('.isub').textContent = '✕ not inherited';
          nodes.h2.setAttribute('class', 'inode is-none');
          nodes.h2.querySelector('.isub').textContent = '✕ not inherited';
          nodes.p.setAttribute('class', 'inode is-none');
          nodes.p.querySelector('.isub').textContent = '✕ not inherited';
          nodes.button.setAttribute('class', 'inode is-none');
          nodes.button.querySelector('.isub').textContent = '✕ not inherited';
          return;
        }

        // Flow body → article
        branches.ba.setAttribute('class', 'branch is-flow');
        drops.d1.classList.add('is-on');
        await moveAlong(drops.d1, branches.ba, 420, stale);
        if (stale()) return;
        drops.d1.classList.remove('is-on');
        nodes.article.setAttribute('class', 'inode is-inherited');
        nodes.article.querySelector('.isub').textContent = '✓ inherited';

        // Flow article → h2, p, button in parallel
        branches.ah.setAttribute('class', 'branch is-flow');
        branches.ap.setAttribute('class', 'branch is-flow');
        branches.ab.setAttribute('class', 'branch ' + (allowBtn ? 'is-flow' : 'is-stop'));
        drops.d2.classList.add('is-on');
        drops.d3.classList.add('is-on');
        if (allowBtn) drops.d4.classList.add('is-on');

        await Promise.all([
          moveAlong(drops.d2, branches.ah, 450, stale),
          moveAlong(drops.d3, branches.ap, 450, stale),
          allowBtn ? moveAlong(drops.d4, branches.ab, 450, stale) : wait(root, 450),
        ]);
        if (stale()) return;

        drops.d2.classList.remove('is-on');
        drops.d3.classList.remove('is-on');
        drops.d4.classList.remove('is-on');

        nodes.h2.setAttribute('class', 'inode is-inherited');
        nodes.h2.querySelector('.isub').textContent = '✓ inherited';
        nodes.p.setAttribute('class', 'inode is-inherited');
        nodes.p.querySelector('.isub').textContent = '✓ inherited';

        if (allowBtn) {
          nodes.button.setAttribute('class', 'inode is-inherited');
          nodes.button.querySelector('.isub').textContent = btnCheck.checked ? '✓ font/color: inherit' : '✓ inherited';
        } else {
          nodes.button.setAttribute('class', 'inode is-blocked');
          nodes.button.querySelector('.isub').textContent = '🛡️ browser default';
        }
      });
    }

    propBtns.forEach((b) => b.addEventListener('click', () => { propKey = b.dataset.inh; runCascade(); }));
    btnCheck.addEventListener('change', runCascade);
    btnDrop.addEventListener('click', runCascade);
    runCascade();
  }

  /* ======================================================================== */

  window.Visuals.register({
    linkcss: initLinkCss,
    'rule-anatomy': initRuleAnatomy,
    selectors: initSelectors,
    backgrounds: initBackgrounds,
    display: initDisplay,
    cascade: initCascade,
    specificity: initSpecificity,
    inheritance: initInheritance,
  });
})();
