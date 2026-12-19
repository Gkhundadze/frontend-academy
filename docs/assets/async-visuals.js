/**
 * Asynchronous JavaScript: interactive animations & illustrations.
 *
 * Widgets (data-wv="…"), wired up by Visuals.register() at the end:
 *   blocking    – single-threaded blocking vs non-blocking UI (try clicking!)
 *   eventloop   – Call Stack, Web APIs, Microtask Queue, Task Queue & Event Loop
 *   hell        – Callback Hell vs Promise Chain vs async/await execution & error flow
 *   promise     – interactive Promise state machine (Pending → Fulfilled / Rejected → Finally)
 *   awaitflow   – what `await` really does: suspends the function without freezing the thread
 *   combinators – live race track comparing Promise.all / race / allSettled / any
 *   waterfall   – Sequential vs Parallel (and Hybrid) network waterfall comparison
 *   retry       – retry loop with exponential backoff (1s → 2s → 4s)
 *
 * Shared helpers come from visuals.js (window.Visuals).
 */
(() => {
  'use strict';

  const {
    STOP, reduced, wait, speedOf, addSpeed, $, $$, esc, pop,
    stageTools, setActive, setLine, clearLines, moveAlong,
  } = window.Visuals;

  /** Runs an async animation and ignores STOP thrown on reset/cancel. */
  async function guarded(fn) {
    try {
      await fn();
    } catch (e) {
      if (e !== STOP) throw e;
    }
  }

  /** Animates a progress value from 0 to 1 over `durationMs` (dynamically honoring speed slider). */
  function tween(root, durationMs, onProgress, isStale) {
    if (reduced() || durationMs <= 0) {
      if (!isStale()) onProgress(1);
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      let elapsed = 0;
      let last = performance.now();
      const step = (now) => {
        if (isStale()) {
          resolve();
          return;
        }
        const dt = Math.min(now - last, 100);
        last = now;
        elapsed += dt * speedOf(root);
        const t = Math.min(elapsed / durationMs, 1);
        onProgress(t);
        if (t < 1) requestAnimationFrame(step);
        else resolve();
      };
      onProgress(0);
      requestAnimationFrame(step);
    });
  }

  /** Renders syntax-colored clickable/highlightable code lines into a container. */
  function renderCodeLines(container, lines) {
    container.innerHTML = lines
      .map((line, idx) => {
        const depthAttr = line.depth ? ` data-depth="${line.depth}"` : '';
        return `<div class="wv-as-ln" data-line="${idx + 1}"${depthAttr}><span class="num">${idx + 1}</span><span>${line.html}</span></div>`;
      })
      .join('');
  }

  function highlightLines(container, activeNums = [], cls = 'is-active') {
    $$(container, '.wv-as-ln').forEach((el) => {
      el.classList.remove('is-active', 'is-paused', 'is-error', 'is-done', 'is-dim');
      const n = Number(el.dataset.line);
      if (activeNums.includes(n)) el.classList.add(cls);
    });
  }

  function appendLog(box, text, kind = '') {
    const div = document.createElement('div');
    div.className = 'wv-as-log' + (kind ? ' ' + kind : '');
    div.textContent = text;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  /* ======================================================================== */
  /* 1. Blocking vs Non-Blocking UI ("The Frozen Browser")                     */
  /* ======================================================================== */

  function initBlocking(root) {
    addSpeed(root);
    const btnSync = $(root, '[data-act="sync"]');
    const btnAsync = $(root, '[data-act="async"]');
    const btnReset = $(root, '[data-act="reset"]');
    const btnLike = $(root, '[data-act="like"]');
    const likeCountEl = $(root, '[data-like-count]');
    const fpsPill = $(root, '[data-fps]');
    const browserBody = $(root, '.wv-blk-body');
    const spinnerArc = $(root, '.wv-blk-spinner');
    const mainTrack = $(root, '[data-track="main"]');
    const mainBar = $(root, '[data-bar="main"]');
    const mainLbl = $(root, '[data-lbl="main"]');
    const bgBar = $(root, '[data-bar="bg"]');
    const bgLbl = $(root, '[data-lbl="bg"]');
    const eventsEl = $(root, '.wv-blk-events');
    const queueNote = $(root, '.wv-blk-queue-note');
    const caption = $(root, '.wv-caption');

    let token = 0;
    let frozen = false;
    let visible = true;
    let likes = 0;
    let queuedClicks = 0;
    let angle = 0;
    let lastRaf = performance.now();

    if (typeof IntersectionObserver !== 'undefined') {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
      }, { threshold: 0.05 }).observe(root);
    }

    function spinLoop(now) {
      const dt = Math.min(now - lastRaf, 80);
      lastRaf = now;
      if (visible && !document.hidden && !frozen && !reduced()) {
        angle = (angle + dt * 0.22 * speedOf(root)) % 360;
        spinnerArc.style.transform = `rotate(${angle.toFixed(1)}deg)`;
      }
      requestAnimationFrame(spinLoop);
    }
    requestAnimationFrame(spinLoop);

    function pushChip(text, cls) {
      const span = document.createElement('span');
      span.className = 'wv-blk-chip' + (cls ? ' ' + cls : '');
      span.textContent = text;
      eventsEl.appendChild(span);
      while (eventsEl.children.length > 7) eventsEl.firstElementChild.remove();
    }

    function setFps(isBlocked) {
      fpsPill.className = 'wv-as-pill ' + (isBlocked ? 'err' : 'ok');
      fpsPill.innerHTML = isBlocked
        ? '<fa-icon name="stop"></fa-icon> 0 FPS · Frozen'
        : '● 60 FPS · Responsive';
    }

    function reset(clearLikes = false) {
      token++;
      frozen = false;
      queuedClicks = 0;
      if (clearLikes) {
        likes = 0;
        likeCountEl.textContent = '0';
      }
      browserBody.classList.remove('is-frozen');
      btnLike.classList.remove('is-stuck');
      mainTrack.classList.remove('is-blocked');
      mainBar.style.width = '0%';
      bgBar.style.width = '0%';
      mainLbl.textContent = 'Idle — ready for clicks, animations & events';
      bgLbl.textContent = 'Empty';
      eventsEl.innerHTML = '<span class="wv-muted">Click the <fa-icon name="heart"></fa-icon> button while a task runs…</span>';
      queueNote.className = 'wv-blk-queue-note';
      queueNote.innerHTML = 'Try clicking <fa-icon name="heart"></fa-icon> while each task is running.';
      setFps(false);
      btnSync.disabled = false;
      btnAsync.disabled = false;
      caption.innerHTML = 'Start either task, then <strong>rapidly click the <fa-icon name="heart"></fa-icon> button</strong> on the right to feel the difference between blocking and non-blocking JavaScript.';
    }

    btnLike.addEventListener('click', () => {
      if (frozen) {
        queuedClicks++;
        pushChip(`click #${queuedClicks} (queued)`, 'queued');
        queueNote.className = 'wv-blk-queue-note is-warn';
        queueNote.textContent = `${queuedClicks} click${queuedClicks > 1 ? 's' : ''} stuck in queue until main thread unblocks!`;
        return;
      }
      likes++;
      likeCountEl.textContent = String(likes);
      btnLike.classList.remove('is-pop');
      void btnLike.offsetWidth;
      btnLike.classList.add('is-pop');
      pushChip('click → handled ✓', 'ok');
    });

    btnSync.addEventListener('click', () => {
      const my = ++token;
      const stale = () => my !== token;
      queuedClicks = 0;
      eventsEl.innerHTML = '';
      btnSync.disabled = true;
      btnAsync.disabled = true;

      frozen = true;
      browserBody.classList.add('is-frozen');
      btnLike.classList.add('is-stuck');
      mainTrack.classList.add('is-blocked');
      bgBar.style.width = '0%';
      bgLbl.textContent = 'Unused (all work is on Main Thread)';
      setFps(true);
      queueNote.className = 'wv-blk-queue-note is-warn';
      queueNote.innerHTML = 'Main thread is trapped in while() — click <fa-icon name="heart"></fa-icon> now!';
      caption.innerHTML = '<strong>Synchronous blocking:</strong> <code>slowOperation()</code> hogs the single JavaScript thread. The spinner freezes and your clicks sit unhandled in the queue.';

      guarded(async () => {
        await tween(root, 2600, (t) => {
          mainBar.style.width = `${(t * 100).toFixed(1)}%`;
          mainLbl.textContent = `while (Date.now() - start < 2600) {}  ${Math.round(t * 2600)} ms`;
        }, stale);
        if (stale()) return;

        frozen = false;
        browserBody.classList.remove('is-frozen');
        btnLike.classList.remove('is-stuck');
        mainTrack.classList.remove('is-blocked');
        setFps(false);
        mainLbl.textContent = 'Done! Thread finally free.';

        if (queuedClicks > 0) {
          const burst = queuedClicks;
          likes += burst;
          likeCountEl.textContent = String(likes);
          btnLike.classList.remove('is-pop');
          void btnLike.offsetWidth;
          btnLike.classList.add('is-pop');
          pushChip(`flushed ${burst} queued click${burst > 1 ? 's' : ''}!`, 'ok');
          queueNote.className = 'wv-blk-queue-note';
          queueNote.textContent = `Unfrozen! ${burst} delayed click${burst > 1 ? 's' : ''} fired all at once.`;
          caption.innerHTML = `<strong>That freeze is why blocking hurts UX:</strong> ${burst} click${burst > 1 ? 's' : ''} had to wait the entire 2.6 s before the browser could even paint or respond.`;
        } else {
          queueNote.className = 'wv-blk-queue-note';
          queueNote.innerHTML = 'Try clicking <fa-icon name="heart"></fa-icon> while it runs to see clicks get queued!';
          caption.innerHTML = '<strong>Synchronous task finished.</strong> Try running it again and clicking <fa-icon name="heart"></fa-icon> mid-way to see the UI freeze.';
        }
        btnSync.disabled = false;
        btnAsync.disabled = false;
      });
    });

    btnAsync.addEventListener('click', () => {
      const my = ++token;
      const stale = () => my !== token;
      frozen = false;
      browserBody.classList.remove('is-frozen');
      btnLike.classList.remove('is-stuck');
      mainTrack.classList.remove('is-blocked');
      eventsEl.innerHTML = '';
      btnSync.disabled = true;
      btnAsync.disabled = true;
      setFps(false);

      mainBar.style.width = '0%';
      mainLbl.innerHTML = 'Free! Handling spinner &amp; <fa-icon name="heart"></fa-icon> clicks normally';
      queueNote.className = 'wv-blk-queue-note';
      queueNote.innerHTML = 'Click <fa-icon name="heart"></fa-icon> right now — it responds instantly!';
      pushChip('setTimeout(cb, 2600) → offloaded', '');
      caption.innerHTML = '<strong>Asynchronous non-blocking:</strong> <code>setTimeout</code> hands the timer to the browser\'s <strong>Web APIs</strong>. The Main Thread stays free — keep clicking <fa-icon name="heart"></fa-icon>!';

      guarded(async () => {
        await tween(root, 2600, (t) => {
          bgBar.style.width = `${(t * 100).toFixed(1)}%`;
          bgLbl.textContent = `Timer running in background… ${Math.round(t * 2600)} / 2600 ms`;
        }, stale);
        if (stale()) return;

        bgLbl.textContent = 'Timer done → callback sent to Main Thread';
        mainLbl.textContent = 'Running callback: console.log("Done!")';
        pushChip('callback() → "Done!" ✓', 'ok');
        pop(mainTrack);
        caption.innerHTML = '<strong>Smooth from start to finish!</strong> The background timer waited 2.6 s without dropping a single frame, then ran the callback when ready.';
        btnSync.disabled = false;
        btnAsync.disabled = false;
      });
    });

    btnReset.addEventListener('click', () => reset(true));
    reset(true);
  }

  /* ======================================================================== */
  /* 2. Event Loop Simulator                                                   */
  /* ======================================================================== */

  const EL_SCENARIOS = {
    timeout0: {
      code: [
        { html: `<span class="fn">console</span>.<span class="fn">log</span>(<span class="str">'First'</span>);` },
        { html: `<span class="fn">setTimeout</span>(() =&gt; {` },
        { html: `  <span class="fn">console</span>.<span class="fn">log</span>(<span class="str">'Second'</span>);` },
        { html: `}, <span class="num-lit">0</span>);` },
        { html: `<span class="fn">console</span>.<span class="fn">log</span>(<span class="str">'Third'</span>);` },
      ],
      stepLabels: [
        'Push <code>console.log(\'First\')</code> → prints immediately',
        'Call <code>setTimeout(cb, 0)</code> → hands timer to Web APIs',
        'Timer (0 ms) finishes → callback enters the <strong>Task Queue</strong>',
        'Run <code>console.log(\'Third\')</code> while Call Stack is still busy',
        'Call Stack is empty! Event Loop moves callback to Call Stack',
        'Callback prints <code>\'Second\'</code> and finishes',
      ],
      buildSteps(ctx) {
        return [
          async () => {
            ctx.line([1]);
            ctx.active(['stack']);
            ctx.pushStack('console.log("First")');
            ctx.say('<strong>Step 1:</strong> Synchronous line 1 is pushed onto the <strong>Call Stack</strong> and runs immediately.');
            await ctx.tools.wait(500);
            ctx.log('First');
            await ctx.tools.wait(350);
            ctx.popStack();
          },
          async () => {
            ctx.line([2, 3, 4]);
            ctx.active(['stack', 'apis']);
            ctx.pushStack('setTimeout(cb, 0)');
            ctx.say('<strong>Step 2:</strong> <code>setTimeout</code> is a browser Web API. JavaScript registers the 0 ms timer in <strong>Web APIs</strong> and pops <code>setTimeout</code> right off the stack.');
            await ctx.tools.packet('stack', 'apis', 'timer(0ms)', 'info');
            ctx.addApi('cb', 'Timer 0ms');
            ctx.popStack();
          },
          async () => {
            ctx.line([2, 3, 4]);
            ctx.active(['apis', 'macro']);
            ctx.say('<strong>Step 3:</strong> Even with <code>0 ms</code>, the callback does <strong>not</strong> jump onto the Call Stack — it waits in the <strong>Task (Macrotask) Queue</strong>.');
            await ctx.tools.packet('apis', 'macro', '() => log("Second")', 'warn');
            ctx.removeApi('cb');
            ctx.enqueueMacro('cb', '() => log("Second")');
          },
          async () => {
            ctx.line([5]);
            ctx.active(['stack']);
            ctx.pushStack('console.log("Third")');
            ctx.say('<strong>Step 4:</strong> The main script continues to line 5 and prints <code>"Third"</code> <em>before</em> the queued timer callback can run!');
            await ctx.tools.wait(500);
            ctx.log('Third');
            await ctx.tools.wait(350);
            ctx.popStack();
          },
          async () => {
            ctx.line([]);
            ctx.rotor(true, 'Call Stack is empty! Microtasks empty → pulling next Task…');
            ctx.active(['macro', 'stack']);
            ctx.say('<strong>Step 5:</strong> Now the Call Stack is empty. The <strong>Event Loop</strong> checks Microtasks (empty), then dequeues our callback from the Task Queue.');
            await ctx.tools.wait(450);
            ctx.dequeueMacro('cb');
            await ctx.tools.packet('macro', 'stack', '() => log("Second")', 'warn');
            ctx.pushStack('cb()');
            ctx.rotor(false, 'Event Loop: watching Call Stack…');
          },
          async () => {
            ctx.line([3]);
            ctx.active(['stack']);
            ctx.pushStack('console.log("Second")');
            ctx.say('<strong>Step 6:</strong> The callback runs and prints <code>"Second"</code>. Final order: <strong>First → Third → Second</strong>!');
            await ctx.tools.wait(450);
            ctx.log('Second', 'ok');
            await ctx.tools.wait(350);
            ctx.popStack();
            ctx.popStack();
            ctx.active([]);
          },
        ];
      },
    },
    micro: {
      code: [
        { html: `<span class="fn">console</span>.<span class="fn">log</span>(<span class="str">'1. Sync start'</span>);` },
        { html: `<span class="fn">setTimeout</span>(() =&gt; {` },
        { html: `  <span class="fn">console</span>.<span class="fn">log</span>(<span class="str">'4. setTimeout'</span>);` },
        { html: `}, <span class="num-lit">0</span>);` },
        { html: `<span class="fn">Promise</span>.<span class="fn">resolve</span>().<span class="fn">then</span>(() =&gt; {` },
        { html: `  <span class="fn">console</span>.<span class="fn">log</span>(<span class="str">'3. Promise'</span>);` },
        { html: `});` },
        { html: `<span class="fn">console</span>.<span class="fn">log</span>(<span class="str">'2. Sync end'</span>);` },
      ],
      stepLabels: [
        'Run synchronous <code>console.log(\'1. Sync start\')</code>',
        '<code>setTimeout(..., 0)</code> registers timer → enters <strong>Task Queue</strong>',
        '<code>Promise.resolve().then(...)</code> enters high-priority <strong>Microtask Queue</strong>',
        'Run synchronous <code>console.log(\'2. Sync end\')</code>',
        'Stack empty! Event Loop drains <strong>Microtask Queue FIRST</strong> (<code>3. Promise</code>)',
        'Microtasks empty → Event Loop pulls <strong>Task Queue</strong> (<code>4. setTimeout</code>)',
      ],
      buildSteps(ctx) {
        return [
          async () => {
            ctx.line([1]);
            ctx.active(['stack']);
            ctx.pushStack('log("1. Sync start")');
            ctx.say('<strong>Step 1:</strong> Synchronous code runs first on the Call Stack.');
            await ctx.tools.wait(450);
            ctx.log('1. Sync start');
            await ctx.tools.wait(300);
            ctx.popStack();
          },
          async () => {
            ctx.line([2, 3, 4]);
            ctx.active(['stack', 'apis', 'macro']);
            ctx.pushStack('setTimeout(cb, 0)');
            ctx.say('<strong>Step 2:</strong> <code>setTimeout</code> schedules a callback in the <strong>Task (Macrotask) Queue</strong>.');
            await ctx.tools.packet('stack', 'apis', 'timer(0ms)', 'info');
            ctx.addApi('t1', 'Timer 0ms');
            ctx.popStack();
            await ctx.tools.packet('apis', 'macro', 'log("4. setTimeout")', 'warn');
            ctx.removeApi('t1');
            ctx.enqueueMacro('t1', 'log("4. setTimeout")');
          },
          async () => {
            ctx.line([5, 6, 7]);
            ctx.active(['stack', 'micro']);
            ctx.pushStack('Promise.resolve().then(cb)');
            ctx.say('<strong>Step 3:</strong> Resolved Promise callbacks go into the <strong>Microtask Queue</strong> — the VIP lane with higher priority than <code>setTimeout</code>!');
            await ctx.tools.packet('stack', 'micro', 'log("3. Promise")', '');
            ctx.enqueueMicro('p1', 'log("3. Promise")');
            ctx.popStack();
          },
          async () => {
            ctx.line([8]);
            ctx.active(['stack']);
            ctx.pushStack('log("2. Sync end")');
            ctx.say('<strong>Step 4:</strong> The remaining synchronous line finishes before <em>any</em> queue is checked.');
            await ctx.tools.wait(450);
            ctx.log('2. Sync end');
            await ctx.tools.wait(300);
            ctx.popStack();
          },
          async () => {
            ctx.line([6]);
            ctx.rotor(true, 'Stack empty! Checking Microtask Queue FIRST (VIP priority)…');
            ctx.active(['micro', 'stack']);
            ctx.say('<strong>Step 5:</strong> Call Stack is empty! The Event Loop <strong>always</strong> empties the Microtask Queue before taking a single Macrotask.');
            await ctx.tools.wait(450);
            ctx.dequeueMicro('p1');
            await ctx.tools.packet('micro', 'stack', 'log("3. Promise")', '');
            ctx.pushStack('then() → log("3. Promise")');
            await ctx.tools.wait(450);
            ctx.log('3. Promise', 'ok');
            ctx.popStack();
            ctx.rotor(false, 'Microtask Queue empty → ready for Task Queue');
          },
          async () => {
            ctx.line([3]);
            ctx.rotor(true, 'Microtasks done! Pulling next Task from Task Queue…');
            ctx.active(['macro', 'stack']);
            ctx.say('<strong>Step 6:</strong> Only after all Microtasks finish does <code>setTimeout</code> run. Order: <strong>1 → 2 → 3 (Promise) → 4 (setTimeout)</strong>!');
            await ctx.tools.wait(450);
            ctx.dequeueMacro('t1');
            await ctx.tools.packet('macro', 'stack', 'log("4. setTimeout")', 'warn');
            ctx.pushStack('cb() → log("4. setTimeout")');
            await ctx.tools.wait(450);
            ctx.log('4. setTimeout', 'ok');
            ctx.popStack();
            ctx.rotor(false, 'All queues empty · Event Loop idle');
            ctx.active([]);
          },
        ];
      },
    },
  };

  function initEventLoop(root) {
    const stage = $(root, '.wv-el-stage');
    const tools = stageTools(stage);
    const codeBox = $(root, '.wv-as-code');
    const consoleBox = $(root, '.wv-as-console');
    const stackEl = $(root, '[data-list="stack"]');
    const apisEl = $(root, '[data-list="apis"]');
    const microEl = $(root, '[data-list="micro"]');
    const macroEl = $(root, '[data-list="macro"]');
    const rotorBar = $(root, '.wv-el-rotor-bar');
    const rotorText = $(root, '.wv-el-rotor-text');
    const stepsList = $(root, '.wv-steps');
    const caption = $(root, '.wv-caption');
    const btnPlay = $(root, '[data-act="play"]');
    const btnNext = $(root, '[data-act="next"]');
    const btnReset = $(root, '[data-act="reset"]');
    const modeBtns = $$(root, '[data-scenario]');

    let scenarioKey = 'timeout0';
    let steps = [];
    let index = 0;
    let busy = false;
    let playing = false;

    const renderEmpty = (el, msg) => {
      if (!el.querySelector('.wv-el-frame')) {
        el.innerHTML = `<span class="wv-el-empty">${msg}</span>`;
      }
    };
    const clearEmpty = (el) => {
      const e = el.querySelector('.wv-el-empty');
      if (e) e.remove();
    };

    const ctx = {
      tools,
      line: (nums) => highlightLines(codeBox, nums, 'is-active'),
      active: (names) => {
        $$(stage, '.wv-el-box').forEach((b) => b.classList.toggle('is-active', names.includes(b.dataset.actor)));
      },
      rotor: (on, text) => {
        rotorBar.classList.toggle('is-checking', on);
        rotorText.textContent = text;
      },
      say: (html) => { caption.innerHTML = html; },
      log: (text, kind) => appendLog(consoleBox, text, kind),
      pushStack: (label) => {
        clearEmpty(stackEl);
        const div = document.createElement('div');
        div.className = 'wv-el-frame';
        div.textContent = label;
        stackEl.appendChild(div);
      },
      popStack: () => {
        if (stackEl.lastElementChild && stackEl.lastElementChild.classList.contains('wv-el-frame')) {
          stackEl.lastElementChild.remove();
        }
        renderEmpty(stackEl, 'Empty');
      },
      addApi: (id, label) => {
        clearEmpty(apisEl);
        const div = document.createElement('div');
        div.className = 'wv-el-frame api';
        div.dataset.id = id;
        div.innerHTML = `<span><fa-icon name="clock"></fa-icon> ${esc(label)}</span><span>running</span>`;
        apisEl.appendChild(div);
      },
      removeApi: (id) => {
        const el = apisEl.querySelector(`[data-id="${id}"]`);
        if (el) el.remove();
        renderEmpty(apisEl, 'Idle');
      },
      enqueueMicro: (id, label) => {
        clearEmpty(microEl);
        const div = document.createElement('div');
        div.className = 'wv-el-frame micro';
        div.dataset.id = id;
        div.textContent = label;
        microEl.appendChild(div);
      },
      dequeueMicro: (id) => {
        const el = microEl.querySelector(`[data-id="${id}"]`);
        if (el) el.remove();
        renderEmpty(microEl, 'Empty');
      },
      enqueueMacro: (id, label) => {
        clearEmpty(macroEl);
        const div = document.createElement('div');
        div.className = 'wv-el-frame macro';
        div.dataset.id = id;
        div.textContent = label;
        macroEl.appendChild(div);
      },
      dequeueMacro: (id) => {
        const el = macroEl.querySelector(`[data-id="${id}"]`);
        if (el) el.remove();
        renderEmpty(macroEl, 'Empty');
      },
    };

    function mark(current) {
      $$(stepsList, 'li').forEach((li, k) => {
        li.classList.toggle('is-current', k === current);
        li.classList.toggle('is-done', k < current);
      });
    }

    function sync() {
      const done = index >= steps.length;
      btnPlay.innerHTML = playing
        ? '<fa-icon name="pause"></fa-icon> Pause'
        : done
          ? '<fa-icon name="reset"></fa-icon> Replay'
          : index > 0
            ? '<fa-icon name="play"></fa-icon> Continue'
            : '<fa-icon name="play"></fa-icon> Play';
      btnPlay.disabled = busy && !playing;
      btnNext.disabled = busy || playing || done;
    }

    function loadScenario(key) {
      scenarioKey = key;
      modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.scenario === key)));
      const sc = EL_SCENARIOS[key];
      renderCodeLines(codeBox, sc.code);
      stepsList.innerHTML = sc.stepLabels.map((l) => `<li>${l}</li>`).join('');
      steps = sc.buildSteps(ctx);
      reset();
    }

    function reset() {
      tools.cancel();
      index = 0;
      busy = false;
      playing = false;
      highlightLines(codeBox, []);
      consoleBox.innerHTML = '';
      stackEl.innerHTML = '';
      apisEl.innerHTML = '';
      microEl.innerHTML = '';
      macroEl.innerHTML = '';
      renderEmpty(stackEl, 'Empty');
      renderEmpty(apisEl, 'Idle');
      renderEmpty(microEl, 'Empty');
      renderEmpty(macroEl, 'Empty');
      ctx.active([]);
      ctx.rotor(false, 'Event Loop: waiting for Call Stack to empty');
      mark(-1);
      ctx.say('Press <strong><fa-icon name="play"></fa-icon> Play</strong> or <strong>Next step</strong> to trace how JavaScript schedules callbacks and promises.');
      sync();
    }

    async function runOne() {
      busy = true;
      mark(index);
      sync();
      try {
        await steps[index]();
      } catch (e) {
        if (e === STOP) return false;
        throw e;
      }
      busy = false;
      index++;
      if (index >= steps.length) mark(steps.length);
      sync();
      return true;
    }

    btnPlay.addEventListener('click', async () => {
      if (playing) {
        playing = false;
        sync();
        return;
      }
      if (index >= steps.length) reset();
      playing = true;
      sync();
      while (playing && index < steps.length) {
        if (!(await runOne())) return;
        if (playing && index < steps.length) {
          try { await tools.wait(750); } catch (e) { return; }
        }
      }
      playing = false;
      sync();
    });

    btnNext.addEventListener('click', () => {
      if (!busy && !playing && index < steps.length) runOne();
    });
    btnReset.addEventListener('click', reset);
    modeBtns.forEach((b) => b.addEventListener('click', () => loadScenario(b.dataset.scenario)));

    loadScenario('timeout0');
  }

  /* ======================================================================== */
  /* 3. Callback Hell -> Promise Chain -> Async/Await Evolution                */
  /* ======================================================================== */

  const HELL_MODES = {
    callback: {
      depth: '4 levels deep',
      depthBad: true,
      handlers: '4 separate error handlers',
      handlersBad: true,
      code: [
        { depth: 1, html: `<span class="fn">fetchUser</span>(id, (user) =&gt; {` },
        { depth: 2, html: `  <span class="fn">fetchPosts</span>(user.id, (posts) =&gt; {` },
        { depth: 3, html: `    <span class="fn">fetchComments</span>(posts[<span class="num-lit">0</span>].id, (comments) =&gt; {` },
        { depth: 4, html: `      <span class="fn">fetchReplies</span>(comments[<span class="num-lit">0</span>].id, (replies) =&gt; {` },
        { depth: 4, html: `        <span class="fn">console</span>.<span class="fn">log</span>(replies);` },
        { depth: 4, html: `      }, onRepliesError);` },
        { depth: 3, html: `    }, onCommentsError); <span class="cm">// ← trap #3</span>` },
        { depth: 2, html: `  }, onPostsError);      <span class="cm">// ← trap #2</span>` },
        { depth: 1, html: `}, onUserError);         <span class="cm">// ← trap #1</span>` },
      ],
      stepLines: [[1], [2], [3], [4, 5]],
      errLine: [7],
      errMsg: 'In Callback Hell, every nesting level needs its own error callback — easy to miss one!',
    },
    promise: {
      depth: '1 flat chain',
      depthBad: false,
      handlers: '1 shared .catch()',
      handlersBad: false,
      code: [
        { html: `<span class="fn">fetchUser</span>(id)` },
        { html: `  .<span class="fn">then</span>((user)     =&gt; <span class="fn">fetchPosts</span>(user.id))` },
        { html: `  .<span class="fn">then</span>((posts)    =&gt; <span class="fn">fetchComments</span>(posts[<span class="num-lit">0</span>].id))` },
        { html: `  .<span class="fn">then</span>((comments) =&gt; <span class="fn">fetchReplies</span>(comments[<span class="num-lit">0</span>].id))` },
        { html: `  .<span class="fn">then</span>((replies)  =&gt; <span class="fn">console</span>.<span class="fn">log</span>(replies))` },
        { html: `  .<span class="fn">catch</span>((err)     =&gt; <span class="fn">console</span>.<span class="fn">error</span>(err));` },
      ],
      stepLines: [[1], [2], [3], [4, 5]],
      errLine: [6],
      errMsg: 'A rejection in Step 3 automatically skips Step 4 and jumps straight down to the single <code>.catch()</code>!',
    },
    await: {
      depth: '1 flat block',
      depthBad: false,
      handlers: '1 try / catch',
      handlersBad: false,
      code: [
        { html: `<span class="kw">try</span> {` },
        { html: `  <span class="kw">const</span> user     = <span class="kw">await</span> <span class="fn">fetchUser</span>(id);` },
        { html: `  <span class="kw">const</span> posts    = <span class="kw">await</span> <span class="fn">fetchPosts</span>(user.id);` },
        { html: `  <span class="kw">const</span> comments = <span class="kw">await</span> <span class="fn">fetchComments</span>(posts[<span class="num-lit">0</span>].id);` },
        { html: `  <span class="kw">const</span> replies  = <span class="kw">await</span> <span class="fn">fetchReplies</span>(comments[<span class="num-lit">0</span>].id);` },
        { html: `  <span class="fn">console</span>.<span class="fn">log</span>(replies);` },
        { html: `} <span class="kw">catch</span> (err) {` },
        { html: `  <span class="fn">console</span>.<span class="fn">error</span>(err);` },
        { html: `}` },
      ],
      stepLines: [[2], [3], [4], [5, 6]],
      errLine: [7, 8],
      errMsg: '<code>async/await</code> reads top-to-bottom like regular code — if Step 3 rejects, execution jumps right into <code>catch (err)</code>!',
    },
  };

  function initHell(root) {
    addSpeed(root);
    const modeBtns = $$(root, '[data-mode]');
    const failCheck = $(root, '[data-opt="fail"]');
    const btnPlay = $(root, '[data-act="play"]');
    const btnNext = $(root, '[data-act="next"]');
    const btnReset = $(root, '[data-act="reset"]');
    const codeBox = $(root, '.wv-as-code');
    const metricsEl = $(root, '.wv-hell-metrics');
    const svg = $(root, '.wv-hell-svg');
    const caption = $(root, '.wv-caption');

    let mode = 'callback';
    let token = 0;
    let step = 0;
    let busy = false;
    let playing = false;

    const nodes = ['n1', 'n2', 'n3', 'n4', 'nerr'];
    const wires = ['w1', 'w2', 'w3'];

    function setNode(id, cls) {
      const g = svg.querySelector(`[data-node="${id}"]`);
      if (!g) return;
      g.classList.remove('is-running', 'is-ok', 'is-err', 'is-skip');
      if (cls) g.classList.add(cls);
    }

    function setWire(id, ok) {
      const p = svg.querySelector(`[data-wire="${id}"]`);
      if (p) p.classList.toggle('is-ok', ok);
    }

    function setErrWire(on) {
      const p = svg.querySelector('[data-wire="werr"]');
      if (p) p.classList.toggle('is-active', on);
      svg.querySelectorAll('.err-lbl').forEach((t) => t.classList.toggle('is-active', on));
      const bead = svg.querySelector('.err-bead');
      if (bead && !on) bead.classList.remove('is-on');
    }

    function renderMode() {
      const m = HELL_MODES[mode];
      modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      renderCodeLines(codeBox, m.code);
      metricsEl.innerHTML =
        `<span class="wv-hell-metric ${m.depthBad ? 'bad' : 'good'}">Indentation: <strong>${m.depth}</strong></span>` +
        `<span class="wv-hell-metric ${m.handlersBad ? 'bad' : 'good'}">Error handling: <strong>${m.handlers}</strong></span>`;
      reset();
    }

    function sync() {
      const maxSteps = failCheck.checked ? 4 : 4;
      const done = step >= maxSteps;
      btnPlay.innerHTML = playing
        ? '<fa-icon name="pause"></fa-icon> Pause'
        : done
          ? '<fa-icon name="reset"></fa-icon> Replay'
          : step > 0
            ? '<fa-icon name="play"></fa-icon> Continue'
            : '<fa-icon name="play"></fa-icon> Play';
      btnPlay.disabled = busy && !playing;
      btnNext.disabled = busy || playing || done;
    }

    function reset() {
      token++;
      step = 0;
      busy = false;
      playing = false;
      highlightLines(codeBox, []);
      nodes.forEach((n) => setNode(n, ''));
      wires.forEach((w) => setWire(w, false));
      setErrWire(false);
      caption.innerHTML = 'Switch between the 3 styles and press <strong><fa-icon name="play"></fa-icon> Play</strong>. Toggle <strong>Fail at Step 3</strong> to see how errors travel.';
      sync();
    }

    async function runStep() {
      const my = token;
      const stale = () => my !== token;
      const m = HELL_MODES[mode];
      const willFail = failCheck.checked;
      busy = true;
      sync();

      const names = ['fetchUser(1)', 'fetchPosts(user.id)', 'fetchComments(post.id)', 'fetchReplies(comment.id)'];
      const results = ['{ id: 1, name: "Nino" }', '[2 posts]', '[5 comments]', '[3 replies]'];

      if (step < 2) {
        highlightLines(codeBox, m.stepLines[step], 'is-active');
        setNode(nodes[step], 'is-running');
        caption.innerHTML = `<strong>Step ${step + 1}:</strong> Running <code>${names[step]}</code>…`;
        await wait(root, 650);
        if (stale()) return false;
        setNode(nodes[step], 'is-ok');
        setWire(wires[step], true);
        caption.innerHTML = `<strong>Step ${step + 1} resolved:</strong> <code>${results[step]}</code> passed to the next step.`;
      } else if (step === 2) {
        highlightLines(codeBox, m.stepLines[2], 'is-active');
        setNode('n3', 'is-running');
        caption.innerHTML = `<strong>Step 3:</strong> Running <code>${names[2]}</code>…`;
        await wait(root, 650);
        if (stale()) return false;
        if (willFail) {
          highlightLines(codeBox, m.stepLines[2], 'is-error');
          setNode('n3', 'is-err');
          caption.innerHTML = '<strong>Step 3 failed!</strong> Network error: <code>500 Internal Server Error</code>.';
        } else {
          setNode('n3', 'is-ok');
          setWire('w3', true);
          caption.innerHTML = `<strong>Step 3 resolved:</strong> <code>${results[2]}</code> passed to Step 4.`;
        }
      } else if (step === 3) {
        if (willFail) {
          setNode('n4', 'is-skip');
          setErrWire(true);
          const errPath = svg.querySelector('[data-wire="werr"]');
          const errBead = svg.querySelector('.err-bead');
          if (errPath && errBead) {
            errBead.classList.add('is-on');
            await moveAlong(errBead, errPath, 550, stale);
            if (stale()) return false;
            errBead.classList.remove('is-on');
          }
          highlightLines(codeBox, m.errLine, 'is-error');
          setNode('nerr', 'is-err');
          caption.innerHTML = `<strong>Error caught (Step 4 skipped):</strong> ${m.errMsg}`;
        } else {
          highlightLines(codeBox, m.stepLines[3], 'is-active');
          setNode('n4', 'is-running');
          caption.innerHTML = `<strong>Step 4:</strong> Running <code>${names[3]}</code>…`;
          await wait(root, 650);
          if (stale()) return false;
          setNode('n4', 'is-ok');
          highlightLines(codeBox, m.stepLines[3], 'is-done');
          caption.innerHTML = `<strong>All 4 steps complete!</strong> Compare how clean <strong>Promise Chain</strong> and <strong>async/await</strong> stay vs the nested pyramid.`;
        }
      }

      busy = false;
      step++;
      sync();
      return true;
    }

    btnPlay.addEventListener('click', async () => {
      if (playing) { playing = false; sync(); return; }
      if (step >= 4) reset();
      playing = true;
      sync();
      const my = token;
      while (playing && step < 4) {
        if (!(await runStep())) return;
        if (playing && step < 4) {
          await wait(root, 550);
          if (my !== token) return;
        }
      }
      playing = false;
      sync();
    });

    btnNext.addEventListener('click', () => {
      if (!busy && !playing && step < 4) runStep();
    });
    btnReset.addEventListener('click', reset);
    failCheck.addEventListener('change', reset);
    modeBtns.forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; renderMode(); }));

    renderMode();
  }

  /* ======================================================================== */
  /* 4. Interactive Promise State Machine                                      */
  /* ======================================================================== */

  function initPromise(root) {
    addSpeed(root);
    const btnResolve = $(root, '[data-act="resolve"]');
    const btnReject = $(root, '[data-act="reject"]');
    const btnReset = $(root, '[data-act="reset"]');
    const svg = $(root, '.wv-pm-svg');
    const stateVal = $(root, '[data-pm="state"]');
    const resultVal = $(root, '[data-pm="result"]');
    const lockMsg = $(root, '.wv-pm-lock-msg');
    const consoleBox = $(root, '.wv-as-console');
    const caption = $(root, '.wv-caption');

    const nodePending = svg.querySelector('[data-st="pending"]');
    const nodeFulfilled = svg.querySelector('[data-st="fulfilled"]');
    const nodeRejected = svg.querySelector('[data-st="rejected"]');
    const nodeFinally = svg.querySelector('[data-st="finally"]');
    const pathOk = svg.querySelector('[data-path="ok"]');
    const pathErr = svg.querySelector('[data-path="err"]');
    const pathFinOk = svg.querySelector('[data-path="fin-ok"]');
    const pathFinErr = svg.querySelector('[data-path="fin-err"]');
    const bead = svg.querySelector('.st-bead');
    const beadCircle = bead.querySelector('circle');

    let state = 'pending';
    let token = 0;

    function reset() {
      token++;
      state = 'pending';
      nodePending.setAttribute('class', 'st-node is-pending');
      nodeFulfilled.setAttribute('class', 'st-node');
      nodeRejected.setAttribute('class', 'st-node');
      nodeFinally.setAttribute('class', 'st-node');
      pathOk.setAttribute('class', 'st-path');
      pathErr.setAttribute('class', 'st-path');
      pathFinOk.setAttribute('class', 'st-path');
      pathFinErr.setAttribute('class', 'st-path');
      bead.classList.remove('is-on');

      stateVal.className = 'val-pending';
      stateVal.textContent = '"pending"';
      resultVal.className = 'val-pending';
      resultVal.textContent = 'undefined';
      lockMsg.hidden = true;
      consoleBox.innerHTML = '';
      appendLog(consoleBox, 'new Promise(...) created — waiting to settle…', 'muted');
      caption.innerHTML = 'You are the executor function! Call <strong>resolve()</strong> or <strong>reject()</strong> — then try calling the other one to test Promise immutability.';
    }

    function settle(next) {
      if (state !== 'pending') {
        const fnName = next === 'fulfilled' ? 'resolve' : 'reject';
        lockMsg.hidden = false;
        lockMsg.innerHTML = `<fa-icon name="lock"></fa-icon> <strong>Ignored!</strong> This Promise already settled as <code>"${state}"</code>. Calling <code>${fnName}()</code> again has zero effect — settled Promises are immutable.`;
        lockMsg.style.animation = 'none';
        void lockMsg.offsetWidth;
        lockMsg.style.animation = '';
        return;
      }

      const my = ++token;
      const stale = () => my !== token;
      state = next;
      const isOk = next === 'fulfilled';

      const mainPath = isOk ? pathOk : pathErr;
      const finPath = isOk ? pathFinOk : pathFinErr;
      beadCircle.setAttribute('fill', isOk ? '#10b981' : '#f43f5e');
      bead.classList.add('is-on');

      guarded(async () => {
        nodePending.setAttribute('class', 'st-node is-dim');
        mainPath.setAttribute('class', 'st-path ' + (isOk ? 'is-ok' : 'is-err'));
        await moveAlong(bead, mainPath, 650, stale);
        if (stale()) return;

        if (isOk) {
          nodeFulfilled.setAttribute('class', 'st-node is-fulfilled');
          nodeRejected.setAttribute('class', 'st-node is-dim');
          stateVal.className = 'val-fulfilled';
          stateVal.textContent = '"fulfilled"';
          resultVal.className = 'val-fulfilled';
          resultVal.textContent = '{ id: 1, name: "Nino" }';
          appendLog(consoleBox, '.then(user) → "Nino" loaded!', 'ok');
          caption.innerHTML = '<strong>Fulfilled!</strong> The value flows into <code>.then()</code> (skipping <code>.catch()</code>), and then into <code>.finally()</code>. Now try clicking <strong>reject()</strong> to see what happens.';
        } else {
          nodeRejected.setAttribute('class', 'st-node is-rejected');
          nodeFulfilled.setAttribute('class', 'st-node is-dim');
          stateVal.className = 'val-rejected';
          stateVal.textContent = '"rejected"';
          resultVal.className = 'val-rejected';
          resultVal.textContent = 'Error: "404 Not Found"';
          appendLog(consoleBox, '.catch(err) → Error: 404 Not Found', 'err');
          caption.innerHTML = '<strong>Rejected!</strong> The error skips <code>.then()</code>, goes straight to <code>.catch()</code>, and still finishes in <code>.finally()</code>. Now try clicking <strong>resolve()</strong>.';
        }

        await wait(root, 320);
        if (stale()) return;
        beadCircle.setAttribute('fill', '#6366f1');
        finPath.setAttribute('class', 'st-path is-fin');
        await moveAlong(bead, finPath, 550, stale);
        if (stale()) return;

        bead.classList.remove('is-on');
        nodeFinally.setAttribute('class', 'st-node is-finally');
        appendLog(consoleBox, '.finally() → hideLoadingSpinner()', '');
      });
    }

    btnResolve.addEventListener('click', () => settle('fulfilled'));
    btnReject.addEventListener('click', () => settle('rejected'));
    btnReset.addEventListener('click', reset);

    // Wire nested hover/click anatomy bar inside widget 4
    const anat = $(root, '.wv-pm-anat');
    if (anat) window.Visuals.initAnatomy(anat);

    reset();
  }

  /* ======================================================================== */
  /* 5. What `await` Really Does (Suspend Function, Keep Thread Free)          */
  /* ======================================================================== */

  const AWAIT_CODE = [
    { html: `<span class="kw">async function</span> <span class="fn">loadProfile</span>() {` },
    { html: `  <span class="kw">try</span> {` },
    { html: `    <span class="fn">console</span>.<span class="fn">log</span>(<span class="str">'1. Start loading'</span>);` },
    { html: `    <span class="kw">const</span> user = <span class="kw">await</span> <span class="fn">fetchUser</span>(<span class="num-lit">1</span>);` },
    { html: `    <span class="kw">const</span> posts = <span class="kw">await</span> <span class="fn">fetchPosts</span>(user.id);` },
    { html: `    <span class="fn">console</span>.<span class="fn">log</span>(<span class="str">'3. Loaded:'</span>, user.name, posts);` },
    { html: `  } <span class="kw">catch</span> (err) {` },
    { html: `    <span class="fn">console</span>.<span class="fn">error</span>(<span class="str">'3. Caught:'</span>, err.message);` },
    { html: `  } <span class="kw">finally</span> {` },
    { html: `    <span class="fn">console</span>.<span class="fn">log</span>(<span class="str">'4. Hide spinner'</span>);` },
    { html: `  }` },
    { html: `}` },
    { html: `<span class="fn">loadProfile</span>();` },
    { html: `<span class="fn">console</span>.<span class="fn">log</span>(<span class="str">'2. Main thread is NOT blocked!'</span>);` },
  ];

  function initAwaitFlow(root) {
    addSpeed(root);
    const codeBox = $(root, '.wv-as-code');
    const threadSlot = $(root, '[data-slot="thread"]');
    const parkedSlot = $(root, '[data-slot="parked"]');
    const netSlot = $(root, '[data-slot="net"]');
    const consoleBox = $(root, '.wv-as-console');
    const failCheck = $(root, '[data-opt="fail"]');
    const btnPlay = $(root, '[data-act="play"]');
    const btnNext = $(root, '[data-act="next"]');
    const btnReset = $(root, '[data-act="reset"]');
    const caption = $(root, '.wv-caption');

    renderCodeLines(codeBox, AWAIT_CODE);

    let token = 0;
    let step = 0;
    let busy = false;
    let playing = false;

    const setSlot = (slot, html, cls = '') => {
      slot.className = 'wv-aw-slot' + (cls ? ' ' + cls : '');
      slot.innerHTML = html || '<span class="wv-el-empty">Idle</span>';
    };

    const TOTAL_STEPS = 7;

    function sync() {
      const done = step >= TOTAL_STEPS;
      btnPlay.innerHTML = playing
        ? '<fa-icon name="pause"></fa-icon> Pause'
        : done
          ? '<fa-icon name="reset"></fa-icon> Replay'
          : step > 0
            ? '<fa-icon name="play"></fa-icon> Continue'
            : '<fa-icon name="play"></fa-icon> Play';
      btnPlay.disabled = busy && !playing;
      btnNext.disabled = busy || playing || done;
    }

    function reset() {
      token++;
      step = 0;
      busy = false;
      playing = false;
      highlightLines(codeBox, []);
      setSlot(threadSlot, '');
      setSlot(parkedSlot, '<span class="wv-el-empty">None suspended</span>');
      setSlot(netSlot, '<span class="wv-el-empty">No active requests</span>');
      consoleBox.innerHTML = '';
      caption.innerHTML = 'Press <strong><fa-icon name="play"></fa-icon> Play</strong> to see how <code>await</code> pauses <em>only</em> <code>loadProfile()</code> while the rest of the page keeps running.';
      sync();
    }

    async function runStep() {
      const my = token;
      const stale = () => my !== token;
      const failPosts = failCheck.checked;
      busy = true;
      sync();

      if (step === 0) {
        highlightLines(codeBox, [13, 3], 'is-active');
        setSlot(threadSlot, '<span class="wv-aw-badge">loadProfile()</span>', 'is-busy');
        appendLog(consoleBox, '1. Start loading');
        caption.innerHTML = '<strong>Step 1:</strong> Calling <code>loadProfile()</code> runs synchronously up to the very first <code>await</code>.';
      } else if (step === 1) {
        highlightLines(codeBox, [4], 'is-paused');
        setSlot(threadSlot, '<span class="wv-aw-badge free">Main thread FREE!</span>');
        setSlot(parkedSlot, '<span class="wv-aw-badge paused"><fa-icon name="pause"></fa-icon> loadProfile() paused at line 4</span>', 'is-suspended');
        setSlot(netSlot, '<span class="wv-aw-badge net"><fa-icon name="globe"></fa-icon> fetchUser(1) pending…</span>');
        caption.innerHTML = '<strong>Step 2:</strong> <code>await fetchUser(1)</code> starts the request and <strong>parks</strong> <code>loadProfile()</code> off the Call Stack — returning a pending Promise to the caller.';
      } else if (step === 2) {
        highlightLines(codeBox, [14], 'is-active');
        setSlot(threadSlot, '<span class="wv-aw-badge">console.log("2. Main thread…")</span>', 'is-busy');
        appendLog(consoleBox, '2. Main thread is NOT blocked!', 'ok');
        caption.innerHTML = '<strong>Step 3 (Key insight!):</strong> Because the thread is free, line 14 runs <em>immediately</em> — user clicks and animations never stall while waiting.';
      } else if (step === 3) {
        setSlot(netSlot, '<span class="wv-aw-badge free">✓ fetchUser(1) → { name: "Nino" }</span>');
        await wait(root, 400);
        if (stale()) return false;
        highlightLines(codeBox, [5], 'is-paused');
        setSlot(threadSlot, '<span class="wv-aw-badge free">Main thread FREE!</span>');
        setSlot(parkedSlot, '<span class="wv-aw-badge paused"><fa-icon name="pause"></fa-icon> loadProfile() paused at line 5 (user = Nino)</span>', 'is-suspended');
        setSlot(netSlot, '<span class="wv-aw-badge net"><fa-icon name="globe"></fa-icon> fetchPosts(1) pending…</span>');
        caption.innerHTML = '<strong>Step 4:</strong> <code>fetchUser(1)</code> resolves! <code>loadProfile()</code> resumes with <code>user</code>, launches <code>fetchPosts(1)</code>, and parks again at line 5.';
      } else if (step === 4) {
        if (failPosts) {
          setSlot(netSlot, '<span class="wv-aw-badge err">✕ fetchPosts(1) rejected: Network 503</span>');
          highlightLines(codeBox, [5], 'is-error');
          caption.innerHTML = '<strong>Step 5:</strong> <code>fetchPosts(1)</code> rejects! Inside an <code>async</code> function, a rejected <code>await</code> behaves just like <code>throw</code>.';
        } else {
          setSlot(netSlot, '<span class="wv-aw-badge free">✓ fetchPosts(1) → [3 posts]</span>');
          highlightLines(codeBox, [6], 'is-active');
          setSlot(parkedSlot, '<span class="wv-el-empty">None suspended</span>');
          setSlot(threadSlot, '<span class="wv-aw-badge">loadProfile() resumed!</span>', 'is-busy');
          appendLog(consoleBox, '3. Loaded: Nino, 3 posts', 'ok');
          caption.innerHTML = '<strong>Step 5:</strong> <code>fetchPosts(1)</code> resolves! <code>loadProfile()</code> returns to the Call Stack and logs the data.';
        }
      } else if (step === 5) {
        if (failPosts) {
          highlightLines(codeBox, [7, 8], 'is-error');
          setSlot(parkedSlot, '<span class="wv-el-empty">None suspended</span>');
          setSlot(threadSlot, '<span class="wv-aw-badge err">catch (err) handling error</span>');
          appendLog(consoleBox, '3. Caught: Network 503', 'err');
          caption.innerHTML = '<strong>Step 6:</strong> Line 6 is skipped and execution jumps straight into <code>catch (err)</code>.';
        } else {
          highlightLines(codeBox, [7, 8], 'is-dim');
          caption.innerHTML = '<strong>Step 6:</strong> No error occurred, so the <code>catch</code> block is skipped.';
        }
      } else if (step === 6) {
        highlightLines(codeBox, [9, 10], 'is-done');
        setSlot(threadSlot, '<span class="wv-aw-badge free">finally → cleanup done</span>');
        appendLog(consoleBox, '4. Hide spinner');
        caption.innerHTML = '<strong>Step 7:</strong> <code>finally</code> <strong>always</strong> runs whether the requests succeeded or failed — ideal for hiding loading spinners!';
      }

      await wait(root, 350);
      if (stale()) return false;
      busy = false;
      step++;
      sync();
      return true;
    }

    btnPlay.addEventListener('click', async () => {
      if (playing) { playing = false; sync(); return; }
      if (step >= TOTAL_STEPS) reset();
      playing = true;
      sync();
      const my = token;
      while (playing && step < TOTAL_STEPS) {
        if (!(await runStep())) return;
        if (playing && step < TOTAL_STEPS) {
          await wait(root, 700);
          if (my !== token) return;
        }
      }
      playing = false;
      sync();
    });

    btnNext.addEventListener('click', () => { if (!busy && !playing && step < TOTAL_STEPS) runStep(); });
    btnReset.addEventListener('click', reset);
    failCheck.addEventListener('change', reset);
    reset();
  }

  /* ======================================================================== */
  /* 6. Promise Combinators Race Track (all / race / allSettled / any)         */
  /* ======================================================================== */

  function evaluateCombinator(method, lanes) {
    const sorted = [...lanes].sort((a, b) => a.ms - b.ms);
    const maxMs = Math.max(...lanes.map((l) => l.ms));

    if (method === 'all') {
      const firstFail = sorted.find((l) => !l.ok);
      if (firstFail) {
        return {
          status: 'rejected',
          atMs: firstFail.ms,
          summary: `Rejected at ${firstFail.ms} ms`,
          detail: `Promise.all() rejected immediately when ${firstFail.name} failed:\n  Error: "${firstFail.name} failed"`,
          explain: `<strong>Fail-fast:</strong> ${firstFail.name} rejected at ${firstFail.ms} ms, so <code>Promise.all()</code> rejected right away without waiting for slower promises.`,
        };
      }
      return {
        status: 'fulfilled',
        atMs: maxMs,
        summary: `Resolved at ${maxMs} ms`,
        detail: `Promise.all() resolved with array in original order:\n  [${lanes.map((l) => `'${l.value}'`).join(', ')}]`,
        explain: `<strong>All succeeded!</strong> <code>Promise.all()</code> waited for the slowest promise (${maxMs} ms) and returned results in the <em>input</em> order.`,
      };
    }

    if (method === 'race') {
      const winner = sorted[0];
      return {
        status: winner.ok ? 'fulfilled' : 'rejected',
        atMs: winner.ms,
        summary: `${winner.ok ? 'Resolved' : 'Rejected'} at ${winner.ms} ms`,
        detail: winner.ok
          ? `Promise.race() resolved with fastest promise (${winner.name}):\n  '${winner.value}'`
          : `Promise.race() rejected with fastest promise (${winner.name}):\n  Error: "${winner.name} failed"`,
        explain: `<strong>First past the post:</strong> ${winner.name} finished first at ${winner.ms} ms and won the race (${winner.ok ? 'fulfilled' : 'rejected'}). The other promises still finish in the background, but their results are ignored.`,
      };
    }

    if (method === 'allSettled') {
      const out = lanes.map((l) =>
        l.ok ? `  { status: 'fulfilled', value: '${l.value}' }` : `  { status: 'rejected',  reason: '${l.name} failed' }`
      );
      return {
        status: 'fulfilled',
        atMs: maxMs,
        summary: `Always resolves (${maxMs} ms)`,
        detail: `Promise.allSettled() never rejects:\n[\n${out.join(',\n')}\n]`,
        explain: `<strong>Never short-circuits:</strong> <code>Promise.allSettled()</code> waited for all 3 promises (${maxMs} ms) and gave you a status report for each one.`,
      };
    }

    // Promise.any
    const firstOk = sorted.find((l) => l.ok);
    if (firstOk) {
      return {
        status: 'fulfilled',
        atMs: firstOk.ms,
        summary: `Resolved at ${firstOk.ms} ms`,
        detail: `Promise.any() resolved with first SUCCESS (${firstOk.name}):\n  '${firstOk.value}'`,
        explain: `<strong>First success wins:</strong> <code>Promise.any()</code> ignored any earlier rejections and resolved at ${firstOk.ms} ms with ${firstOk.name}.`,
      };
    }
    return {
      status: 'rejected',
      atMs: maxMs,
      summary: `AggregateError at ${maxMs} ms`,
      detail: `Promise.any() rejected only after ALL 3 failed:\n  AggregateError: All promises were rejected`,
      explain: `<strong>All failed:</strong> Only when every single promise rejects does <code>Promise.any()</code> throw an <code>AggregateError</code>.`,
    };
  }

  function initCombinators(root) {
    addSpeed(root);
    const MAX_AXIS = 2000;
    const methodBtns = $$(root, '[data-method]');
    const presetBtns = $$(root, '[data-preset]');
    const btnRun = $(root, '[data-act="play"]');
    const btnReset = $(root, '[data-act="reset"]');
    const clockEl = $(root, '.wv-cb-clock');
    const lanesWrap = $(root, '.wv-cb-lanes');
    const finishLine = $(root, '.wv-cb-finish-line');
    const finishTag = $(root, '.wv-cb-finish-tag');
    const resultBox = $(root, '.wv-cb-result');
    const matrixEl = $(root, '.wv-cb-matrix');
    const caption = $(root, '.wv-caption');

    let method = 'all';
    let token = 0;
    let settledOutcome = null;

    const lanes = [
      { id: 'a', name: 'User API', value: 'User', ok: true, ms: 600 },
      { id: 'b', name: 'Posts API', value: 'Posts', ok: true, ms: 1200 },
      { id: 'c', name: 'Comments', value: 'Comments', ok: true, ms: 1800 },
    ];

    function positionFinishLine(outcome) {
      if (!outcome) return;
      const firstRail = $(lanesWrap, '.wv-cb-rail');
      if (!firstRail) return;
      const wrapRect = lanesWrap.getBoundingClientRect();
      const railRect = firstRail.getBoundingClientRect();
      const frac = outcome.atMs / MAX_AXIS;
      const px = (railRect.left - wrapRect.left) + frac * railRect.width;
      const edge = frac > 0.8 ? ' is-right' : frac < 0.2 ? ' is-left' : '';
      finishLine.style.left = `${px}px`;
      finishLine.className = 'wv-cb-finish-line is-on ' + (outcome.status === 'fulfilled' ? 'is-ok' : 'is-err') + edge;
      finishTag.textContent = `${outcome.status === 'fulfilled' ? '✓' : '✕'} ${outcome.atMs}ms`;
    }

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => {
        if (settledOutcome) positionFinishLine(settledOutcome);
      }).observe(lanesWrap);
    }

    const PRESETS = {
      allOk:    [{ ok: true, ms: 600 },  { ok: true, ms: 1200 },  { ok: true, ms: 1800 }],
      fastFail: [{ ok: false, ms: 500 }, { ok: true, ms: 1100 },  { ok: true, ms: 1700 }],
      slowFail: [{ ok: true, ms: 600 },  { ok: true, ms: 1100 },  { ok: false, ms: 1600 }],
      allFail:  [{ ok: false, ms: 500 }, { ok: false, ms: 1100 }, { ok: false, ms: 1600 }],
    };

    function renderControls() {
      lanesWrap.querySelectorAll('.wv-cb-lane').forEach((row, i) => {
        const l = lanes[i];
        const toggle = row.querySelector('.wv-cb-toggle');
        const sel = row.querySelector('.wv-cb-dur');
        toggle.innerHTML = l.ok ? '<fa-icon name="check"></fa-icon> OK' : '<fa-icon name="cross"></fa-icon> Fail';
        toggle.classList.toggle('is-fail', !l.ok);
        toggle.setAttribute('aria-pressed', String(!l.ok));
        sel.value = String(l.ms);
      });
      updateMatrix();
    }

    function updateMatrix() {
      const methods = ['all', 'race', 'allSettled', 'any'];
      matrixEl.innerHTML = methods.map((m) => {
        const res = evaluateCombinator(m, lanes);
        return (
          `<div class="wv-cb-mcard ${m === method ? 'is-selected' : ''}">` +
            `<strong>Promise.${m}()</strong>` +
            `<span class="outcome ${res.status === 'fulfilled' ? 'ok' : 'err'}"><fa-icon name="${res.status === 'fulfilled' ? 'check' : 'cross'}"></fa-icon> ${res.summary}</span>` +
          `</div>`
        );
      }).join('');
    }

    function resetTrack() {
      token++;
      settledOutcome = null;
      clockEl.textContent = '0 ms';
      finishLine.className = 'wv-cb-finish-line';
      finishLine.style.left = '0%';
      lanesWrap.querySelectorAll('.wv-cb-fill').forEach((f) => {
        f.className = 'wv-cb-fill';
        f.style.width = '0%';
        f.textContent = '';
      });
      resultBox.className = 'wv-cb-result';
      resultBox.textContent = `// Click "Start Race" to run Promise.${method}([User, Posts, Comments])`;
      caption.innerHTML = 'Toggle any lane between <strong><fa-icon name="check"></fa-icon> OK</strong> and <strong><fa-icon name="cross"></fa-icon> Fail</strong>, change timings, or try a preset, then press <strong><fa-icon name="play"></fa-icon> Start Race</strong>.';
      updateMatrix();
    }

    function runRace() {
      const my = ++token;
      const stale = () => my !== token;
      const outcome = evaluateCombinator(method, lanes);
      const fills = $$(lanesWrap, '.wv-cb-fill');
      const maxEnd = Math.max(...lanes.map((l) => l.ms));
      let settledShown = false;

      finishLine.className = 'wv-cb-finish-line';
      resultBox.className = 'wv-cb-result';
      resultBox.textContent = `Promise.${method}(...) is pending…`;
      caption.innerHTML = `Racing all 3 promises in parallel with <code>Promise.${method}()</code>…`;

      // Position the vertical settlement line inside the rails area
      const setFinishLine = () => {
        settledOutcome = outcome;
        positionFinishLine(outcome);
      };

      guarded(async () => {
        await tween(root, maxEnd, (t) => {
          const nowMs = Math.round(t * maxEnd);
          clockEl.textContent = `${nowMs} ms`;

          if (!settledShown && nowMs >= outcome.atMs) {
            settledShown = true;
            setFinishLine();
            resultBox.className = 'wv-cb-result ' + (outcome.status === 'fulfilled' ? 'is-ok' : 'is-err');
            resultBox.textContent = outcome.detail;
            caption.innerHTML = outcome.explain;
          }

          lanes.forEach((l, i) => {
            const pct = Math.min(nowMs, l.ms) / MAX_AXIS * 100;
            const f = fills[i];
            f.style.width = `${pct.toFixed(1)}%`;
            const done = nowMs >= l.ms;
            const ignored = settledShown && l.ms > outcome.atMs;
            f.className = 'wv-cb-fill' + (done ? (l.ok ? ' is-ok' : ' is-err') : '') + (ignored ? ' is-ignored' : '');
            f.textContent = done ? (l.ok ? `✓ ${l.ms}ms` : `✕ ${l.ms}ms`) : '';
          });
        }, stale);

        if (stale()) return;
        if (!settledShown) {
          setFinishLine();
          resultBox.className = 'wv-cb-result ' + (outcome.status === 'fulfilled' ? 'is-ok' : 'is-err');
          resultBox.textContent = outcome.detail;
          caption.innerHTML = outcome.explain;
        }
      });
    }

    lanesWrap.querySelectorAll('.wv-cb-lane').forEach((row, i) => {
      row.querySelector('.wv-cb-toggle').addEventListener('click', () => {
        lanes[i].ok = !lanes[i].ok;
        renderControls();
        resetTrack();
      });
      row.querySelector('.wv-cb-dur').addEventListener('change', (e) => {
        lanes[i].ms = Number(e.target.value);
        renderControls();
        resetTrack();
      });
    });

    methodBtns.forEach((b) => {
      b.addEventListener('click', () => {
        method = b.dataset.method;
        methodBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        resetTrack();
      });
    });

    presetBtns.forEach((b) => {
      b.addEventListener('click', () => {
        const p = PRESETS[b.dataset.preset];
        p.forEach((cfg, i) => { lanes[i].ok = cfg.ok; lanes[i].ms = cfg.ms; });
        renderControls();
        runRace();
      });
    });

    btnRun.addEventListener('click', runRace);
    btnReset.addEventListener('click', resetTrack);

    renderControls();
    resetTrack();
  }

  /* ======================================================================== */
  /* 7. Sequential vs Parallel (and Hybrid) Waterfall                          */
  /* ======================================================================== */

  const WF_MODES = {
    compare: {
      totalAxis: 2400,
      topTitle: '<fa-icon name="cross"></fa-icon> Sequential (await one by one)',
      topTasks: [
        { name: 'fetchUser()', start: 0, dur: 800, cls: 'user' },
        { name: 'fetchPosts()', start: 800, dur: 1000, cls: 'posts' },
        { name: 'fetchComments()', start: 1800, dur: 600, cls: 'comments' },
      ],
      topTotal: 2400,
      botTitle: '<fa-icon name="check"></fa-icon> Parallel (Promise.all)',
      botTasks: [
        { name: 'fetchUser()', start: 0, dur: 800, cls: 'user' },
        { name: 'fetchPosts()', start: 0, dur: 1000, cls: 'posts' },
        { name: 'fetchComments()', start: 0, dur: 600, cls: 'comments' },
      ],
      botTotal: 1000,
      summary: '<strong>2.4× faster!</strong> Parallel finished in <strong>1,000 ms</strong> vs <strong>2,400 ms</strong> sequential — saving <strong>1,400 ms</strong> of idle waiting.',
    },
    hybrid: {
      totalAxis: 2800,
      topTitle: '<fa-icon name="cross"></fa-icon> All Sequential (even independent calls)',
      topTasks: [
        { name: 'fetchUser()', start: 0, dur: 800, cls: 'user' },
        { name: 'fetchPosts(id)', start: 800, dur: 1000, cls: 'posts' },
        { name: 'fetchFriends(id)', start: 1800, dur: 600, cls: 'friends' },
        { name: 'fetchSettings(id)', start: 2400, dur: 400, cls: 'comments' },
      ],
      topTotal: 2800,
      botTitle: '<fa-icon name="check"></fa-icon> Real-world Hybrid (user first, then Promise.all)',
      botTasks: [
        { name: 'fetchUser()', start: 0, dur: 800, cls: 'user' },
        { name: 'fetchPosts(id)', start: 800, dur: 1000, cls: 'posts' },
        { name: 'fetchFriends(id)', start: 800, dur: 600, cls: 'friends' },
        { name: 'fetchSettings(id)', start: 800, dur: 400, cls: 'comments' },
      ],
      botTotal: 1800,
      summary: '<strong>Best of both worlds:</strong> <code>posts</code>, <code>friends</code> and <code>settings</code> depend on <code>user.id</code>, so await <code>user</code> first, then run the other 3 in parallel — saving <strong>1,000 ms</strong>!',
    },
  };

  function initWaterfall(root) {
    addSpeed(root);
    const modeBtns = $$(root, '[data-wf-mode]');
    const btnRun = $(root, '[data-act="play"]');
    const btnReset = $(root, '[data-act="reset"]');
    const panelsEl = $(root, '.wv-wf-panels');
    const summaryEl = $(root, '.wv-wf-summary');
    const caption = $(root, '.wv-caption');

    let mode = 'compare';
    let token = 0;

    function buildCard(title, tasks, key) {
      const rows = tasks.map((t, i) =>
        `<div class="wv-wf-row">` +
          `<span class="wv-wf-name">${esc(t.name)}</span>` +
          `<div class="wv-wf-rail">` +
            `<div class="wv-wf-idle" data-idle="${key}-${i}" style="width:0%"></div>` +
            `<div class="wv-wf-bar ${t.cls}" data-bar="${key}-${i}" style="left:0%;width:0%"></div>` +
          `</div>` +
        `</div>`
      ).join('');
      return (
        `<div class="wv-wf-card">` +
          `<div class="wv-wf-card-head"><span>${title}</span><span class="wv-as-pill info" data-clock="${key}">0 ms</span></div>` +
          `<div class="wv-wf-rows">${rows}</div>` +
        `</div>`
      );
    }

    function render() {
      token++;
      const cfg = WF_MODES[mode];
      modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.wfMode === mode)));
      panelsEl.innerHTML =
        buildCard(cfg.topTitle, cfg.topTasks, 'top') +
        buildCard(cfg.botTitle, cfg.botTasks, 'bot');
      summaryEl.hidden = true;
      caption.innerHTML = 'Press <strong><fa-icon name="play"></fa-icon> Run Race</strong> to launch both strategies at <code>0 ms</code> on the exact same timeline.';
    }

    function run() {
      const my = ++token;
      const stale = () => my !== token;
      const cfg = WF_MODES[mode];
      summaryEl.hidden = true;
      caption.innerHTML = 'Watch the bottom strategy finish while the top one is still waiting in line…';

      const topClock = $(panelsEl, '[data-clock="top"]');
      const botClock = $(panelsEl, '[data-clock="bot"]');

      guarded(async () => {
        await tween(root, cfg.totalAxis, (t) => {
          const now = Math.round(t * cfg.totalAxis);

          const updateSet = (tasks, key, total, clock) => {
            const clamped = Math.min(now, total);
            clock.textContent = now >= total ? `✓ ${total} ms` : `${clamped} ms`;
            clock.className = 'wv-as-pill ' + (now >= total ? (key === 'bot' ? 'ok' : 'warn') : 'info');

            tasks.forEach((task, i) => {
              const bar = $(panelsEl, `[data-bar="${key}-${i}"]`);
              const idle = $(panelsEl, `[data-idle="${key}-${i}"]`);
              const idleEnd = Math.min(now, task.start);
              idle.style.width = `${(idleEnd / cfg.totalAxis * 100).toFixed(2)}%`;

              if (now > task.start) {
                const prog = Math.min(now - task.start, task.dur);
                bar.style.left = `${(task.start / cfg.totalAxis * 100).toFixed(2)}%`;
                bar.style.width = `${(prog / cfg.totalAxis * 100).toFixed(2)}%`;
                bar.textContent = prog >= task.dur * 0.55 ? `${task.dur}ms` : '';
              } else {
                bar.style.width = '0%';
                bar.textContent = '';
              }
            });
          };

          updateSet(cfg.topTasks, 'top', cfg.topTotal, topClock);
          updateSet(cfg.botTasks, 'bot', cfg.botTotal, botClock);
        }, stale);

        if (stale()) return;
        summaryEl.innerHTML = `<span><fa-icon name="rocket"></fa-icon> ${cfg.summary}</span>`;
        summaryEl.hidden = false;
        caption.innerHTML = '<strong>Rule of thumb:</strong> if Request B does not need Request A\'s result, start them together with <code>Promise.all()</code>!';
      });
    }

    modeBtns.forEach((b) => b.addEventListener('click', () => { mode = b.dataset.wfMode; render(); }));
    btnRun.addEventListener('click', run);
    btnReset.addEventListener('click', render);
    render();
  }

  /* ======================================================================== */
  /* 8. Retry Logic with Exponential Backoff                                   */
  /* ======================================================================== */

  function initRetry(root) {
    const stage = $(root, '.wv-rt-stage');
    const tools = stageTools(stage);
    const select = $(root, '[data-act="failcount"]');
    const btnRun = $(root, '[data-act="play"]');
    const btnReset = $(root, '[data-act="reset"]');
    const serverStatus = $(root, '[data-server-status]');
    const clientStatus = $(root, '[data-client-status]');
    const waitBox = $(root, '.wv-rt-waitbox');
    const waitText = $(root, '.wv-rt-wait-text');
    const waitFill = $(root, '.wv-rt-wait-fill');
    const cards = $$(root, '.wv-rt-attempt');
    const caption = $(root, '.wv-caption');

    let token = 0;

    function reset() {
      token++;
      tools.cancel();
      clearLines(stage);
      setActive(stage, []);
      clientStatus.textContent = 'Ready';
      serverStatus.textContent = 'Flaky (503 / 200)';
      waitBox.hidden = true;
      waitFill.style.width = '0%';
      cards.forEach((c, i) => {
        c.className = 'wv-rt-attempt';
        c.querySelector('.wv-rt-attempt-sub').textContent = i === 0 ? 'Immediate' : `After ${Math.pow(2, i - 1)}s backoff`;
      });
      btnRun.disabled = false;
      caption.innerHTML = 'Choose how many attempts fail, then press <strong><fa-icon name="play"></fa-icon> Send Request</strong> to watch exponential backoff (<code>1s → 2s</code>) give the server breathing room.';
    }

    function run() {
      reset();
      const my = ++token;
      const stale = () => my !== token;
      const failsBeforeOk = Number(select.value); // 1, 2, or 3 (all fail)
      btnRun.disabled = true;

      guarded(async () => {
        for (let i = 0; i < 3; i++) {
          const attempt = i + 1;
          const card = cards[i];
          const sub = card.querySelector('.wv-rt-attempt-sub');
          card.className = 'wv-rt-attempt is-active';
          sub.textContent = 'Sending GET /api/data…';
          clientStatus.textContent = `Attempt ${attempt}/3`;
          setActive(stage, ['client']);
          setLine(stage, 'wire', true);
          caption.innerHTML = `<strong>Attempt ${attempt} of 3:</strong> Sending <code>fetch('/api/data')</code>…`;

          await tools.packet('client', 'server', `GET #${attempt}`);
          if (stale()) return;

          const succeeds = attempt > failsBeforeOk;
          setActive(stage, ['server']);

          if (succeeds) {
            serverStatus.textContent = '200 OK ✓';
            await tools.packet('server', 'client', '200 OK { data }', 'ok');
            if (stale()) return;
            setLine(stage, 'wire', false);
            setActive(stage, ['client']);
            clientStatus.textContent = 'Data received ✓';
            card.className = 'wv-rt-attempt is-ok';
            sub.textContent = '200 OK — recovered!';
            caption.innerHTML = `<strong>Recovered on attempt ${attempt}!</strong> Without retry logic, the user would have seen an error on the very first blip.`;
            btnRun.disabled = false;
            return;
          }

          // Failure path
          serverStatus.textContent = '503 Overloaded';
          await tools.packet('server', 'client', '503 Unavailable', 'err');
          if (stale()) return;
          setLine(stage, 'wire', false);
          card.className = 'wv-rt-attempt is-fail';
          sub.textContent = '503 Failed';

          if (attempt < 3) {
            const delayMs = 1000 * Math.pow(2, i); // 1000ms, then 2000ms
            waitBox.hidden = false;
            clientStatus.textContent = `Backing off ${delayMs / 1000}s…`;
            caption.innerHTML = `<strong>Attempt ${attempt} failed (503).</strong> Exponential backoff waits <code>1000 × 2^${i} = ${delayMs} ms</code> before retrying so we don't overload the server.`;
            await tween(root, delayMs, (t) => {
              waitFill.style.width = `${(t * 100).toFixed(1)}%`;
              waitText.innerHTML = `<fa-icon name="clock"></fa-icon> Backoff: ${Math.round(t * delayMs)} / ${delayMs} ms (2^${i} × 1s)`;
            }, stale);
            if (stale()) return;
            waitBox.hidden = true;
            waitFill.style.width = '0%';
          }
        }

        // All 3 failed
        setActive(stage, []);
        clientStatus.textContent = 'Threw Error ✕';
        caption.innerHTML = '<strong>All 3 attempts failed.</strong> Stopping after <code>maxRetries</code> prevents infinite retry loops and surfaces a clear error to the user.';
        btnRun.disabled = false;
      });
    }

    btnRun.addEventListener('click', run);
    btnReset.addEventListener('click', reset);
    select.addEventListener('change', reset);
    reset();
  }

  /* ======================================================================== */

  window.Visuals.register({
    blocking: initBlocking,
    eventloop: initEventLoop,
    hell: initHell,
    promise: initPromise,
    awaitflow: initAwaitFlow,
    combinators: initCombinators,
    waterfall: initWaterfall,
    retry: initRetry,
  });
})();
