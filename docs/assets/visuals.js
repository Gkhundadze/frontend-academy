/**
 * Shared code for the interactive illustrations.
 *
 * A widget is an element with data-wv="<name>". Each page script calls
 * Visuals.register({ name: initFunction, ... }) and every matching element
 * on the page is wired up. The helpers below are shared by all pages:
 *   stageTools  – packets that fly between actors on a stage
 *   stepper     – Play / Next step / Reset controls for step-by-step animations
 *   initAnatomy – clickable, colored parts of a piece of code (also a widget: "anatomy")
 *   addSpeed    – a speed slider (0.25×–5×) for a widget's animations
 *
 * With prefers-reduced-motion the movement is dropped, the steps stay.
 *
 * Speed: every widget that animates gets a slider (stepper and stageTools add it
 * themselves; other widgets call addSpeed). JavaScript timing reads it through
 * speedOf / wait / moveAlong, and CSS animations and transitions inside the
 * widget get it as their playbackRate.
 */
(() => {
  'use strict';

  /** Thrown inside a running animation when the user resets it. */
  const STOP = Symbol('stop');

  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const $ = (root, sel) => root.querySelector(sel);
  const $$ = (root, sel) => Array.from(root.querySelectorAll(sel));

  /* Small helpers used by the page scripts */

  const esc = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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
  /* Animation speed                                                      */
  /* ------------------------------------------------------------------ */

  const SPEEDS = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 5];
  // hover and focus feedback on controls keeps its normal speed
  const CONTROLS = 'button, input, select, textarea, label, .wv-btn, .wv-part, .wv-chip';

  /** The speed factor of the widget that contains el (1 = normal). */
  function speedOf(el) {
    const w = el && el.closest('.wv');
    return w ? Number(w.dataset.speed || 1) : 1;
  }

  /** sleep() at the speed of el's widget. */
  const wait = (el, ms) => sleep(ms / speedOf(el));

  function applyRate(root, anims) {
    const rate = speedOf(root);
    anims.forEach((a) => {
      // only CSS animations and transitions: element.animate() calls scale their own duration
      if (!(a instanceof CSSAnimation || a instanceof CSSTransition)) return;
      const t = a.effect && a.effect.target;
      if (t && t.closest && t.closest(CONTROLS)) return;
      a.playbackRate = rate;
    });
  }

  /** Adds the speed slider to a widget (once). */
  function addSpeed(root) {
    if (!root || root.querySelector('.wv-speed')) return;
    root.dataset.speed = '1';
    const label = document.createElement('label');
    label.className = 'wv-speed';
    label.title = 'Animation speed';
    label.innerHTML =
      '<fa-icon name="turtle"></fa-icon>' +
      `<input type="range" min="0" max="${SPEEDS.length - 1}" step="1" value="${SPEEDS.indexOf(1)}" aria-label="Animation speed">` +
      '<fa-icon name="rabbit"></fa-icon><output>1×</output>';
    const input = $(label, 'input');
    const out = $(label, 'output');
    input.addEventListener('input', () => {
      const v = SPEEDS[input.value];
      root.dataset.speed = String(v);
      out.textContent = `${v}×`;
      input.setAttribute('aria-valuetext', `${v} times`);
      applyRate(root, root.getAnimations({ subtree: true }));
      root.dispatchEvent(new CustomEvent('wv-speed', { detail: v }));
    });
    // CSS animations and transitions that start later get the same rate
    const follow = (e) => applyRate(root, e.target.getAnimations ? e.target.getAnimations() : []);
    root.addEventListener('animationstart', follow, true);
    root.addEventListener('transitionrun', follow, true);

    const play = $(root, '[data-act="play"]');
    const bar = (play && play.closest('.wv-toolbar')) || $(root, '.wv-head .wv-toolbar') || $(root, '.wv-toolbar');
    if (bar) bar.appendChild(label);
    else {
      const title = $(root, '.wv-title');
      if (title && title.parentElement.classList.contains('wv-head')) title.parentElement.appendChild(label);
      else if (title) {
        const head = document.createElement('div');
        head.className = 'wv-head';
        title.replaceWith(head);
        head.append(title, label);
      } else root.prepend(label);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Shared helpers                                                       */
  /* ------------------------------------------------------------------ */

  function actorBox(stage, name) {
    const actor = stage.querySelector(`[data-actor="${name}"]`);
    return actor.querySelector('.wv-box') || actor;
  }

  /** The point on `el`'s border closest to the centre of `toward`, in stage coordinates. */
  function edgePoint(el, toward, stage) {
    const s = stage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const t = toward.getBoundingClientRect();
    const tx = t.left + t.width / 2;
    const ty = t.top + t.height / 2;
    return {
      x: Math.min(Math.max(tx, r.left), r.right) - s.left,
      y: Math.min(Math.max(ty, r.top), r.bottom) - s.top,
    };
  }

  /** Animation tools for one stage. cancel() stops everything that is running. */
  function stageTools(stage) {
    addSpeed(stage.closest('.wv'));
    let token = 0;
    const running = new Set();
    const guard = (my) => {
      if (my !== token) throw STOP;
    };

    async function packet(from, to, label, kind) {
      const my = token;
      const a = actorBox(stage, from);
      const b = actorBox(stage, to);
      const p = document.createElement('span');
      p.className = 'wv-packet' + (kind ? ' ' + kind : '');
      p.textContent = label;
      stage.appendChild(p);

      const w = p.offsetWidth;
      const h = p.offsetHeight;
      const maxX = stage.clientWidth - w - 4;
      const maxY = stage.clientHeight - h - 4;
      const at = (pt) => {
        const x = Math.min(Math.max(pt.x - w / 2, 4), maxX);
        const y = Math.min(Math.max(pt.y - h / 2, 4), maxY);
        return `translate(${x}px, ${y}px)`;
      };
      const start = edgePoint(a, b, stage);
      const end = edgePoint(b, a, stage);
      const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };

      const frames = reduced()
        ? [{ transform: at(mid) }, { transform: at(mid) }]
        : [
            { transform: `${at(start)} scale(0.6)`, opacity: 0 },
            { transform: at(start), opacity: 1, offset: 0.12 },
            { transform: at(end), opacity: 1, offset: 0.88 },
            { transform: `${at(end)} scale(0.6)`, opacity: 0 },
          ];
      const anim = p.animate(frames, {
        duration: (reduced() ? 900 : 1200) / speedOf(stage),
        easing: 'ease-in-out',
        fill: 'forwards',
      });
      running.add(anim);
      try {
        await anim.finished;
      } catch (e) {
        /* cancelled by reset */
      }
      running.delete(anim);
      p.remove();
      guard(my);
    }

    async function wait(ms) {
      const my = token;
      await sleep(ms / speedOf(stage));
      guard(my);
    }

    function cancel() {
      token++;
      running.forEach((anim) => anim.cancel());
      running.clear();
      $$(stage, '.wv-packet').forEach((p) => p.remove());
    }

    return { packet, wait, cancel };
  }

  function setActive(stage, names) {
    $$(stage, '.wv-actor').forEach((actor) => {
      actor.classList.toggle('is-active', names.includes(actor.dataset.actor));
    });
  }

  function setLine(stage, name, on) {
    const line = stage.querySelector(`[data-line="${name}"]`);
    if (line) line.classList.toggle('active', on);
  }

  function clearLines(stage) {
    $$(stage, '.wv-lines line').forEach((line) => line.classList.remove('active'));
  }

  /** Play / Next step / Reset controls for an animation made of steps. */
  function stepper(root, steps, tools, onReset) {
    addSpeed(root);
    const btnPlay = $(root, '[data-act="play"]');
    const btnNext = $(root, '[data-act="next"]');
    const btnReset = $(root, '[data-act="reset"]');
    const items = $$(root, '.wv-steps > li');
    let index = 0;
    let busy = false;
    let playing = false;

    const mark = (current) => {
      items.forEach((li, k) => {
        li.classList.toggle('is-current', k === current);
        li.classList.toggle('is-done', k < current);
      });
    };

    const sync = () => {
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
    };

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

    function reset() {
      tools.cancel();
      index = 0;
      busy = false;
      playing = false;
      mark(-1);
      onReset();
      sync();
    }

    btnPlay.addEventListener('click', async () => {
      if (playing) {
        playing = false; // stops after the current step
        sync();
        return;
      }
      if (index >= steps.length) reset();
      playing = true;
      sync();
      while (playing && index < steps.length) {
        if (!(await runOne())) return;
        if (playing && index < steps.length) {
          try {
            await tools.wait(1000);
          } catch (e) {
            return;
          }
        }
      }
      playing = false;
      sync();
    });

    btnNext.addEventListener('click', () => {
      if (!busy && index < steps.length) runOne();
    });

    btnReset.addEventListener('click', reset);
    reset();
  }

  /* ------------------------------------------------------------------ */
  /* 5. Anatomy (URL, HTML element, CSS rule, HTTP message)            */
  /* ------------------------------------------------------------------ */

  /**
   * Anatomy: clickable parts of a URL, an HTML element, a CSS rule or an HTTP
   * message. Each part has data-k; its explanation lives in the HTML inside
   * .wv-explain-src > [data-for="k"]. Optional extras:
   *   data-linked="#id"       elements with the same data-k there are highlighted too
   *   data-values="a|b|c"     clicking the part cycles its text through the values and
   *   data-prop / data-target sets that CSS property on the target inside [data-preview]
   */
  function initAnatomy(root) {
    const parts = $$(root, '[data-k]').filter((p) => !p.closest('.wv-explain-src'));
    const explain = $(root, '.wv-explain');
    const src = $(root, '.wv-explain-src');
    const linked = root.dataset.linked ? document.querySelector(root.dataset.linked) : null;
    const preview = $(root, '[data-preview]');

    function select(part) {
      const k = part.dataset.k;
      parts.forEach((p) => p.classList.toggle('is-on', p.dataset.k === k));
      if (linked) {
        $$(linked, '[data-k]').forEach((el) => el.classList.toggle('is-lit', el.dataset.k === k));
      }
      const text = src && src.querySelector(`[data-for="${k}"]`);
      if (text) explain.innerHTML = text.innerHTML;
      const color = getComputedStyle(part).getPropertyValue('--c').trim();
      explain.style.borderLeftColor = color || '';
    }

    function cycle(part) {
      const values = part.dataset.values.split('|');
      const next = values[(values.indexOf(part.textContent.trim()) + 1) % values.length];
      part.textContent = next;
      const target = preview && (part.dataset.target ? $(preview, part.dataset.target) : preview);
      if (target) target.style.setProperty(part.dataset.prop, next);
      part.classList.remove('wv-popped');
      void part.offsetWidth;
      part.classList.add('wv-popped');
    }

    parts.forEach((p) => {
      p.addEventListener('mouseenter', () => select(p));
      p.addEventListener('focus', () => select(p));
      p.addEventListener('click', () => {
        select(p);
        if (p.dataset.values) cycle(p);
      });
    });
  }

  /** Move an SVG group along a path at a constant speed. Resolves early if isStale() turns true. */
  function moveAlong(g, path, duration, isStale) {
    return new Promise((resolve) => {
      const length = path.getTotalLength();
      const place = (at) => {
        const p = path.getPointAtLength(at);
        g.setAttribute('transform', `translate(${p.x} ${p.y})`);
      };
      const start = performance.now();
      duration /= speedOf(g);
      const tick = (now) => {
        if (isStale()) {
          resolve();
          return;
        }
        const t = Math.min((now - start) / duration, 1);
        place(t * length);
        if (t < 1) requestAnimationFrame(tick);
        else resolve();
      };
      place(0);
      requestAnimationFrame(tick);
    });
  }

  /* ------------------------------------------------------------------ */

  const registry = { anatomy: initAnatomy };

  /** Wire up every [data-wv] element whose name is in `inits` (and not yet wired). */
  function register(inits) {
    Object.assign(registry, inits);
    document.querySelectorAll('[data-wv]').forEach((el) => {
      const init = registry[el.dataset.wv];
      if (!init || el.dataset.wvReady) return;
      el.dataset.wvReady = 'true';
      init(el);
    });
  }

  window.Visuals = {
    STOP, reduced, sleep, wait, speedOf, addSpeed, $, $$, esc, pop, explainer, onPoint,
    stageTools, setActive, setLine, clearLines, stepper, initAnatomy, moveAlong,
    register,
  };

  // Auto-wire built-in widgets (such as data-wv="anatomy") on pages that load
  // visuals.js standalone without a separate page-specific visuals script.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => register({}), { once: true });
  } else {
    register({});
  }
})();
