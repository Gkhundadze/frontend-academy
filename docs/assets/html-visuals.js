/**
 * HTML Basics: interactive illustrations (experimental).
 *
 * Widgets (data-wv="…"), wired up by Visuals.register() at the end:
 *   doc       – what each line of the HTML template does (remove one and see)
 *   parse     – how the browser reads tags, step by step (tokens, stack, tree)
 *   outline   – headings as the outline of a page, with a screen reader
 *   meaning   – same look, different meaning (strong / em / b / i …)
 *   ws        – whitespace: <p> collapses it, <pre> keeps it
 *   lists     – list builder (ul / ol / dl, start, reversed, type, nesting)
 *   flow      – block vs inline in a real layout you can resize
 *   select    – id vs class vs data-* (and a duplicate id)
 *   escape    – character entities, and what happens without them
 *   peek      – comments are hidden on the page, visible in the source
 *   tree      – what you wrote vs the DOM tree the browser actually built
 *   validator – a pretend W3C validator that finds and fixes errors
 *
 * Shared helpers (stepper, stageTools, anatomy…) come from visuals.js.
 */
(() => {
  'use strict';

  const { reduced, $, $$, stageTools, stepper } = window.Visuals;

  const esc = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

  /** A short "something changed here" animation (a fade-up, no scaling: some targets are big). */
  function pop(el) {
    el.classList.remove('wv-soft');
    void el.offsetWidth;
    el.classList.add('wv-soft');
  }

  /** Returns show(k): puts the text of .wv-explain-src [data-for=k] into .wv-explain. */
  function explainer(root) {
    const explain = $(root, '.wv-explain');
    const src = $(root, '.wv-explain-src');
    return (k) => {
      const text = src && src.querySelector(`[data-for="${k}"]`);
      if (text && explain) explain.innerHTML = text.innerHTML;
    };
  }

  /** Hover, focus and click all call fn. */
  function onPoint(el, fn) {
    el.addEventListener('mouseenter', fn);
    el.addEventListener('focus', fn);
    el.addEventListener('click', fn);
  }

  /* ------------------------------------------------------------------ */
  /* 1. The HTML template: what each line does                            */
  /* ------------------------------------------------------------------ */

  function initDoc(root) {
    const lines = $$(root, '.wv-doc-ln');
    const areas = $$(root, '.wv-doc-out [data-k]');
    const show = explainer(root);
    const tabTitle = $(root, '[data-tab-title]');
    const texts = $$(root, '[data-text]');
    const mode = $(root, '[data-mode]');
    const phone = $(root, '.wv-phone-screen');
    const dropped = new Set();

    // UTF-8 bytes read as if they were Windows-1252: what a browser shows when it guesses wrong
    const mojibake = (s) => new TextDecoder('windows-1252').decode(new TextEncoder().encode(s));

    function light(k) {
      lines.forEach((l) => l.classList.toggle('is-on', l.dataset.k === k));
      areas.forEach((a) => a.classList.toggle('is-lit', a.dataset.k === k));
      show(dropped.has(k) ? `${k}-off` : k);
    }

    function render() {
      lines.forEach((l) => l.classList.toggle('is-dropped', dropped.has(l.dataset.k)));
      tabTitle.textContent = dropped.has('title') ? 'index.html' : 'My First Web Page';
      texts.forEach((el) => {
        el.textContent = dropped.has('charset') ? mojibake(el.dataset.text) : el.dataset.text;
      });
      const quirks = dropped.has('doctype');
      mode.textContent = quirks ? 'document.compatMode = "BackCompat" ⚠️ quirks mode' : 'document.compatMode = "CSS1Compat" ✓ standards mode';
      mode.classList.toggle('bad', quirks);
      phone.classList.toggle('no-viewport', dropped.has('viewport'));
    }

    lines.forEach((l) => onPoint(l, () => light(l.dataset.k)));
    $$(root, '[data-drop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.drop;
        if (dropped.has(k)) dropped.delete(k);
        else dropped.add(k);
        btn.setAttribute('aria-pressed', String(dropped.has(k)));
        render();
        light(k);
      });
    });
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 2. How the browser reads tags                                        */
  /* ------------------------------------------------------------------ */

  const PARSE_EXAMPLES = {
    para: '<p class="note">Hi <strong>you</strong>!</p>',
    void: '<p>Line one<br>Line two <img src="cat.jpg" alt="A cat"></p>',
  };

  function tokenize(src) {
    const re = /<\/([a-z][a-z0-9]*)\s*>|<([a-z][a-z0-9]*)((?:\s+[^\s=>]+(?:="[^"]*")?)*)\s*>|[^<]+/gi;
    const tokens = [];
    let m;
    while ((m = re.exec(src))) {
      const from = m.index;
      const to = m.index + m[0].length;
      if (m[1]) tokens.push({ type: 'end', name: m[1].toLowerCase(), from, to });
      else if (m[2]) {
        const attrs = [];
        (m[3] || '').replace(/([^\s=>]+)(?:="([^"]*)")?/g, (all, n, v) => {
          attrs.push([n, v === undefined ? '' : v]);
          return all;
        });
        const name = m[2].toLowerCase();
        tokens.push({ type: VOID.has(name) ? 'void' : 'start', name, attrs, from, to });
      } else tokens.push({ type: 'text', text: m[0], from, to });
    }
    return tokens;
  }

  function initParse(root) {
    const srcEl = $(root, '.wv-ps-src');
    const stateEl = $(root, '.wv-ps-state');
    const cardEl = $(root, '.wv-ps-card');
    const stackEl = $(root, '.wv-ps-stack');
    const treeEl = $(root, '.wv-ps-tree');
    const caption = $(root, '.wv-caption');
    const select = $(root, '[data-act="example"]');
    const tools = stageTools(root);
    const steps = [];
    let chars = [];
    let tree;
    let stack;

    const STATES = {
      text: ['📝', 'Reading text'],
      start: ['🏷️', 'Start tag'],
      void: ['🧱', 'Void element'],
      end: ['🔚', 'End tag'],
      done: ['✅', 'Finished'],
      idle: ['⏳', 'Waiting'],
    };

    function setState(kind) {
      const [icon, label] = STATES[kind];
      stateEl.innerHTML = `<span aria-hidden="true">${icon}</span> ${label}`;
      stateEl.dataset.kind = kind;
      pop(stateEl);
    }

    function nodeLabel(n) {
      if (n.text !== undefined) return `<span class="t">#text</span> <span class="s">"${esc(n.text)}"</span>`;
      const attrs = n.attrs.map(([a, v]) => ` <span class="a">${esc(a)}</span>${v ? `=<span class="v">"${esc(v)}"</span>` : ''}`).join('');
      return `<span class="n">${n.name}</span>${attrs}`;
    }

    function renderTree() {
      const draw = (n) =>
        `<li class="${n.fresh ? 'is-new' : ''}"><span class="wv-ps-node${n.text !== undefined ? ' text' : ''}">${nodeLabel(n)}</span>${
          n.children && n.children.length ? `<ul>${n.children.map(draw).join('')}</ul>` : ''
        }</li>`;
      treeEl.innerHTML = tree.children.length
        ? `<ul>${tree.children.map(draw).join('')}</ul>`
        : '<p class="wv-muted">The tree is empty: nothing has been read yet.</p>';
      const walk = (n) => {
        n.fresh = false;
        (n.children || []).forEach(walk);
      };
      walk(tree);
    }

    function renderStack(popping) {
      stackEl.innerHTML = stack.length
        ? stack
            .slice()
            .reverse()
            .map((n, i) => `<li class="${i === 0 && n.fresh ? 'is-in' : ''}">&lt;${n.name}&gt;</li>`)
            .join('')
        : '<li class="empty">empty</li>';
      if (popping) {
        const li = document.createElement('li');
        li.className = 'is-out';
        li.innerHTML = `&lt;${popping}&gt;`;
        stackEl.prepend(li);
        setTimeout(() => li.remove(), 650);
      }
    }

    async function sweep(t) {
      for (let i = t.from; i < t.to; i++) {
        chars[i].classList.add('cur');
        if (!reduced() && i % 2) await tools.wait(18);
      }
    }

    function finishSweep(t) {
      for (let i = t.from; i < t.to; i++) {
        chars[i].classList.remove('cur');
        chars[i].classList.add('read');
      }
    }

    function build(src) {
      srcEl.innerHTML = '';
      chars = Array.from(src).map((ch) => {
        const span = document.createElement('span');
        span.textContent = ch;
        srcEl.appendChild(span);
        return span;
      });
      const tokens = tokenize(src);
      steps.length = 0;
      tokens.forEach((t) => {
        steps.push(async () => {
          await sweep(t);
          setState(t.type);
          const top = stack[stack.length - 1] || tree;
          if (t.type === 'text') {
            top.children.push({ text: t.text, fresh: true });
            cardEl.innerHTML = `Text: <code>"${esc(t.text)}"</code>. It becomes a <strong>text node</strong> inside <code>&lt;${top.name}&gt;</code>.`;
            caption.textContent = `No "<" here, so this is plain text. The browser adds it to the element that is open right now: <${top.name}>.`;
            renderStack();
          } else if (t.type === 'start') {
            const node = { name: t.name, attrs: t.attrs, children: [], fresh: true };
            top.children.push(node);
            stack.push(node);
            const attrs = t.attrs.length ? `, with ${t.attrs.map(([a, v]) => `<code>${esc(a)}="${esc(v)}"</code>`).join(' ')}` : '';
            cardEl.innerHTML = `Start tag <code>&lt;${t.name}&gt;</code>${attrs}. A new element is <strong>opened</strong>: it goes on the stack.`;
            caption.textContent = `"<" followed by a name: a start tag. The browser creates a <${t.name}> element${top === tree ? '' : ` inside <${top.name}>`} and keeps it open until it sees </${t.name}>.`;
            renderStack();
          } else if (t.type === 'void') {
            top.children.push({ name: t.name, attrs: t.attrs, children: [], fresh: true });
            cardEl.innerHTML = `<code>&lt;${t.name}&gt;</code> is a <strong>void element</strong>: it can't have content, so it is never opened on the stack and needs no end tag.`;
            caption.textContent = `<${t.name}> is added to <${top.name}> and is finished at once. Writing </${t.name}> would be an error.`;
            renderStack();
          } else {
            const closed = stack.pop();
            cardEl.innerHTML = `End tag <code>&lt;/${t.name}&gt;</code>: the element <code>&lt;${closed.name}&gt;</code> is <strong>closed</strong> and taken off the stack.`;
            caption.textContent = `"</" means an end tag. Everything since <${closed.name}> was its content. Start tag + content + end tag = one element.`;
            renderStack(closed.name);
          }
          renderTree();
          finishSweep(t);
        });
      });
      steps.push(async () => {
        setState('done');
        cardEl.innerHTML = 'The stack is empty again: every element that was opened has been closed.';
        caption.textContent = 'Done. This tree is the DOM: what the browser really works with. CSS styles it and JavaScript changes it (see DevTools → Elements).';
      });
    }

    function reset() {
      tree = { name: 'body', children: [] };
      stack = [];
      chars.forEach((c) => c.classList.remove('cur', 'read'));
      setState('idle');
      cardEl.textContent = 'Press ▶ Play or Next step: the browser reads the code from left to right.';
      caption.textContent = '';
      renderStack();
      renderTree();
    }

    build(PARSE_EXAMPLES[select.value]);
    stepper(root, steps, tools, reset);
    select.addEventListener('change', () => {
      build(PARSE_EXAMPLES[select.value]);
      $(root, '[data-act="reset"]').click();
    });
  }

  /* ------------------------------------------------------------------ */
  /* 3. Headings outline and a screen reader                              */
  /* ------------------------------------------------------------------ */

  const OUTLINE = {
    good: [['h1', 'Khachapuri at home'], ['p'], ['h2', 'Ingredients'], ['h3', 'For the dough'], ['p'], ['h3', 'For the filling'], ['p'], ['h2', 'Steps'], ['p', 2], ['h2', 'Serving tips'], ['p']],
    bad: [['h1', 'Khachapuri at home'], ['p'], ['h4', 'Ingredients'], ['fake', 'For the dough'], ['p'], ['h3', 'For the filling'], ['p'], ['h1', 'Steps'], ['p', 2], ['h2', 'Serving tips'], ['p']],
  };

  function initOutline(root) {
    const page = $(root, '.wv-ol-page');
    const list = $(root, '.wv-ol-list');
    const bubble = $(root, '.wv-ol-bubble');
    const btns = $$(root, '[data-version]');
    const next = $(root, '[data-act="sr"]');
    let version = 'good';
    let heads = [];
    let at = -1;

    function render() {
      page.innerHTML = OUTLINE[version]
        .map(([tag, text]) => {
          if (tag === 'p') return `<div class="wv-ol-p" aria-hidden="true"><i></i><i></i>${text === 2 ? '<i></i><i></i>' : ''}<i class="short"></i></div>`;
          if (tag === 'fake') return `<p class="wv-ol-fake" data-fake>${text}<span class="tag">p</span></p>`;
          // A picture of a page: divs, so the lesson's own heading structure stays clean
          return `<div class="wv-ol-h lv${tag[1]}" data-level="${tag[1]}">${text}<span class="tag">${tag}</span></div>`;
        })
        .join('');
      heads = $$(page, '.wv-ol-h');
      let prev = 0;
      let h1s = 0;
      const items = [];
      OUTLINE[version].forEach(([tag, text]) => {
        if (tag === 'fake') {
          items.push(`<li class="warn missing">❓ "${text}" looks like a heading, but it is a <code>&lt;p&gt;</code>: it is <strong>missing</strong> from the outline.</li>`);
          return;
        }
        if (!/^h\d$/.test(tag)) return;
        const level = Number(tag[1]);
        const notes = [];
        if (level === 1 && ++h1s > 1) notes.push('a second <code>h1</code>');
        if (prev && level > prev + 1) notes.push(`skipped from <code>h${prev}</code> to <code>h${level}</code>`);
        prev = level;
        items.push(
          `<li class="${notes.length ? 'warn' : ''}" style="--lvl:${level - 1}" data-i="${items.filter((x) => !x.includes('missing')).length}"><span class="lv">h${level}</span> ${text}${
            notes.length ? `<span class="note">⚠️ ${notes.join(', ')}</span>` : ''
          }</li>`
        );
      });
      list.innerHTML = items.join('');
      at = -1;
      bubble.textContent = 'Screen reader users press H to jump from heading to heading. Try it: press the button.';
      bubble.classList.remove('is-on');
    }

    next.addEventListener('click', () => {
      heads.forEach((h) => h.classList.remove('is-focus'));
      $$(list, 'li').forEach((li) => li.classList.remove('is-focus'));
      at++;
      if (at >= heads.length) {
        at = -1;
        bubble.textContent = '🔊 "No more headings." (Press again to start from the top.)';
        pop(bubble);
        return;
      }
      const h = heads[at];
      h.classList.add('is-focus');
      const item = $(list, `li[data-i="${at}"]`);
      if (item) item.classList.add('is-focus');
      const text = h.firstChild.textContent;
      bubble.textContent = `🔊 "Heading level ${h.dataset.level}, ${text}"`;
      bubble.classList.add('is-on');
      pop(bubble);
      if (version === 'bad' && text === 'For the filling') bubble.textContent += ' (the fake heading "For the dough" was skipped: it is just a paragraph)';
    });

    btns.forEach((b) =>
      b.addEventListener('click', () => {
        version = b.dataset.version;
        btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        render();
      })
    );
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 4. Same look, different meaning                                      */
  /* ------------------------------------------------------------------ */

  const STRESS = {
    I: 'Somebody else said it, not me.',
    "didn't": 'I deny it: I never said that.',
    say: "I didn't say it out loud… but maybe I hinted at it.",
    she: 'Somebody took the money, but not her.',
    took: 'She did something with the money, maybe borrowed it.',
    money: 'She took something, but not the money.',
  };

  function initMeaning(root) {
    const xray = $(root, '[data-act="xray"]');
    const lines = $(root, '.wv-mn-lines');
    xray.addEventListener('click', () => {
      const on = xray.getAttribute('aria-pressed') !== 'true';
      xray.setAttribute('aria-pressed', String(on));
      lines.classList.toggle('is-xray', on);
    });

    const words = $$(root, '.wv-mn-word');
    const code = $(root, '.wv-mn-code');
    const out = $(root, '.wv-mn-out');
    const sentence = ['I', "didn't", 'say', 'she', 'took', 'the', 'money'];
    words.forEach((w) =>
      w.addEventListener('click', () => {
        const pick = w.classList.contains('is-em') ? null : w.dataset.w;
        words.forEach((x) => x.classList.toggle('is-em', x.dataset.w === pick));
        code.innerHTML =
          '&lt;p&gt;' +
          sentence.map((s) => (s === pick ? `<mark>&lt;em&gt;</mark>${esc(s)}<mark>&lt;/em&gt;</mark>` : esc(s))).join(' ') +
          '.&lt;/p&gt;';
        out.textContent = pick ? `Meaning: ${STRESS[pick]}` : 'No stress: a neutral sentence. Click a word to put it in <em>.';
        pop(out);
      })
    );
  }

  /* ------------------------------------------------------------------ */
  /* 5. Whitespace: <p> collapses it, <pre> keeps it                      */
  /* ------------------------------------------------------------------ */

  const WS_PRESETS = {
    poem: 'Roses    are   red,\n      violets are blue.\n\n\nHTML     ignores   my   spaces,\n   and so   will   you.',
    art: '   /\\_/\\\n  ( o.o )\n   > ^ <',
    code: 'function hello() {\n  return "hi";\n}',
  };

  function initWs(root) {
    const input = $(root, 'textarea');
    const marks = $(root, '.wv-ws-marks');
    const asP = $(root, '.wv-ws-p');
    const asPre = $(root, '.wv-ws-pre');
    const stats = $(root, '.wv-ws-stats');

    function render() {
      const v = input.value;
      marks.innerHTML = Array.from(v)
        .map((ch) => (ch === ' ' ? '<i class="sp">·</i>' : ch === '\n' ? '<i class="nl">↵</i>\n' : ch === '\t' ? '<i class="sp">→</i>' : esc(ch)))
        .join('');
      asP.textContent = v;
      asPre.textContent = v;
      const total = (v.match(/\s/g) || []).length;
      const runs = (v.trim().match(/\s+/g) || []).length;
      stats.innerHTML = `In <code>&lt;p&gt;</code>: <strong>${total}</strong> spaces and line breaks became <strong>${runs}</strong> single spaces (and the ones at the start and end disappeared). <code>&lt;pre&gt;</code> kept all ${total}.`;
    }

    input.addEventListener('input', render);
    $$(root, '[data-preset]').forEach((b) =>
      b.addEventListener('click', () => {
        input.value = WS_PRESETS[b.dataset.preset];
        render();
      })
    );
    input.value = WS_PRESETS.poem;
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 6. List builder                                                      */
  /* ------------------------------------------------------------------ */

  function initLists(root) {
    const code = $(root, '.wv-ls-code');
    const out = $(root, '.wv-ls-out');
    const kinds = $$(root, '[data-kind]');
    const start = $(root, '[data-opt="start"]');
    const rev = $(root, '[data-opt="reversed"]');
    const type = $(root, '[data-opt="type"]');
    const nest = $(root, '[data-opt="nest"]');
    const olOnly = $$(root, '.wv-ls-ol');
    const note = $(root, '.wv-ls-note');
    let kind = 'ul';

    const hl = (s) => `<mark>${s}</mark>`;

    function render() {
      olOnly.forEach((el) => (el.hidden = kind !== 'ol'));
      nest.closest('label').hidden = kind === 'dl';
      const lines = [];
      const html = [];
      if (kind === 'dl') {
        const pairs = [['HTML', 'Structure'], ['CSS', 'Presentation'], ['JavaScript', 'Behavior']];
        lines.push('&lt;dl&gt;');
        html.push('<dl>');
        pairs.forEach(([t, d]) => {
          lines.push(`  &lt;dt&gt;${t}&lt;/dt&gt;`, `  &lt;dd&gt;${d}&lt;/dd&gt;`);
          html.push(`<dt>${t}</dt><dd>${d}</dd>`);
        });
        lines.push('&lt;/dl&gt;');
        html.push('</dl>');
        note.innerHTML = '<code>&lt;dt&gt;</code> is the term, <code>&lt;dd&gt;</code> its description. No bullets, no numbers: the description is indented.';
      } else {
        const attrs = [];
        const real = [];
        if (kind === 'ol') {
          const n = parseInt(start.value, 10);
          if (n && n !== 1) {
            attrs.push(hl(`start="${n}"`));
            real.push(`start="${n}"`);
          }
          if (rev.checked) {
            attrs.push(hl('reversed'));
            real.push('reversed');
          }
          if (type.value !== '1') {
            attrs.push(hl(`type="${type.value}"`));
            real.push(`type="${type.value}"`);
          }
        }
        const open = (a) => (a.length ? ' ' + a.join(' ') : '');
        lines.push(`&lt;${kind}${open(attrs)}&gt;`);
        html.push(`<${kind}${open(real)}>`);
        ['HTML', 'CSS', 'JavaScript'].forEach((item) => {
          if (item === 'CSS' && nest.checked) {
            lines.push(
              '  &lt;li&gt;CSS',
              `    ${hl('&lt;ul&gt;')}`,
              `      ${hl('&lt;li&gt;Flexbox&lt;/li&gt;')}`,
              `      ${hl('&lt;li&gt;Grid&lt;/li&gt;')}`,
              `    ${hl('&lt;/ul&gt;')}`,
              '  &lt;/li&gt;'
            );
            html.push('<li>CSS<ul><li>Flexbox</li><li>Grid</li></ul></li>');
          } else {
            lines.push(`  &lt;li&gt;${item}&lt;/li&gt;`);
            html.push(`<li>${item}</li>`);
          }
        });
        lines.push(`&lt;/${kind}&gt;`);
        html.push(`</${kind}>`);
        note.innerHTML =
          kind === 'ul'
            ? 'Bullets: the order doesn\'t matter (a shopping list, features, a menu of links).'
            : 'Numbers: the order matters (steps of a recipe, a top 10). The browser counts for you: add an item and the numbers update.';
        if (nest.checked) note.innerHTML += ' The nested list sits <strong>inside</strong> the <code>&lt;li&gt;</code> of "CSS", not between two items.';
      }
      code.innerHTML = lines.join('\n');
      out.innerHTML = html.join('');
      pop(out);
    }

    kinds.forEach((b) =>
      b.addEventListener('click', () => {
        kind = b.dataset.kind;
        kinds.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        render();
      })
    );
    [start, rev, type, nest].forEach((el) => el.addEventListener('input', render));
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 7. Block and inline in a real layout                                 */
  /* ------------------------------------------------------------------ */

  const PIC =
    'data:image/svg+xml,' +
    encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="30"><rect width="48" height="30" rx="4" fill="#f59e0b"/><circle cx="14" cy="11" r="5" fill="#fff7"/><path d="M0 30 18 16l10 8 8-6 12 12z" fill="#b45309"/></svg>');

  const FLOW_CONTENT = {
    h2: 'A heading',
    p: 'A paragraph of text.',
    div: 'A div',
    ul: null,
    span: 'a span',
    strong: 'strong text',
    a: 'a link',
    em: 'em',
    code: 'code',
    img: null,
  };
  const FLOW_START = ['h2', 'span', 'strong', 'p', 'a', 'img', 'em', 'div', 'code', 'span'];

  function initFlow(root) {
    const box = $(root, '.wv-fl-box');
    const width = $(root, '[data-act="width"]');
    const widthOut = $(root, '[data-out="width"]');
    const caption = $(root, '.wv-caption');

    function label(el) {
      const display = getComputedStyle(el).display;
      const block = display !== 'inline';
      el.classList.toggle('is-block', block);
      el.classList.toggle('is-inline', !block);
      el.dataset.label = `<${el.dataset.tag}> ${display}${el.style.display ? ' (CSS)' : ''}`;
    }

    function add(tag, quiet) {
      const el = document.createElement(tag);
      el.dataset.tag = tag;
      el.className = 'wv-fl-el';
      if (tag === 'ul') el.innerHTML = '<li>list item</li><li>list item</li>';
      else if (tag === 'img') {
        el.src = PIC;
        el.alt = 'A small picture';
        el.width = 48;
        el.height = 30;
      } else el.textContent = FLOW_CONTENT[tag];
      if (tag === 'a') el.href = '#';
      if (tag === 'h2') el.setAttribute('role', 'presentation'); // a demo, not a heading of this lesson
      box.appendChild(el);
      if ($$(box, '.wv-fl-el').length > 16) box.firstElementChild.remove();
      label(el);
      if (!quiet) {
        pop(el);
        caption.textContent = el.classList.contains('is-block')
          ? `<${tag}> is a block: it started on a new line and stretched across the whole width.`
          : `<${tag}> is inline: it joined the current line, next to its neighbors, only as wide as its content.`;
      }
    }

    function reset() {
      box.innerHTML = '';
      FLOW_START.forEach((t) => add(t, true));
      caption.textContent = 'Drag the width slider: inline elements wrap like words, block elements always take a whole line.';
    }

    $$(root, '[data-add]').forEach((b) => b.addEventListener('click', () => add(b.dataset.add)));
    $(root, '[data-act="clear"]').addEventListener('click', reset);
    box.addEventListener('click', (e) => {
      const el = e.target.closest('.wv-fl-el');
      if (e.target.closest('a')) e.preventDefault();
      if (!el) return;
      const block = el.classList.contains('is-block');
      el.style.display = el.style.display ? '' : block ? 'inline' : 'block';
      label(el);
      pop(el);
      caption.textContent = el.style.display
        ? `CSS changed <${el.dataset.tag}> to display: ${el.style.display}. The tag and its meaning stay the same, only the layout changes.`
        : `Back to the default: <${el.dataset.tag}> is ${getComputedStyle(el).display} again.`;
    });
    width.addEventListener('input', () => {
      box.style.width = `${width.value}%`;
      widthOut.textContent = `${width.value}%`;
    });
    reset();
  }

  /* ------------------------------------------------------------------ */
  /* 8. id, class and data-* : who gets selected?                          */
  /* ------------------------------------------------------------------ */

  function initSelect(root) {
    const page = $(root, '.wv-sl-page');
    const result = $(root, '.wv-sl-result');
    const dup = $(root, '[data-act="dup"]');
    const hide = $(root, '[data-act="hide"]');
    const els = () => $$(page, '.wv-sl-el');

    function tagOf(el) {
      const attrs = Array.from(el.attributes)
        .filter((a) => a.name !== 'style')
        .map((a) => {
          if (a.name === 'class') {
            const own = a.value.split(' ').filter((c) => c && !c.startsWith('wv-') && !c.startsWith('is-'));
            return own.length ? ` <span class="a">class</span>=<span class="v">"${own.join(' ')}"</span>` : '';
          }
          return a.value === '' ? ` <span class="a">${a.name}</span>` : ` <span class="a">${a.name}</span>=<span class="v">"${esc(a.value)}"</span>`;
        })
        .join('');
      return `&lt;${el.tagName.toLowerCase()}${attrs}&gt;`;
    }

    function labels() {
      els().forEach((el) => {
        $(el, '.wv-sl-tag').innerHTML = tagOf(el);
      });
    }

    function clear() {
      els().forEach((el) => el.classList.remove('is-match', 'is-first'));
    }

    function query(q) {
      clear();
      let found;
      let text;
      if (q === '#top') {
        const all = $$(page, '#top');
        found = all.slice(0, 1);
        text = `<code>document.getElementById("top")</code> → <strong>1 element</strong>: an id is a single, unique name.`;
        if (all.length > 1)
          text += `<br>⚠️ But <strong>${all.length}</strong> elements have <code>id="top"</code>! JavaScript and <code>#top</code> links only find the first one, and the validator reports <em>Duplicate ID "top"</em>.`;
      } else {
        found = $$(page, q).filter((el) => el.classList.contains('wv-sl-el'));
        text = `<code>document.querySelectorAll("${q}")</code> → <strong>${found.length} element${found.length === 1 ? '' : 's'}</strong>`;
        if (q === '.highlight') text += ': a class is a group name, many elements can share it.';
        if (q === '.sale') text += ': an element can have several classes, separated by spaces.';
        if (q === '[data-price]') {
          text += `. JavaScript reads the value: <code>el.dataset.price</code> → <strong>"${found[0] ? found[0].dataset.price : ''}"</strong>`;
        }
        if (q === 'p') text += ': every paragraph, whatever its attributes.';
      }
      found.forEach((el) => {
        el.classList.add('is-match');
        pop(el);
      });
      result.innerHTML = text;
    }

    $$(root, '[data-q]').forEach((b) =>
      b.addEventListener('click', () => {
        $$(root, '[data-q]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        query(b.dataset.q);
      })
    );

    dup.addEventListener('change', () => {
      const target = $(page, '.wv-dup-target');
      if (dup.checked) target.id = 'top';
      else target.removeAttribute('id');
      labels();
      query('#top');
      $$(root, '[data-q]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.q === '#top')));
    });

    hide.addEventListener('change', () => {
      const target = $(page, '.wv-hide-target');
      target.hidden = hide.checked;
      labels();
      result.innerHTML = hide.checked
        ? '<code>hidden</code> is a <strong>boolean attribute</strong>: just writing it means "true". The element is still in the HTML (and in DevTools), but not displayed.'
        : 'Without <code>hidden</code> the paragraph is displayed again.';
    });

    labels();
  }

  /* ------------------------------------------------------------------ */
  /* 9. Character entities                                                */
  /* ------------------------------------------------------------------ */

  const ESC_PRESETS = {
    tags: 'Use <b> for bold & <br> for a new line',
    amp: 'R&D department &copy 2026',
    math: 'if a <b and b> c',
  };

  function initEscape(root) {
    const input = $(root, 'input[type="text"]');
    const rawCode = $(root, '.wv-es-raw-code');
    const frame = $(root, 'iframe');
    const safeCode = $(root, '.wv-es-safe-code');
    const safeOut = $(root, '.wv-es-safe-out');

    function render() {
      const v = input.value;
      rawCode.textContent = v;
      const cs = getComputedStyle(root);
      // The iframe has no allow-scripts: whatever is typed can't run any code
      frame.srcdoc = `<!DOCTYPE html><meta charset="utf-8"><style>body{margin:8px;font:15px/1.5 system-ui,sans-serif;color:${cs.getPropertyValue('--text-primary')};background:${cs.getPropertyValue('--bg-surface')}}</style>${v}`;
      // The code you would write in the file is esc(v); escape it once more to show it as text
      safeCode.innerHTML = esc(esc(v)).replace(/&amp;(lt|gt|amp|quot);/g, '<mark>&amp;$1;</mark>');
      safeOut.textContent = v;
    }

    input.addEventListener('input', render);
    $$(root, '[data-preset]').forEach((b) =>
      b.addEventListener('click', () => {
        input.value = ESC_PRESETS[b.dataset.preset];
        render();
      })
    );
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    input.value = ESC_PRESETS.tags;
    render();

    const nbspWidth = $(root, '[data-act="nbsp"]');
    const boxes = $$(root, '.wv-es-nb');
    const sync = () => boxes.forEach((b) => (b.style.width = `${nbspWidth.value}px`));
    nbspWidth.addEventListener('input', sync);
    sync();
  }

  /* ------------------------------------------------------------------ */
  /* 10. Comments: invisible on the page, visible in the source           */
  /* ------------------------------------------------------------------ */

  function initPeek(root) {
    const btn = $(root, '[data-act="flip"]');
    const card = $(root, '.wv-pe-card');
    btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(on));
      card.classList.toggle('is-source', on);
      btn.textContent = on ? '🖥️ Back to the page' : '🔍 View page source (Ctrl+U)';
      $(root, '.wv-pe-front').setAttribute('aria-hidden', String(on));
      $(root, '.wv-pe-back').setAttribute('aria-hidden', String(!on));
    });
  }

  /* ------------------------------------------------------------------ */
  /* 11. What you wrote vs what the browser built                         */
  /* ------------------------------------------------------------------ */

  const TREE_EXAMPLES = {
    good: {
      code: '<div>\n  <h2>Product</h2>\n  <p>Text with <strong>bold</strong> inside.</p>\n  <ul>\n    <li>One</li>\n    <li>Two</li>\n  </ul>\n</div>',
      note: 'Every element closes inside its parent, so the browser builds exactly what you wrote: boxes inside boxes.',
    },
    overlap: {
      code: '<p>Text with <strong>bold</p></strong>',
      note: 'The tags overlap. The browser closes <strong> together with </p> and throws away the stray </strong>. Here it guessed right, but with more code its guesses often surprise you.',
    },
    pdiv: {
      code: '<p>Intro <div>Box</div> end</p>',
      note: 'A <p> can\'t contain a <div>. The browser closes the paragraph before the div, " end" ends up outside, and the lonely </p> becomes a new, empty paragraph. Your CSS for "p" no longer matches what you expected.',
    },
    li: {
      code: '<ul>\n  <li>One\n  <li>Two\n</ul>',
      note: 'The closing </li> is optional: the browser closes each <li> when the next one starts. This is valid HTML, but writing </li> makes the structure easier to read.',
    },
  };

  function initTree(root) {
    const input = $(root, 'textarea');
    const boxes = $(root, '.wv-tr-boxes');
    const list = $(root, '.wv-tr-list');
    const verdict = $(root, '.wv-tr-verdict');
    const fixed = $(root, '.wv-tr-fixed');
    const btns = $$(root, '[data-example]');
    let current = 'good';
    let timer;

    const norm = (s) => s.replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();

    function pretty(node, depth, out) {
      node.childNodes.forEach((n) => {
        const pad = '  '.repeat(depth);
        if (n.nodeType === 3) {
          const t = n.textContent.replace(/\s+/g, ' ');
          if (t.trim()) out.push(pad + esc(t.trim()));
        } else if (n.nodeType === 1) {
          const tag = n.tagName.toLowerCase();
          const attrs = Array.from(n.attributes).map((a) => ` ${a.name}${a.value ? `="${esc(a.value)}"` : ''}`).join('');
          if (VOID.has(tag)) out.push(`${pad}&lt;${tag}${attrs}&gt;`);
          else if (!n.children.length) out.push(`${pad}&lt;${tag}${attrs}&gt;${esc(n.textContent.replace(/\s+/g, ' ').trim())}&lt;/${tag}&gt;`);
          else {
            out.push(`${pad}&lt;${tag}${attrs}&gt;`);
            pretty(n, depth + 1, out);
            out.push(`${pad}&lt;/${tag}&gt;`);
          }
        }
      });
      return out;
    }

    function render() {
      const doc = new DOMParser().parseFromString(`<!DOCTYPE html><body>${input.value}`, 'text/html');
      const body = doc.body;
      let id = 0;
      const ids = new Map();
      const idOf = (n) => {
        if (!ids.has(n)) ids.set(n, ++id);
        return ids.get(n);
      };

      const box = (n, depth) => {
        if (n.nodeType === 3) {
          const t = n.textContent.replace(/\s+/g, ' ');
          return t.trim() ? `<span class="wv-tr-text">${esc(t.trim())}</span>` : '';
        }
        if (n.nodeType !== 1) return '';
        const tag = n.tagName.toLowerCase();
        const inner = Array.from(n.childNodes).map((c) => box(c, depth + 1)).join('');
        const empty = !inner && !VOID.has(tag) ? ' is-empty' : '';
        return `<div class="wv-tr-box${empty}" style="--d:${depth % 5}" data-id="${idOf(n)}"><span class="wv-tr-tag">${tag}${empty ? ' (empty)' : ''}</span>${inner}</div>`;
      };
      boxes.innerHTML = Array.from(body.childNodes).map((n) => box(n, 0)).join('') || '<p class="wv-muted">Nothing to show.</p>';

      const rows = [];
      const walk = (n, depth) => {
        n.childNodes.forEach((c) => {
          if (c.nodeType === 3) {
            const t = c.textContent.replace(/\s+/g, ' ');
            if (t.trim()) rows.push(`<li style="--lvl:${depth}" class="text">"${esc(t)}"</li>`);
          } else if (c.nodeType === 1) {
            const tag = c.tagName.toLowerCase();
            const empty = !c.childNodes.length && !VOID.has(tag);
            rows.push(`<li style="--lvl:${depth}" data-id="${idOf(c)}"><span class="n">${tag}</span>${empty ? ' <span class="wv-tr-warn">(empty)</span>' : ''}</li>`);
            walk(c, depth + 1);
          }
        });
      };
      rows.push('<li style="--lvl:0" class="root"><span class="n">body</span></li>');
      walk(body, 1);
      list.innerHTML = rows.join('');

      const same = norm(body.innerHTML) === norm(input.value);
      const example = TREE_EXAMPLES[current];
      const note = example && input.value === example.code ? example.note : '';
      verdict.className = `wv-tr-verdict ${same ? 'ok' : 'changed'}`;
      verdict.innerHTML = same
        ? `✅ <strong>The browser built exactly what you wrote.</strong> ${esc(note)}`
        : `⚠️ <strong>The browser changed your code.</strong> ${esc(note || 'Compare your code with the tree: elements were closed or moved by the browser.')}`;
      fixed.hidden = same;
      fixed.innerHTML = same ? '' : `<div class="wv-tr-fixed-label">The browser's version</div><pre>${pretty(body, 0, []).join('\n')}</pre>`;
    }

    function hot(e) {
      const el = e.target.closest('[data-id]');
      const k = el && el.dataset.id;
      $$(root, '[data-id]').forEach((x) => x.classList.toggle('is-hot', x.dataset.id === k));
    }
    [boxes, list].forEach((el) => {
      el.addEventListener('mouseover', hot);
      el.addEventListener('mouseleave', () => $$(root, '.is-hot').forEach((x) => x.classList.remove('is-hot')));
    });

    btns.forEach((b) =>
      b.addEventListener('click', () => {
        current = b.dataset.example;
        btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        input.value = TREE_EXAMPLES[current].code;
        render();
      })
    );
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(render, 250);
    });
    input.value = TREE_EXAMPLES.good.code;
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 12. A pretend validator                                              */
  /* ------------------------------------------------------------------ */

  const VAL_CODE = [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="UTF-8">',
    '  <title>My page</title>',
    '</head>',
    '<body>',
    '  <h1 id="top">Welcome</h1>',
    '  <p>Text with <strong>bold</p></strong>',
    '  <img src="photo.jpg">',
    '  <section id="top">News</section>',
    '  <ul><p>Milk</p></ul>',
    '</body>',
    '</html>',
  ];

  const VAL_ERRORS = [
    {
      line: 9,
      msg: 'End tag “p” seen, but there were open elements. Unclosed element “strong”.',
      why: 'The tags overlap: <strong> must close before </p>.',
      fix: '  <p>Text with <strong>bold</strong></p>',
    },
    {
      line: 10,
      msg: 'An “img” element must have an “alt” attribute, except under certain conditions.',
      why: 'Without alt, a screen reader can only say "image" (or read the file name).',
      fix: '  <img src="photo.jpg" alt="Our team at the office">',
    },
    {
      line: 11,
      msg: 'Duplicate ID “top”.',
      why: 'Line 8 already uses id="top". An id must be unique on the page.',
      fix: '  <section id="news">News</section>',
    },
    {
      line: 12,
      msg: 'Element “p” not allowed as child of element “ul” in this context.',
      why: 'Only <li> may go directly inside <ul> or <ol>.',
      fix: '  <ul><li>Milk</li></ul>',
    },
  ];

  function initValidator(root) {
    const codeEl = $(root, '.wv-vl-code');
    const results = $(root, '.wv-vl-results');
    const run = $(root, '[data-act="validate"]');
    const restore = $(root, '[data-act="restore"]');
    const bar = $(root, '.wv-vl-bar');
    const tools = stageTools(root);
    let code;
    let fixedLines;

    function renderCode() {
      codeEl.innerHTML = code.map((l, i) => `<div class="ln" data-n="${i + 1}"><span class="no">${i + 1}</span><span class="tx">${esc(l) || ' '}</span></div>`).join('');
    }

    function line(n) {
      return $(codeEl, `.ln[data-n="${n}"]`);
    }

    function focusLine(n) {
      $$(codeEl, '.ln').forEach((l) => l.classList.toggle('is-focus', Number(l.dataset.n) === n));
      line(n).scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
    }

    function errorItem(err) {
      const li = document.createElement('li');
      li.className = 'wv-vl-err';
      li.innerHTML = `<button type="button" class="wv-vl-goto"><span class="badge">Error</span> <span class="where">Line ${err.line}</span> ${esc(err.msg)}</button>
        <div class="why">${esc(err.why)}</div>
        <button type="button" class="wv-btn wv-vl-fix">🔧 Fix it</button>`;
      $(li, '.wv-vl-goto').addEventListener('click', () => focusLine(err.line));
      $(li, '.wv-vl-fix').addEventListener('click', () => {
        code[err.line - 1] = err.fix;
        fixedLines.add(err.line);
        renderCode();
        line(err.line).classList.add('is-fixed');
        li.classList.add('is-done');
        $(li, '.wv-vl-fix').disabled = true;
        $(li, '.wv-vl-fix').textContent = '✓ Fixed: run the validator again';
      });
      return li;
    }

    async function validate() {
      tools.cancel();
      const my = tools;
      run.disabled = true;
      results.innerHTML = '';
      renderCode();
      const lines = $$(codeEl, '.ln');
      bar.classList.add('is-on');
      try {
        for (const l of lines) {
          const n = Number(l.dataset.n);
          bar.style.transform = `translateY(${l.offsetTop}px)`;
          l.classList.add('is-scanned');
          const err = VAL_ERRORS.find((e) => e.line === n && !fixedLines.has(n));
          if (err) {
            l.classList.add('is-error');
            results.appendChild(errorItem(err));
          }
          await my.wait(reduced() ? 0 : 110);
        }
      } catch (e) {
        return;
      } finally {
        bar.classList.remove('is-on');
        run.disabled = false;
      }
      const left = VAL_ERRORS.filter((e) => !fixedLines.has(e.line)).length;
      const summary = document.createElement('li');
      summary.className = `wv-vl-summary ${left ? 'bad' : 'ok'}`;
      summary.innerHTML = left
        ? `${left} error${left === 1 ? '' : 's'} found. The page still "works" in the browser: that is exactly why you need a validator. Click a message to see its line, then fix it.`
        : '✅ Document checking completed. No errors or warnings to show.';
      results.appendChild(summary);
    }

    function reset() {
      tools.cancel();
      code = VAL_CODE.slice();
      fixedLines = new Set();
      renderCode();
      results.innerHTML = '<li class="wv-vl-summary">Press <strong>Check</strong> to validate this page.</li>';
      bar.classList.remove('is-on');
      run.disabled = false;
    }

    run.addEventListener('click', validate);
    restore.addEventListener('click', reset);
    reset();
  }

  Visuals.register({
    doc: initDoc,
    parse: initParse,
    outline: initOutline,
    meaning: initMeaning,
    ws: initWs,
    lists: initLists,
    flow: initFlow,
    select: initSelect,
    escape: initEscape,
    peek: initPeek,
    tree: initTree,
    validator: initValidator,
  });
})();
