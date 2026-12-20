/**
 * Debugging & Practical Algorithmic Thinking — Interactive Visuals
 *
 * Widgets (data-wv="…"):
 *   debuggerLab   – Simulated Chrome DevTools Breakpoint & Scope Stepper
 *   stackTrace    – Interactive Stack Trace Detective
 *   bigORace      – Live Big-O Complexity Visualizer (O(1) vs O(log n) vs O(n) vs O(n²))
 *   recursionTree – Nested Comment / DOM Tree Recursion Visualizer
 */
(() => {
  'use strict';

  const { STOP, wait, $, $$, esc, pop, stepper } = window.Visuals;

  /* ======================================================================== */
  /* 1. Chrome DevTools Breakpoint & Scope Inspector                          */
  /* ======================================================================== */

  function initDebuggerLab(root) {
    const lines = $$(root, '[data-dbg-line]');
    const varsEl = $(root, '[data-dbg-vars]');
    const stackEl = $(root, '[data-dbg-stack]');
    const fixChk = $(root, '[data-dbg-fix]');
    const caption = $(root, '.wv-caption');
    let token = 0;

    const fakeTools = {
      cancel() { token++; },
      async wait(ms) {
        const my = token;
        await wait(root, ms);
        if (my !== token) throw STOP;
      },
    };

    const buggyStates = [
      {
        line: 0,
        vars: [['prices', '[20, 30]'], ['couponInput', '"10" (String!)']],
        changed: ['prices', 'couponInput'],
        stack: ['applyCheckout() — line 1'],
        msg: '<strong>Paused at Breakpoint (Line 1):</strong> Notice <code>couponInput</code> came from an HTML <code>&lt;input&gt;</code>, so its value is the <em>string</em> <code>"10"</code>, not the number <code>10</code>!',
      },
      {
        line: 1,
        vars: [['prices', '[20, 30]'], ['couponInput', '"10"'], ['subtotal', '50']],
        changed: ['subtotal'],
        stack: ['applyCheckout() — line 2'],
        msg: '<strong>Step Over (Line 2):</strong> <code>subtotal</code> calculated cleanly as <code>50</code>.',
      },
      {
        line: 2,
        bug: true,
        vars: [['subtotal', '50'], ['couponInput', '"10"'], ['withFee', '"5010" (BUG!)']],
        changed: [],
        bad: ['withFee'],
        stack: ['applyCheckout() — line 3'],
        msg: '<strong>Bug Caught Instantly!</strong> On Line 3, <code>subtotal + couponInput</code> did string concatenation (<code>50 + "10" === "5010"</code>) instead of numeric addition! Check <strong>Apply Number() Fix</strong> above and replay.',
      },
    ];

    const fixedStates = [
      {
        line: 0,
        vars: [['prices', '[20, 30]'], ['couponInput', '"10" (String)']],
        changed: ['prices', 'couponInput'],
        stack: ['applyCheckout() — line 1'],
        msg: '<strong>Paused at Breakpoint (Line 1):</strong> Raw input arrives as string <code>"10"</code>.',
      },
      {
        line: 1,
        vars: [['prices', '[20, 30]'], ['subtotal', '50'], ['fee', '10 (Number ✓)']],
        changed: ['subtotal', 'fee'],
        stack: ['applyCheckout() — line 2'],
        msg: '<strong>Step Over (Line 2):</strong> Converting <code>Number(couponInput)</code> turns <code>"10"</code> into real number <code>10</code>.',
      },
      {
        line: 2,
        vars: [['subtotal', '50'], ['fee', '10'], ['withFee', '60 (Correct ✓)']],
        changed: ['withFee'],
        stack: ['applyCheckout() — line 3'],
        msg: '<strong>Verified!</strong> <code>50 + 10 === 60</code>. Setting one breakpoint beat guessing with 10 random edits!',
      },
    ];

    function renderState(st) {
      lines.forEach((el, idx) => {
        el.classList.toggle('is-paused', idx === st.line && !st.bug);
        el.classList.toggle('is-bug', idx === st.line && !!st.bug);
      });
      varsEl.innerHTML = st.vars.map(([k, v]) => {
        const isBad = st.bad && st.bad.includes(k);
        const isChg = st.changed && st.changed.includes(k);
        return `<div class="wv-dbg-var ${isBad ? 'is-bad' : isChg ? 'is-changed' : ''}"><span>${esc(k)}</span><span>${esc(v)}</span></div>`;
      }).join('');
      stackEl.innerHTML = st.stack.map((f) => `<div class="wv-dbg-var"><span>${esc(f)}</span></div>`).join('');
      caption.innerHTML = st.msg;
    }

    const steps = [0, 1, 2].map((idx) => async () => {
      const list = fixChk && fixChk.checked ? fixedStates : buggyStates;
      renderState(list[idx]);
      await fakeTools.wait(350);
    });

    stepper(root, steps, fakeTools, () => {
      lines.forEach((el) => el.classList.remove('is-paused', 'is-bug'));
      varsEl.innerHTML = '<div class="wv-dbg-var" style="color:var(--text-muted)"><span>(not paused)</span><span>—</span></div>';
      stackEl.innerHTML = '<div class="wv-dbg-var" style="color:var(--text-muted)"><span>(idle)</span></div>';
      caption.innerHTML = 'Press <strong>Play</strong> or <strong>Next step (Step Over)</strong> to pause at the red breakpoint and inspect live Scope variables.';
    });

    if (fixChk) {
      fixChk.addEventListener('change', () => {
        const line3 = $(root, '[data-dbg-line="2"] .code');
        if (line3) {
          line3.textContent = fixChk.checked
            ? '  const withFee = subtotal + Number(couponInput); // fixed!'
            : '  const withFee = subtotal + couponInput; // bug hides here';
        }
        const rst = $(root, '[data-act="reset"]');
        if (rst) rst.click();
      });
    }
  }

  /* ======================================================================== */
  /* 2. Interactive Stack Trace Detective                                     */
  /* ======================================================================== */

  const ST_INFO = {
    err: '<strong>1. Error Type &amp; Message:</strong> Tells you <em>what</em> went wrong. <code>TypeError: Cannot read properties of undefined</code> means the value to the left of <code>.toUpperCase()</code> was <code>undefined</code>!',
    f1:  '<strong>2. Top Frame (Crash Site — Start Here!):</strong> The crash happened inside <code>formatName()</code> in file <code>profile.js</code>, <strong>Line 18, Column 24</strong>. Always open the top frame in <em>your own code</em> first.',
    f2:  '<strong>3. Caller Frame:</strong> <code>renderHeader()</code> in <code>app.js:42</code> called <code>formatName(user.name)</code> — check if <code>user</code> was still loading or missing <code>name</code>!',
    f3:  '<strong>4. Entry Point (Bottom Frame):</strong> <code>initPage()</code> in <code>main.js:9</code> started the whole call chain when the page loaded.',
  };

  function initStackTrace(root) {
    const btns = $$(root, '[data-st]');
    const detail = $(root, '.wv-fd-detail');

    function select(key) {
      btns.forEach((b) => b.classList.toggle('is-active', b.dataset.st === key));
      detail.innerHTML = ST_INFO[key] || ST_INFO.err;
      pop(detail);
    }

    btns.forEach((b) => b.addEventListener('click', () => select(b.dataset.st)));
    select('err');
  }

  /* ======================================================================== */
  /* 3. Big-O Complexity Visualizer                                           */
  /* ======================================================================== */

  const N_STEPS = [10, 50, 200, 1000, 10000];

  function initBigORace(root) {
    const slider = $(root, '[data-bigo-slider]');
    const nOut = $(root, '[data-bigo-n]');
    const opsEls = {
      o1:   $(root, '[data-ops="o1"]'),
      olog: $(root, '[data-ops="olog"]'),
      on:   $(root, '[data-ops="on"]'),
      on2:  $(root, '[data-ops="on2"]'),
    };
    const bars = {
      o1:   $(root, '[data-bar="o1"]'),
      olog: $(root, '[data-bar="olog"]'),
      on:   $(root, '[data-bar="on"]'),
      on2:  $(root, '[data-bar="on2"]'),
    };
    const caption = $(root, '.wv-caption');

    function fmt(num) {
      return num.toLocaleString('en-US');
    }

    function update() {
      const n = N_STEPS[Number(slider.value)] || 1000;
      const o1 = 1;
      const olog = Math.max(1, Math.ceil(Math.log2(n)));
      const on = n;
      const on2 = n * n;

      nOut.textContent = `N = ${fmt(n)} items`;
      opsEls.o1.textContent   = `${fmt(o1)} op`;
      opsEls.olog.textContent = `~${fmt(olog)} ops`;
      opsEls.on.textContent   = `${fmt(on)} ops`;
      opsEls.on2.textContent  = `${fmt(on2)} ops`;

      // Log-scaled visual width so O(1) vs O(n²) stays readable across 8 orders of magnitude
      const maxLog = Math.log10(10000 * 10000);
      const pct = (v) => Math.max(2, Math.min(100, (Math.log10(Math.max(1, v)) / maxLog) * 100));
      bars.o1.style.width   = '3%';
      bars.olog.style.width = `${pct(olog)}%`;
      bars.on.style.width   = `${pct(on)}%`;
      bars.on2.style.width  = `${pct(on2)}%`;

      if (n >= 10000) {
        caption.innerHTML = '<strong>At N = 10,000:</strong> A nested <code>O(n²)</code> loop runs <strong>100 MILLION</strong> operations (freezing a browser tab for seconds!), while a <code>Set</code> / <code>Map</code> lookup takes <strong>1 operation</strong>.';
      } else if (n >= 1000) {
        caption.innerHTML = '<strong>At N = 1,000:</strong> <code>O(n²)</code> already hits <strong>1,000,000 ops</strong> — noticeable lag on mobile phones, while <code>O(n)</code> finishes in under 1ms.';
      } else {
        caption.innerHTML = `<strong>At N = ${n}:</strong> Small lists hide slow algorithms! Drag the slider up to <code>10,000</code> to see why Big-O matters in production.`;
      }
    }

    slider.addEventListener('input', update);
    update();
  }

  /* ======================================================================== */
  /* 4. Nested Comment Tree Recursion Visualizer                              */
  /* ======================================================================== */

  function initRecursionTree(root) {
    const nodes = $$(root, '[data-rec]');
    const stackEl = $(root, '[data-rec-stack]');
    const caption = $(root, '.wv-caption');
    let token = 0;

    const fakeTools = {
      cancel() { token++; },
      async wait(ms) {
        const my = token;
        await wait(root, ms);
        if (my !== token) throw STOP;
      },
    };

    const frames = [
      { active: 'root', done: {}, stack: ['count(Post #1)'], msg: '<strong>Enter Root:</strong> Start counting <code>Post #1</code> (1 + sum of its replies).' },
      { active: 'c1',   done: {}, stack: ['count(Reply A)', 'count(Post #1)'], msg: '<strong>Dive into Reply A:</strong> Has 1 child reply, so pause <code>Reply A</code> and recurse deeper.' },
      { active: 'c1a',  done: { c1a: '1' }, stack: ['count(Reply A.1) → 1', 'count(Reply A)', 'count(Post #1)'], msg: '<strong>Base Case Hit!</strong> <code>Reply A.1</code> has 0 children (<code>replies: []</code>) → returns <strong>1</strong> immediately.' },
      { active: 'c1',   done: { c1a: '1', c1: '2' }, stack: ['count(Reply A) → 1+1 = 2', 'count(Post #1)'], msg: '<strong>Unwind to Reply A:</strong> Combines itself (1) + child (1) = returns <strong>2</strong> to Root.' },
      { active: 'c2',   done: { c1a: '1', c1: '2', c2: '1' }, stack: ['count(Reply B) → 1', 'count(Post #1)'], msg: '<strong>Base Case Hit!</strong> <code>Reply B</code> has 0 children → returns <strong>1</strong> immediately.' },
      { active: 'root', done: { c1a: '1', c1: '2', c2: '1', root: '4' }, stack: ['count(Post #1) → 1+2+1 = 4 ✓'], msg: '<strong>Complete!</strong> Root sums <code>1 + 2 + 1 = 4</code> total comments—no matter how deeply nested the replies go!' },
    ];

    const steps = frames.map((f) => async () => {
      nodes.forEach((n) => {
        const k = n.dataset.rec;
        n.classList.toggle('is-active', k === f.active);
        n.classList.toggle('is-done', Boolean(f.done[k]));
        const b = n.querySelector('.wv-rec-badge');
        b.textContent = f.done[k] ? `returned ${f.done[k]}` : (k === f.active ? 'visiting…' : 'waiting');
      });
      stackEl.innerHTML = f.stack.map((s) => `<div class="wv-sh-slot">${esc(s)}</div>`).join('');
      caption.innerHTML = f.msg;
      await fakeTools.wait(350);
    });

    stepper(root, steps, fakeTools, () => {
      nodes.forEach((n) => {
        n.classList.remove('is-active', 'is-done');
        n.querySelector('.wv-rec-badge').textContent = 'waiting';
      });
      stackEl.innerHTML = '<div style="color:var(--text-muted);font-size:0.78rem">(empty Call Stack)</div>';
      caption.innerHTML = 'Press <strong>Play</strong> or <strong>Next step</strong> to trace how recursion visits a nested tree and bubbles totals back up.';
    });
  }

  Visuals.register({
    debuggerLab: initDebuggerLab,
    stackTrace: initStackTrace,
    bigORace: initBigORace,
    recursionTree: initRecursionTree,
  });
})();
