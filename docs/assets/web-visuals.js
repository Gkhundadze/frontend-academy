/**
 * Web Fundamentals: animated illustrations (experimental).
 *
 * Every widget is an element with data-wv="<name>"; the matching init
 * function below wires it up. Widgets:
 *   journey  – what happens when you visit a website (step by step)
 *   dns      – a DNS lookup through root, TLD and authoritative servers
 *   status   – HTTP status code simulator with a mini Network panel
 *   layers   – one page with HTML / CSS / JavaScript switched on and off
 *   url      – clickable URL anatomy
 *   paths    – follow a relative path through a folder tree
 *
 * With prefers-reduced-motion the messages don't fly: each one appears
 * in the middle of its route for a moment instead.
 */
(() => {
  'use strict';

  /** Thrown inside a running animation when the user resets it. */
  const STOP = Symbol('stop');

  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const $ = (root, sel) => root.querySelector(sel);
  const $$ = (root, sel) => Array.from(root.querySelectorAll(sel));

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
        duration: reduced() ? 900 : 1200,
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
      await sleep(ms);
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
      btnPlay.textContent = playing ? '⏸ Pause' : done ? '↻ Replay' : index > 0 ? '▶ Continue' : '▶ Play';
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
  /* 1. The journey of a request                                          */
  /* ------------------------------------------------------------------ */

  function initJourney(root) {
    const stage = $(root, '.wv-stage');
    const tools = stageTools(stage);
    const caption = $(root, '.wv-caption');
    const url = $(root, '.wv-url');
    const lock = $(root, '.wv-lock');
    const page = $(root, '.wv-pg');
    const record = $(root, '.wv-record');
    const say = (html) => {
      caption.innerHTML = html;
    };
    const sent = (name) => $(root, `[data-file="${name}"]`).classList.add('is-sent');
    const timeline = (...names) => names.forEach((n) => $(root, `[data-wf="${n}"]`).classList.add('is-on'));

    const steps = [
      async () => {
        setActive(stage, ['browser']);
        say('<strong>1.</strong> You type the address and press Enter. The browser only knows a <em>name</em>; it doesn\'t know where that server is yet.');
        const text = 'www.example.com';
        for (let k = 1; k <= text.length; k++) {
          url.textContent = text.slice(0, k);
          await tools.wait(reduced() ? 0 : 70);
        }
        await tools.wait(300);
      },
      async () => {
        setActive(stage, ['browser', 'dns']);
        setLine(stage, 'dns', true);
        say('<strong>2.</strong> <strong>DNS lookup:</strong> the browser asks a DNS server for the IP address of <code>www.example.com</code>, like looking up a name in a phone book.');
        await tools.packet('browser', 'dns', 'www.example.com = ?');
        record.hidden = false;
        await tools.wait(400);
        await tools.packet('dns', 'browser', '93.184.215.14', 'ok');
        timeline('dns');
        setLine(stage, 'dns', false);
      },
      async () => {
        setActive(stage, ['browser', 'server']);
        setLine(stage, 'server', true);
        say('<strong>3.</strong> The browser connects to <code>93.184.215.14</code>. With HTTPS they first agree on encryption (that\'s the 🔒), then the browser sends an <strong>HTTP request</strong>: <code>GET /</code>.');
        await tools.packet('browser', 'server', 'hello 🤝', 'info');
        timeline('tcp');
        await tools.packet('server', 'browser', 'certificate 🔒', 'info');
        timeline('tls');
        lock.hidden = false;
        await tools.packet('browser', 'server', 'GET /');
      },
      async () => {
        say('<strong>4.</strong> The server finds <code>index.html</code> and sends it back with the status code <code>200 OK</code>. The browser can already show the bare HTML.');
        sent('index.html');
        await tools.wait(400);
        await tools.packet('server', 'browser', '200 OK · index.html', 'ok');
        timeline('wait', 'html');
        page.classList.add('is-html');
      },
      async () => {
        say('<strong>5.</strong> While reading the HTML, the browser finds <code>&lt;link&gt;</code>, <code>&lt;script&gt;</code> and <code>&lt;img&gt;</code> tags and requests those files too, several at the same time.');
        const files = ['style.css', 'app.js', 'photo.jpg'];
        await Promise.all(files.map(async (f, k) => {
          await tools.wait(k * 250);
          await tools.packet('browser', 'server', 'GET ' + f);
        }));
        files.forEach(sent);
        await Promise.all(files.map(async (f, k) => {
          await tools.wait(k * 250);
          await tools.packet('server', 'browser', f, 'ok');
          timeline(['css', 'js', 'img'][k]);
        }));
      },
      async () => {
        setLine(stage, 'server', false);
        setActive(stage, ['browser']);
        say('<strong>6.</strong> The browser puts everything together: CSS styles the page, the image appears and JavaScript makes the button work. Usually all of this takes less than a second.');
        page.classList.add('is-css');
        await tools.wait(600);
        page.classList.add('is-img');
        await tools.wait(600);
        page.classList.add('is-js');
        timeline('render');
        say('<strong>6.</strong> The browser puts everything together: CSS styles the page, the image appears and JavaScript makes the button work. The timeline above shows the whole load took about <strong>380 ms</strong>. In real DevTools you find this in the <strong>Network</strong> panel (the "Waterfall" column).');
      },
    ];

    stepper(root, steps, tools, () => {
      url.textContent = '';
      lock.hidden = true;
      record.hidden = true;
      page.className = 'wv-pg';
      $$(root, '.is-sent').forEach((el) => el.classList.remove('is-sent'));
      $$(root, '[data-wf]').forEach((el) => el.classList.remove('is-on'));
      setActive(stage, []);
      clearLines(stage);
      say('Press <strong>▶ Play</strong> to watch the whole trip, or <strong>Next step</strong> to go one step at a time.');
    });
  }

  /* ------------------------------------------------------------------ */
  /* 2. DNS lookup                                                        */
  /* ------------------------------------------------------------------ */

  function initDns(root) {
    const stage = $(root, '.wv-stage');
    const tools = stageTools(stage);
    const caption = $(root, '.wv-caption');
    const select = $(root, 'select');
    const btnLookup = $(root, '[data-act="lookup"]');
    const btnClear = $(root, '[data-act="clear"]');
    const cacheList = $(root, '.wv-cache-list');
    const timer = $(root, '.wv-timer strong');
    const tldName = $(root, '[data-actor="tld"] .wv-node-name');
    const authName = $(root, '[data-actor="auth"] .wv-node-name');
    const say = (html) => {
      caption.innerHTML = html;
    };

    // Example addresses (198.51.100.x and 203.0.113.x are reserved for documentation)
    const IPS = { 'example.com': '93.184.215.14', 'example.org': '198.51.100.24', 'example.ge': '203.0.113.7' };
    const TTL = 60;
    const cache = new Map(); // domain -> { li, left, interval }

    function renderEntry(domain) {
      const entry = cache.get(domain);
      entry.li.innerHTML = `${domain} → ${IPS[domain]} <span class="ttl">(${entry.left}s)</span>`;
    }

    function addToCache(domain) {
      const li = document.createElement('li');
      const entry = { li, left: TTL, interval: 0 };
      cache.set(domain, entry);
      cacheList.appendChild(li);
      renderEntry(domain);
      entry.interval = setInterval(() => {
        entry.left--;
        if (entry.left <= 0) {
          removeFromCache(domain);
        } else {
          renderEntry(domain);
        }
      }, 1000);
    }

    function removeFromCache(domain) {
      const entry = cache.get(domain);
      if (!entry) return;
      clearInterval(entry.interval);
      entry.li.remove();
      cache.delete(domain);
    }

    function showNames() {
      const domain = select.value;
      tldName.textContent = '.' + domain.split('.').pop();
      authName.textContent = domain;
    }

    select.addEventListener('change', showNames);
    showNames();

    async function hop(from, to, question, answer, kind) {
      setActive(stage, [from, to]);
      setLine(stage, to === 'resolver' ? from : to, true);
      await tools.packet(from, to, question);
      await tools.wait(250);
      await tools.packet(to, from, answer, kind);
      setLine(stage, to === 'resolver' ? from : to, false);
    }

    btnLookup.addEventListener('click', async () => {
      const domain = select.value;
      const ip = IPS[domain];
      const tld = '.' + domain.split('.').pop();
      btnLookup.disabled = true;
      select.disabled = true;
      timer.textContent = '…';
      try {
        setActive(stage, ['you', 'resolver']);
        setLine(stage, 'you', true);
        say(`Your computer asks the <strong>resolver</strong> (usually run by your internet provider): "Where is <code>${domain}</code>?"`);
        await tools.packet('you', 'resolver', domain + ' ?');

        if (cache.has(domain)) {
          const entry = cache.get(domain);
          entry.li.classList.add('is-hit');
          say('The resolver <strong>remembers</strong> the answer from last time (it\'s in its <strong>cache</strong>), so it answers immediately. No other server is asked.');
          await tools.wait(600);
          await tools.packet('resolver', 'you', ip, 'ok');
          entry.li.classList.remove('is-hit');
          timer.textContent = '≈ 1 ms (answer from the cache)';
          return;
        }

        setLine(stage, 'you', false);
        say(`The resolver doesn't know yet, so it starts at the top. The <strong>root server</strong> knows who manages every ending: <code>.com</code>, <code>.org</code>, <code>.ge</code>…`);
        await hop('resolver', 'root', domain + ' ?', `ask the ${tld} servers`, 'info');

        say(`The <strong>${tld} server</strong> (TLD = top-level domain) doesn't know the IP either, but it knows which server is responsible for <code>${domain}</code>.`);
        await hop('resolver', 'tld', domain + ' ?', `ask ns1.${domain}`, 'info');

        say(`The <strong>authoritative server</strong> of <code>${domain}</code> has the real answer: the IP address.`);
        await hop('resolver', 'auth', domain + ' ?', ip, 'ok');

        addToCache(domain);
        setActive(stage, ['resolver', 'you']);
        setLine(stage, 'you', true);
        say(`The resolver saves the answer in its cache for ${TTL} seconds (the <abbr title="Time to live">TTL</abbr>) and sends it back. Now the browser can connect to <code>${ip}</code>. Press <strong>Look up</strong> again to see the cache at work.`);
        await tools.packet('resolver', 'you', ip, 'ok');
        timer.textContent = '≈ 120 ms (4 servers asked)';
      } catch (e) {
        if (e !== STOP) throw e;
      } finally {
        btnLookup.disabled = false;
        select.disabled = false;
        setActive(stage, []);
        clearLines(stage);
      }
    });

    btnClear.addEventListener('click', () => {
      Array.from(cache.keys()).forEach(removeFromCache);
      say('Cache cleared. The next lookup has to ask all the servers again.');
      timer.textContent = '–';
    });
  }

  /* ------------------------------------------------------------------ */
  /* 3. Status code simulator                                             */
  /* ------------------------------------------------------------------ */

  function initStatus(root) {
    const stage = $(root, '.wv-stage');
    const tools = stageTools(stage);
    const caption = $(root, '.wv-caption');
    const url = $(root, '.wv-url');
    const lock = $(root, '.wv-lock');
    const view = $(root, '.wv-viewport');
    const note = $(root, '.wv-server-note');
    const server = $(root, '[data-actor="server"]');
    const cacheBox = $(root, '.wv-cache');
    const tbody = $(root, '.wv-network tbody');
    const buttons = $$(root, '[data-code]');
    let running = false;

    const say = (html) => {
      caption.innerHTML = html;
    };
    const show = (html) => {
      view.innerHTML = html;
    };
    const setUrl = (text, secure) => {
      url.textContent = text;
      lock.hidden = !secure;
    };

    function log(name, code, time) {
      const empty = $(tbody, '.empty');
      if (empty) empty.remove();
      const tr = document.createElement('tr');
      tr.className = 'is-new';
      tr.innerHTML = `<td>${name}</td><td class="s${String(code)[0]}">${code}</td><td>${time}</td>`;
      tbody.appendChild(tr);
      while (tbody.children.length > 6) tbody.firstElementChild.remove();
    }

    const PAGE = '<div class="wv-res"><b>About us</b><i></i><i class="short"></i><i></i></div>';
    const HOME = '<div class="wv-res"><b>🏠 Home</b><i></i><i></i><i class="short"></i></div>';

    const scenarios = {
      200: async () => {
        setUrl('example.com/about', true);
        say('The browser asks for <code>/about</code>…');
        await tools.packet('browser', 'server', 'GET /about');
        note.textContent = '✔ found about.html';
        await tools.wait(300);
        await tools.packet('server', 'browser', '200 OK', 'ok');
        show(PAGE);
        log('about', 200, '84 ms');
        say('<code>200 OK</code>: the file exists and was sent. This is the code you want to see.');
      },
      301: async () => {
        setUrl('http://example.com', false);
        say('The browser asks for the old, not secure <code>http://</code> address…');
        await tools.packet('browser', 'server', 'GET http://…');
        note.textContent = '↪ moved to https://';
        await tools.wait(300);
        await tools.packet('server', 'browser', '301 → https://', 'warn');
        log('example.com', 301, '35 ms');
        say('<code>301 Moved Permanently</code>: "this page now lives at another address". The browser follows the new address by itself…');
        await tools.wait(700);
        setUrl('https://example.com', true);
        await tools.packet('browser', 'server', 'GET https://…');
        note.textContent = '✔ found index.html';
        await tools.packet('server', 'browser', '200 OK', 'ok');
        show(HOME);
        log('example.com', 200, '92 ms');
        say('A redirect (<code>301</code>) and then <code>200 OK</code>. That\'s why typing <code>http://</code> still lands you on the secure site.');
      },
      304: async () => {
        setUrl('example.com/logo.png', true);
        say('The browser already has <code>logo.png</code> in its cache, so it only asks: "has it changed since my copy?"');
        await tools.packet('browser', 'server', 'GET logo.png (I have v1)');
        note.textContent = '= still v1, unchanged';
        await tools.wait(300);
        await tools.packet('server', 'browser', '304 Not Modified', 'info');
        cacheBox.classList.add('is-used');
        show('<div class="wv-res"><div class="wv-res-img"></div><small>logo.png from the cache</small></div>');
        log('logo.png', 304, '12 ms');
        say('<code>304 Not Modified</code>: nothing new to download, the browser uses its saved copy. Faster pages, less data.');
      },
      404: async () => {
        setUrl('example.com/abuot', true);
        say('A typo in the address: <code>/abuot</code> instead of <code>/about</code>…');
        await tools.packet('browser', 'server', 'GET /abuot');
        note.textContent = '🔎 searching…';
        await tools.wait(900);
        note.textContent = '✘ no such file';
        await tools.packet('server', 'browser', '404 Not Found', 'err');
        show('<div class="wv-res err"><div class="big">404</div><small>Page not found</small></div>');
        log('abuot', 404, '41 ms');
        say('<code>404 Not Found</code>: the server works, but that file doesn\'t exist. Check the link or the file path. (<strong>4xx</strong> = the request is wrong.)');
      },
      500: async () => {
        setUrl('example.com/checkout', true);
        say('The browser asks for the checkout page…');
        await tools.packet('browser', 'server', 'GET /checkout');
        server.classList.add('is-broken');
        note.textContent = '🔥 the server code crashed';
        await tools.wait(1000);
        await tools.packet('server', 'browser', '500 Server Error', 'err');
        show('<div class="wv-res err"><div class="big">500</div><small>Something went wrong</small></div>');
        log('checkout', 500, '1.2 s');
        say('<code>500 Internal Server Error</code>: a bug or crash on the server. Your HTML and your browser are fine; only the server\'s developers can fix it. (<strong>5xx</strong> = the server is wrong.)');
      },
    };

    buttons.forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (running) return;
        running = true;
        buttons.forEach((b) => {
          b.disabled = true;
        });
        show('');
        note.textContent = '';
        server.classList.remove('is-broken');
        cacheBox.classList.remove('is-used');
        setActive(stage, ['browser', 'server']);
        setLine(stage, 'server', true);
        try {
          await scenarios[btn.dataset.code]();
        } catch (e) {
          if (e !== STOP) throw e;
        } finally {
          running = false;
          buttons.forEach((b) => {
            b.disabled = false;
          });
          setActive(stage, []);
          clearLines(stage);
        }
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 4. HTML / CSS / JavaScript layers                                    */
  /* ------------------------------------------------------------------ */

  function initLayers(root) {
    const mini = $(root, '.wv-mini');
    const empty = $(root, '.wv-mini-empty');
    const caption = $(root, '.wv-caption');
    const like = $(root, '.m-like');
    const count = $(root, '.m-count');
    const toggles = $$(root, '[data-layer]');
    let likes = 0;

    const on = (name) => $(root, `[data-layer="${name}"]`).getAttribute('aria-pressed') === 'true';

    function render() {
      const html = on('html');
      const css = on('css');
      const js = on('js');
      mini.hidden = !html;
      empty.hidden = html;
      mini.classList.toggle('has-css', css);
      mini.classList.toggle('has-js', js);

      let text;
      if (!html) {
        text = 'Without HTML there is nothing at all: CSS has nothing to style and JavaScript has no button to listen to.';
      } else if (css && js) {
        text = '⚡ <strong>HTML + CSS + JavaScript:</strong> content, looks and behavior. Click <strong>♥ Like</strong>!';
      } else if (css) {
        text = '🎨 <strong>HTML + CSS:</strong> the same content, now with colors, fonts, spacing and layout. But the ♥ button still does nothing.';
      } else if (js) {
        text = '⚡ <strong>HTML + JavaScript:</strong> the button works, but the page still has the browser\'s plain default look.';
      } else {
        text = '🦴 <strong>Only HTML:</strong> all the content is there, in the browser\'s default look: black serif text, blue underlined links, a plain button. Try clicking ♥ Like.';
      }
      caption.innerHTML = text;
    }

    toggles.forEach((btn) => {
      btn.addEventListener('click', () => {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('aria-pressed') !== 'true'));
        render();
      });
    });

    like.addEventListener('click', () => {
      if (!mini.classList.contains('has-js')) {
        caption.innerHTML = 'Nothing happens: without JavaScript, nobody is listening for the click. Switch on <strong>⚡ JavaScript</strong>.';
        return;
      }
      likes++;
      count.textContent = String(likes);
      like.classList.remove('pop');
      void like.offsetWidth; // restart the animation
      like.classList.add('pop');
    });

    $$(root, '.m-nav a').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
    render();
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

  /* ------------------------------------------------------------------ */
  /* 6. Relative path walker                                              */
  /* ------------------------------------------------------------------ */

  function initPaths(root) {
    const tools = stageTools(root);
    const rows = $$(root, '.wv-tree li');
    const log = $(root, '.wv-path-log');
    const buttons = $$(root, '[data-path]');
    const START = ['pages']; // folder of pages/about.html
    const row = (path) => rows.find((li) => li.dataset.node === path);

    function cursor(path, cls = 'is-cursor') {
      rows.forEach((li) => li.classList.remove('is-cursor'));
      const li = row(path);
      if (li) li.classList.add(cls);
    }

    function say(html, cls) {
      const li = document.createElement('li');
      li.innerHTML = html;
      if (cls) li.className = cls;
      log.appendChild(li);
    }

    const folderName = (dir) => (dir.length ? dir.join('/') + '/' : 'my-website/');

    buttons.forEach((btn) => {
      btn.addEventListener('click', async () => {
        tools.cancel();
        const path = btn.dataset.path;
        rows.forEach((li) => li.classList.remove('is-cursor', 'is-found', 'is-error'));
        log.innerHTML = '';
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        try {
          let dir = START.slice();
          let segments = path.split('/');
          if (path.startsWith('/')) {
            dir = [];
            segments = segments.slice(1);
            cursor('');
            say('<code>/</code> at the start: begin at the <strong>root</strong> of the website, <code>my-website/</code>.');
          } else {
            cursor(dir.join('/'));
            say(`Start in the folder of the current file: <code>${folderName(dir)}</code>`);
          }
          await tools.wait(900);

          for (let k = 0; k < segments.length; k++) {
            const seg = segments[k];
            const last = k === segments.length - 1;
            if (seg === '..') {
              dir.pop();
              cursor(dir.join('/'));
              say(`<code>..</code> = go up one folder → <code>${folderName(dir)}</code>`);
            } else if (seg === '.' || seg === '') {
              continue;
            } else {
              const target = [...dir, seg].join('/');
              if (!row(target)) {
                rows.forEach((li) => li.classList.remove('is-cursor'));
                say(`<code>${seg}</code>: there is no <code>${target}${last ? '' : '/'}</code> here → the browser gets <strong>404 Not Found</strong>.`, 'bad');
                return;
              }
              if (last) {
                cursor(target, 'is-found');
                say(`✅ Found <code>${target}</code>`, 'ok');
              } else {
                dir.push(seg);
                cursor(target);
                say(`<code>${seg}/</code> = go into the folder <code>${target}/</code>`);
              }
            }
            await tools.wait(900);
          }
        } catch (e) {
          if (e !== STOP) throw e;
        }
      });
    });
  }

  /* ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ */
  /* 7. Packets: data travels in pieces, on different routes              */
  /* ------------------------------------------------------------------ */

  /** Move an SVG group along a path at a constant speed. Resolves early if isStale() turns true. */
  function moveAlong(g, path, duration, isStale) {
    return new Promise((resolve) => {
      const length = path.getTotalLength();
      const place = (at) => {
        const p = path.getPointAtLength(at);
        g.setAttribute('transform', `translate(${p.x} ${p.y})`);
      };
      const start = performance.now();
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

  function initPackets(root) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = $(root, 'svg');
    const caption = $(root, '.wv-caption');
    const btnSend = $(root, '[data-act="send"]');
    const cutBox = $(root, '[data-act="cut"]');
    const slots = $$(root, '.wv-slot');
    const assembled = $(root, '.wv-assembled');

    const N = {
      server: [585, 115], laptop: [55, 115],
      r1: [190, 48], r2: [190, 182], r3: [320, 115], r4: [450, 48], r5: [450, 182],
    };
    const EDGES = [
      ['server', 'r4'], ['server', 'r5'], ['r4', 'r1'], ['r4', 'r3'], ['r5', 'r3'],
      ['r5', 'r2'], ['r3', 'r1'], ['r3', 'r2'], ['r1', 'laptop'], ['r2', 'laptop'],
    ];
    const ROUTES = [
      ['server', 'r4', 'r1', 'laptop'],
      ['server', 'r4', 'r3', 'r1', 'laptop'],
      ['server', 'r5', 'r3', 'r2', 'laptop'],
      ['server', 'r5', 'r2', 'laptop'],
    ];

    const make = (tag, attrs, parent = svg) => {
      const el = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      parent.appendChild(el);
      return el;
    };
    const text = (attrs, content, parent) => {
      const t = make('text', attrs, parent);
      t.textContent = content;
      return t;
    };

    const cables = {};
    EDGES.forEach(([a, b]) => {
      cables[`${a}-${b}`] = make('line', { class: 'cable', x1: N[a][0], y1: N[a][1], x2: N[b][0], y2: N[b][1] });
    });
    const cable = (a, b) => cables[`${a}-${b}`] || cables[`${b}-${a}`];
    const cutMark = text({ class: 'cutmark', x: 320, y: 40, 'text-anchor': 'middle' }, '✂️ cut');

    ['r1', 'r2', 'r3', 'r4', 'r5'].forEach((k) => make('circle', { class: 'router', cx: N[k][0], cy: N[k][1], r: 12 }));
    text({ class: 'small', x: 320, y: 146, 'text-anchor': 'middle' }, 'router');

    make('rect', { class: 'device', x: 16, y: 92, width: 78, height: 46, rx: 7 });
    text({ class: 'emoji', x: 55, y: 123, 'text-anchor': 'middle' }, '💻');
    text({ class: 'label', x: 55, y: 158, 'text-anchor': 'middle' }, 'Your browser');
    make('rect', { class: 'device', x: 556, y: 80, width: 58, height: 70, rx: 7 });
    text({ class: 'emoji', x: 585, y: 123, 'text-anchor': 'middle' }, '🖥️');
    text({ class: 'label', x: 585, y: 170, 'text-anchor': 'middle' }, 'Server');

    const routes = ROUTES.map((r) => make('path', { class: 'route', d: 'M' + r.map((n) => N[n].join(' ')).join(' L ') }));
    const layer = make('g', {});

    function showCut() {
      cable('r4', 'r1').classList.toggle('is-cut', cutBox.checked);
      cutMark.style.visibility = cutBox.checked ? 'visible' : 'hidden';
    }
    cutBox.addEventListener('change', showCut);
    showCut();

    let token = 0;
    btnSend.addEventListener('click', async () => {
      const my = ++token;
      const stale = () => my !== token;
      btnSend.disabled = true;
      cutBox.disabled = true;
      layer.replaceChildren();
      Object.values(cables).forEach((c) => c.classList.remove('active'));
      slots.forEach((s) => {
        s.textContent = '?';
        s.className = 'wv-slot';
      });
      assembled.hidden = true;

      const cut = cutBox.checked;
      // Packet 1 waits in a busy router, so it arrives last
      const plan = [
        { n: 1, route: 2, slow: 1.45 },
        { n: 2, route: cut ? 1 : 0, slow: 1 },
        { n: 3, route: 3, slow: 1 },
        { n: 4, route: 1, slow: 1 },
      ];
      caption.innerHTML = 'The server cuts the page into small, numbered <strong>packets</strong> and sends each one off. Every router passes a packet on to a neighbour that is closer to you.' +
        (cut ? ' One cable is cut, so the routers send those packets around it.' : '');

      const order = [];
      await Promise.all(plan.map(async (p, k) => {
        await sleep(k * 380);
        if (stale()) return;
        const nodes = ROUTES[p.route];
        nodes.slice(1).forEach((n, i) => cable(nodes[i], n).classList.add('active'));
        const g = make('g', { class: 'pk' }, layer);
        make('circle', { r: 12 }, g);
        text({ 'text-anchor': 'middle', y: 4 }, String(p.n), g);
        const duration = routes[p.route].getTotalLength() * 5.5 * p.slow;
        if (reduced()) {
          g.style.visibility = 'hidden';
          await sleep(duration / 3);
        } else {
          await moveAlong(g, routes[p.route], duration, stale);
        }
        if (stale()) return;
        g.remove();
        order.push(p.n);
        const slot = slots[p.n - 1];
        slot.textContent = String(p.n);
        slot.classList.add('is-in');
        caption.innerHTML = `Packet <strong>${p.n}</strong> arrived (${order.length} of 4). Arrival order so far: <strong>${order.join(', ')}</strong>.`;
      }));
      if (stale()) return;

      Object.values(cables).forEach((c) => c.classList.remove('active'));
      slots.forEach((s) => s.classList.add('is-done'));
      assembled.hidden = false;
      caption.innerHTML = `The packets arrived as <strong>${order.join(', ')}</strong>, not 1, 2, 3, 4: each took its own route, and one waited in a busy router. Their numbers let your computer put them back in order, and it asks again for any packet that gets lost.` +
        (cut
          ? ' A cable was cut, yet everything arrived: the routers simply used another path. The internet was designed to keep working when parts of it break.'
          : ' Now tick <strong>Cut a cable</strong> and send again.');
      btnSend.textContent = '↻ Send again';
      btnSend.disabled = false;
      cutBox.disabled = false;
    });
  }

  /* ------------------------------------------------------------------ */
  /* 8. Rendering: from code to pixels                                    */
  /* ------------------------------------------------------------------ */

  function initRender(root) {
    const tools = stageTools(root);
    const caption = $(root, '.wv-caption');
    const screen = $(root, '.wv-rp-screen');
    const screenBtn = $(screen, '.f-btn');
    const treeBtnText = $(root, '[data-n="button"] .txt');
    const say = (html) => {
      caption.innerHTML = html;
    };
    const node = (id) => $(root, `[data-n="${id}"]`);
    const read = (id) => {
      $$(root, '.ln.is-read').forEach((l) => l.classList.remove('is-read'));
      if (id) $(root, `[data-l="${id}"]`).classList.add('is-read');
    };

    const steps = [
      async () => {
        say('<strong>1. HTML → DOM.</strong> The browser reads the HTML from top to bottom and builds a tree of objects: the <strong>DOM</strong> (Document Object Model). Every tag becomes a node; JavaScript will work with this tree later.');
        for (const [line, n] of [['h0', 'body'], ['h1', 'h1'], ['h2', 'intro'], ['h3', 'secret'], ['h4', 'button']]) {
          read(line);
          await tools.wait(380);
          node(n).classList.add('is-built');
          await tools.wait(220);
        }
        read('h5');
        await tools.wait(300);
        read(null);
      },
      async () => {
        say('<strong>2. CSS → CSSOM.</strong> Next it reads the CSS and works out which rules match which element (the <strong>CSSOM</strong>, CSS Object Model). Each node gets its styles.');
        for (const [line, n] of [['c1', 'h1'], ['c2', 'intro'], ['c3', 'secret'], ['c4', 'button']]) {
          read(line);
          await tools.wait(380);
          node(n).classList.add('has-style');
          await tools.wait(220);
        }
        read(null);
      },
      async () => {
        say('<strong>3. Render tree.</strong> DOM + styles together, keeping only what will be <em>visible</em>. <code>p.secret</code> has <code>display: none</code>, so it is left out (it still exists in the DOM). The whole <code>&lt;head&gt;</code> is left out too.');
        node('secret').classList.add('is-removed');
        await tools.wait(800);
      },
      async () => {
        say('<strong>4. Layout.</strong> The browser calculates the exact position and size of every box, in pixels, for this screen width. (This step is also called <em>reflow</em>.)');
        screen.classList.add('is-layout');
        for (const f of $$(screen, '.f')) {
          f.classList.add('is-on');
          await tools.wait(450);
        }
      },
      async () => {
        say('<strong>5. Paint.</strong> Finally it fills in the pixels: text, colors, backgrounds, borders and images. Now you see the page. All five steps usually take a few milliseconds.');
        screen.classList.add('is-paint');
        await tools.wait(800);
      },
      async () => {
        say('<strong>6. Something changes.</strong> JavaScript changes the button text, so the browser repeats <strong>layout and paint</strong> for the affected part. Changes that move or resize boxes cost the most; that\'s why smooth animations use <code>transform</code> and <code>opacity</code> (see <a href="css-transitions-animations.html">Transitions &amp; Animations</a>).');
        read('j1');
        await tools.wait(600);
        treeBtnText.textContent = '"Ordered ✓"';
        screenBtn.textContent = 'Ordered ✓';
        screenBtn.dataset.size = 'button · 104 × 30';
        screen.classList.add('is-reflow');
        await tools.wait(1100);
        screen.classList.remove('is-reflow');
        read(null);
      },
    ];

    stepper(root, steps, tools, () => {
      read(null);
      $$(root, '[data-n]').forEach((n) => n.classList.remove('is-built', 'has-style', 'is-removed'));
      screen.className = 'wv-rp-screen';
      $$(screen, '.f').forEach((f) => f.classList.remove('is-on'));
      treeBtnText.textContent = '"Order"';
      screenBtn.textContent = 'Order';
      screenBtn.dataset.size = 'button · 72 × 30';
      say('Press <strong>▶ Play</strong> to watch the browser turn this code into a page, or <strong>Next step</strong> to go one step at a time.');
    });
  }

  /* ------------------------------------------------------------------ */
  /* 9. Simulated DevTools                                                */
  /* ------------------------------------------------------------------ */

  function initDevtools(root) {
    const caption = $(root, '.wv-caption');
    const say = (html) => {
      caption.innerHTML = html;
    };
    const pageBox = $(root, '.wv-dt-page');
    const site = $(root, '.wv-dt-site');
    const overlay = $(root, '.wv-dt-overlay');
    const tabs = $$(root, '[role="tab"]');
    const panes = $$(root, '[data-pane]');
    const el = (name) => $(site, `[data-el="${name}"]`);

    const INTRO = {
      elements: '<strong>Elements</strong> shows the live DOM. Hover a line to highlight the element on the page, click it to see and <em>edit</em> its CSS. Or switch on 🔍 and click something in the page.',
      console: '<strong>Console</strong> lists messages and errors from the page. Click a red error to see what it means, or type JavaScript and press Enter.',
      network: '<strong>Network</strong> shows every file the page downloads, with its status code, size and time. Click a row for details. Spot the red one?',
      sources: '<strong>Sources</strong> is the debugger. Click a line number (5 or 6) to set a <strong>breakpoint</strong>, then click <strong>Order</strong> in the page: the code stops there and you can run it line by line.',
    };

    /* --- Tabs --- */
    function openTab(name, quiet) {
      tabs.forEach((t) => {
        const on = t.dataset.tab === name;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panes.forEach((p) => {
        p.hidden = p.dataset.pane !== name;
      });
      if (name !== 'elements') hideOverlay();
      if (name === 'network' && !netLoaded) reload();
      if (!quiet) say(INTRO[name]);
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => openTab(t.dataset.tab));
      t.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        openTab(next.dataset.tab);
      });
    });

    /* --- Elements --- */
    const STYLES = {
      h2: { sel: 'h2.d-title', props: { color: '#78350f', 'font-size': '22px', margin: '0 0 6px' } },
      p: { sel: '.d-text', props: { color: '#57534e', 'font-size': '14px' } },
      img: { sel: '.d-img', props: { width: '140px', border: '2px dashed #94a3b8' } },
      button: { sel: '.d-btn', props: { background: '#be123c', color: '#ffffff', padding: '6px 14px', 'border-radius': '999px' } },
    };
    Object.entries(STYLES).forEach(([name, s]) => {
      Object.entries(s.props).forEach(([prop, value]) => el(name).style.setProperty(prop, value));
    });

    const domLines = $$(root, '.wv-dt-dom [data-sel]');
    const stylesPane = $(root, '.wv-dt-styles');
    const inspectBtn = $(root, '[data-act="inspect"]');
    let selected = null;
    let inspecting = false;

    function showOverlay(name) {
      const target = el(name);
      const p = pageBox.getBoundingClientRect();
      const r = target.getBoundingClientRect();
      overlay.hidden = false;
      overlay.style.left = `${r.left - p.left}px`;
      overlay.style.top = `${r.top - p.top}px`;
      overlay.style.width = `${r.width}px`;
      overlay.style.height = `${r.height}px`;
      overlay.dataset.label = `${STYLES[name].sel}  ${Math.round(r.width)} × ${Math.round(r.height)}`;
    }
    function hideOverlay() {
      overlay.hidden = true;
    }

    function select(name) {
      selected = name;
      domLines.forEach((l) => l.classList.toggle('is-on', l.dataset.sel === name));
      showOverlay(name);
      const s = STYLES[name];
      stylesPane.innerHTML = `<div class="st-title">Styles</div><div class="st-sel">${s.sel} {</div>` +
        Object.entries(s.props).map(([prop, value]) =>
          `<label class="st-row"><span class="st-prop">${prop}</span>:&nbsp;<input class="st-val" data-prop="${prop}" value="${value}" style="width: ${value.length + 1}ch" spellcheck="false" aria-label="${prop}">;</label>`).join('') +
        '<div class="st-sel">}</div>';
      $$(stylesPane, '.st-val').forEach((input) => {
        input.addEventListener('input', () => {
          input.style.width = `${Math.max(input.value.length + 1, 3)}ch`;
          s.props[input.dataset.prop] = input.value;
          el(name).style.setProperty(input.dataset.prop, input.value);
          showOverlay(name);
          say('The page changed instantly. But this only changes <em>this browser tab</em>: reload and it\'s gone. When you like a change, copy it into your CSS file.');
        });
      });
      say(`Selected <code>${s.sel}</code>. Change a value in <strong>Styles</strong>, for example the color or <code>font-size</code>.`);
    }

    domLines.forEach((l) => {
      l.addEventListener('mouseenter', () => showOverlay(l.dataset.sel));
      l.addEventListener('focus', () => showOverlay(l.dataset.sel));
      l.addEventListener('mouseleave', () => (selected ? showOverlay(selected) : hideOverlay()));
      l.addEventListener('click', () => select(l.dataset.sel));
    });

    inspectBtn.addEventListener('click', () => {
      inspecting = !inspecting;
      inspectBtn.setAttribute('aria-pressed', String(inspecting));
      pageBox.classList.toggle('is-inspecting', inspecting);
      if (inspecting) say('Inspect mode: hover the page and click an element to select it in the DOM. (In real DevTools: <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd>, or right-click → Inspect.)');
    });
    $$(site, '[data-el]').forEach((target) => {
      target.addEventListener('mouseenter', () => {
        if (inspecting) showOverlay(target.dataset.el);
      });
      target.addEventListener('click', (e) => {
        if (!inspecting) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        inspecting = false;
        inspectBtn.setAttribute('aria-pressed', 'false');
        pageBox.classList.remove('is-inspecting');
        openTab('elements', true);
        select(target.dataset.el);
      });
    });

    /* --- Console --- */
    const out = $(root, '.wv-dt-out');
    const input = $(root, '.wv-dt-in input');
    function print(textContent, cls) {
      const line = document.createElement('div');
      line.className = 'cl ' + cls;
      line.textContent = textContent;
      out.appendChild(line);
      out.scrollTop = out.scrollHeight;
    }
    function format(v) {
      if (v === undefined) return 'undefined';
      if (typeof v === 'string') return JSON.stringify(v);
      if (v instanceof Element) return `<${v.tagName.toLowerCase()}${v.className ? ' class="' + v.className + '"' : ''}>`;
      if (v instanceof NodeList) return `NodeList(${v.length})`;
      if (typeof v === 'function') return `ƒ ${v.name || 'anonymous'}()`;
      try {
        return JSON.stringify(v);
      } catch (e) {
        return String(v);
      }
    }
    function run(code) {
      if (!code.trim()) return;
      print('› ' + code, 'cmd');
      try {
        let fn;
        try {
          fn = new Function('page', `return (${code});`);
        } catch (e) {
          fn = new Function('page', code);
        }
        print(format(fn(site)), 'res');
      } catch (e) {
        print(`✖ Uncaught ${e.name}: ${e.message}`, 'err');
      }
    }
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        run(input.value);
        input.value = '';
      }
    });
    $$(root, '[data-cmd]').forEach((b) => b.addEventListener('click', () => {
      run(b.dataset.cmd);
      input.focus();
    }));
    $$(root, '.wv-dt-out [data-explain]').forEach((b) => b.addEventListener('click', () => say(b.dataset.explain)));

    /* --- Network --- */
    const NET = [
      { name: 'index.html', status: 200, type: 'document', size: '2.1 kB', time: 80, s: 0, e: 80, info: 'The HTML page itself. It always comes first: every other file is found inside it.' },
      { name: 'style.css', status: 200, type: 'stylesheet', size: '6.4 kB', time: 40, s: 90, e: 130, info: 'Requested because of <code>&lt;link rel="stylesheet" href="style.css"&gt;</code> in the HTML.' },
      { name: 'app.js', status: 200, type: 'script', size: '3.2 kB', time: 55, s: 95, e: 150, info: 'Requested because of <code>&lt;script src="app.js"&gt;</code>.' },
      { name: 'logo.png', status: 404, type: 'image', size: '0.3 kB', time: 30, s: 100, e: 130, info: '<strong>404 Not Found:</strong> the HTML asks for <code>images/logo.png</code>, but there is no such file on the server. That\'s why the image in the page is broken. Check the spelling, upper/lower case and the folder (see <a href="#wv-paths-demo">File Paths</a> below).' },
      { name: 'inter.woff2', status: 200, type: 'font', size: '36 kB', time: 120, s: 140, e: 260, info: 'A web font requested by the CSS (<code>@font-face</code>). The biggest file, so the longest bar.' },
    ];
    const tbody = $(root, '.wv-dt-net tbody');
    const detail = $(root, '.wv-dt-detail');
    const summary = $(root, '.wv-dt-summary');
    let netLoaded = false;
    let netToken = 0;

    async function reload() {
      netLoaded = true;
      const my = ++netToken;
      tbody.innerHTML = '';
      detail.innerHTML = 'Click a row to see its details.';
      summary.textContent = 'Loading…';
      for (const r of NET) {
        if (!reduced()) await sleep(220);
        if (my !== netToken) return;
        const tr = document.createElement('tr');
        tr.className = r.status >= 400 ? 'is-err' : '';
        tr.innerHTML = `<td><button type="button" class="nm">${r.name}</button></td><td>${r.status}</td><td>${r.type}</td><td>${r.size}</td><td>${r.time} ms</td>` +
          `<td class="wf"><span class="bar"><i style="--s:${r.s};--e:${r.e}"></i></span></td>`;
        $(tr, '.nm').addEventListener('click', () => {
          $$(tbody, 'tr').forEach((row) => row.classList.remove('is-on'));
          tr.classList.add('is-on');
          detail.innerHTML = `<strong>${r.name}</strong> · status <code>${r.status}</code> · ${r.type} · ${r.size} · ${r.time} ms<br>${r.info}`;
        });
        tbody.appendChild(tr);
      }
      summary.textContent = '5 requests · 48 kB transferred · finished in 260 ms';
    }
    $(root, '[data-act="reload"]').addEventListener('click', reload);

    /* --- Sources: a tiny debugger --- */
    const orderBtn = el('button');
    const domBtnText = $(root, '.wv-dt-dom [data-sel="button"] .tx');
    const codeLines = $$(root, '.wv-dt-code [data-line]');
    const status = $(root, '.dbg-status');
    const scope = $(root, '.dbg-scope');
    const btnStep = $(root, '[data-act="step"]');
    const btnResume = $(root, '[data-act="resume"]');
    const breakpoints = new Set();
    let count = 0;
    let running = false;
    let stepping = false;
    let resumeFn = null;

    const showScope = () => {
      scope.innerHTML = `Scope: <code>count</code> = <strong>${count}</strong>`;
    };
    const highlight = (n) => codeLines.forEach((l) => l.classList.toggle('is-paused', Number(l.dataset.line) === n));
    const idleStatus = () => {
      status.textContent = breakpoints.size ? `Not paused · ${breakpoints.size} breakpoint(s)` : 'Not paused';
    };

    $$(root, '.wv-dt-code .gut').forEach((g) => {
      g.addEventListener('click', () => {
        const line = g.closest('[data-line]');
        const n = Number(line.dataset.line);
        if (breakpoints.has(n)) breakpoints.delete(n);
        else breakpoints.add(n);
        line.classList.toggle('has-bp', breakpoints.has(n));
        g.setAttribute('aria-pressed', String(breakpoints.has(n)));
        if (!running) idleStatus();
        say(breakpoints.has(n)
          ? `Breakpoint on line ${n}. Now click <strong>Order</strong> in the page.`
          : `Breakpoint on line ${n} removed.`);
      });
    });

    function pauseAt(n) {
      return new Promise((resolve) => {
        openTab('sources', true);
        highlight(n);
        pageBox.classList.add('is-paused');
        status.textContent = `⏸ Paused before line ${n}`;
        showScope();
        btnStep.disabled = false;
        btnResume.disabled = false;
        say(`Paused <strong>before</strong> line ${n} runs. Look at <strong>Scope</strong>: right now <code>count</code> is ${count}. Press <strong>Step</strong> to run just this line, or <strong>Resume</strong> to let the code finish.`);
        resumeFn = resolve;
      });
    }
    function proceed(mode) {
      if (!resumeFn) return;
      const resolve = resumeFn;
      resumeFn = null;
      stepping = mode === 'step';
      btnStep.disabled = true;
      btnResume.disabled = true;
      highlight(0);
      pageBox.classList.remove('is-paused');
      status.textContent = 'Running…';
      resolve();
    }
    btnStep.addEventListener('click', () => proceed('step'));
    btnResume.addEventListener('click', () => proceed('resume'));

    orderBtn.addEventListener('click', async () => {
      if (running) return;
      running = true;
      stepping = false;
      const program = {
        5: () => {
          count += 1;
        },
        6: () => {
          orderBtn.textContent = `Ordered (${count})`;
          domBtnText.textContent = orderBtn.textContent;
        },
      };
      let paused = false;
      for (const n of [5, 6]) {
        if (breakpoints.has(n) || stepping) {
          paused = true;
          await pauseAt(n);
        }
        program[n]();
        showScope();
      }
      if (paused) say(`The click handler finished: <code>count</code> is now ${count} and the button says "${orderBtn.textContent}". Breakpoints let you watch values change line by line instead of guessing.`);
      running = false;
      stepping = false;
      idleStatus();
    });

    showScope();
    idleStatus();
    openTab('elements', true);
    say('This is a pretend DevTools for the small page on the left. Try each tab; the real DevTools (<kbd>F12</kbd>) works the same way.');
  }

  /* ------------------------------------------------------------------ */
  /* 10. JavaScript: what happens on a click                             */
  /* ------------------------------------------------------------------ */

  function initEvent(root) {
    const stage = $(root, '.wv-stage');
    const tools = stageTools(stage);
    const caption = $(root, '.wv-caption');
    const btnLoad = $(root, '[data-act="load"]');
    const btnReset = $(root, '[data-act="reset"]');
    const clickBtn = $(root, '.wv-ev-btn');
    const msg = $(root, '.wv-ev-msg');
    const ear = $(root, '.wv-ev-ear');
    const code = $(root, '.wv-ev-code');
    const vars = $(root, '.wv-ev-vars');
    const say = (html) => {
      caption.innerHTML = html;
    };
    const run = (n) => $$(code, '.ln').forEach((l) => l.classList.toggle('is-run', Number(l.dataset.l) === n));
    let loaded = false;
    let busy = false;
    let clicks = 0;

    function reset() {
      tools.cancel();
      loaded = false;
      busy = false;
      clicks = 0;
      run(0);
      code.classList.remove('is-loaded');
      ear.hidden = true;
      msg.textContent = '';
      vars.textContent = 'clicks: (not created yet)';
      btnLoad.disabled = false;
      btnLoad.textContent = '▶ Load the page';
      clickBtn.disabled = false;
      setActive(stage, []);
      clearLines(stage);
      say('The HTML is on the screen, but the JavaScript has not run yet. Try clicking <strong>Click me</strong>, then press <strong>▶ Load the page</strong>.');
    }

    btnLoad.addEventListener('click', async () => {
      if (busy || loaded) return;
      busy = true;
      btnLoad.disabled = true;
      try {
        setActive(stage, ['js']);
        code.classList.add('is-loaded');
        say('<strong>The page loads.</strong> The browser runs <code>script.js</code> once, from top to bottom.');
        run(1);
        await tools.wait(1000);
        say('Lines 1–2 find the button and the paragraph in the DOM and keep them in variables.');
        run(2);
        await tools.wait(1000);
        run(3);
        vars.textContent = 'clicks = 0';
        say('Line 3 creates a variable <code>clicks</code> that starts at 0.');
        await tools.wait(1000);
        run(4);
        say('Line 4 adds a <strong>listener</strong>: "when this button is clicked, run this function". The function does <em>not</em> run now: the browser only remembers it.');
        setActive(stage, ['js', 'page']);
        setLine(stage, 'js', true);
        await tools.packet('js', 'page', '👂 listen for "click"', 'info');
        setLine(stage, 'js', false);
        ear.hidden = false;
        run(0);
        loaded = true;
        btnLoad.textContent = '✓ Loaded';
        say('Done. The script has finished, but the listener stays. Now click <strong>Click me</strong>.');
      } catch (e) {
        if (e !== STOP) throw e;
      } finally {
        busy = false;
        setActive(stage, []);
      }
    });

    clickBtn.addEventListener('click', async () => {
      if (busy) return;
      if (!loaded) {
        say('Nothing happens: no JavaScript has run yet, so nobody is listening for the click. Press <strong>▶ Load the page</strong> first.');
        clickBtn.classList.remove('nope');
        void clickBtn.offsetWidth;
        clickBtn.classList.add('nope');
        return;
      }
      busy = true;
      clickBtn.disabled = true;
      try {
        setActive(stage, ['page', 'js']);
        setLine(stage, 'js', true);
        say('You click. The browser creates a <strong>click event</strong> and checks: is anyone listening on this button? Yes, the listener from line 4.');
        await tools.packet('page', 'js', 'click event');
        run(4);
        await tools.wait(600);
        run(5);
        clicks += 1;
        vars.textContent = `clicks = ${clicks}`;
        say(`The function runs. Line 5 adds one: <code>clicks</code> is now ${clicks}.`);
        await tools.wait(1100);
        run(6);
        say('Line 6 changes the text of the paragraph in the DOM…');
        await tools.packet('js', 'page', 'msg.textContent = …');
        msg.textContent = `Button clicked! (${clicks})`;
        run(0);
        say(`…and the browser shows the change immediately. Every click runs the same function again. (The original example uses <code>alert()</code>, which opens a pop-up instead.)`);
      } catch (e) {
        if (e !== STOP) throw e;
      } finally {
        busy = false;
        clickBtn.disabled = false;
        setActive(stage, []);
        clearLines(stage);
      }
    });

    btnReset.addEventListener('click', reset);
    reset();
  }

  /* ------------------------------------------------------------------ */
  /* 11. Live Server and Emmet                                            */
  /* ------------------------------------------------------------------ */

  function initLive(root) {
    const stage = $(root, '.wv-stage');
    const tools = stageTools(stage);
    const caption = $(root, '.wv-caption');
    const codeBox = $(root, '.wv-ed-code');
    const dirty = $(root, '.wv-ed-dot');
    const key = $(root, '.wv-key');
    const url = $(root, '.wv-url');
    const view = $(root, '.wv-viewport');
    const say = (html) => {
      caption.innerHTML = html;
    };
    const START = ['<!DOCTYPE html>', '<html lang="en">', '<body>', '  <h1>Hello</h1>', '</body>', '</html>'];
    let lines = START.slice();

    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const color = (s) => esc(s).replace(/(&lt;\/?[!a-zA-Z0-9]+)([^&]*?)(&gt;)/g, '<span class="t">$1</span>$2<span class="t">$3</span>');
    function render(active, flash = []) {
      codeBox.innerHTML = lines.map((l, i) =>
        `<div class="el${i === active ? ' is-cur' : ''}${flash.includes(i) ? ' flash' : ''}"><span class="n">${i + 1}</span><span class="c">${color(l)}${i === active ? '<span class="caret"></span>' : ''}</span></div>`).join('');
    }
    async function type(index, before, typed, after) {
      for (let k = 1; k <= typed.length; k++) {
        lines[index] = before + typed.slice(0, k) + after;
        render(index);
        dirty.hidden = false;
        await tools.wait(reduced() ? 0 : 85);
      }
    }
    async function press(label) {
      key.textContent = label;
      key.classList.add('is-on');
      await tools.wait(800);
      key.classList.remove('is-on');
    }
    async function save(html) {
      await press('Ctrl + S');
      dirty.hidden = true;
      setLine(stage, 'live', true);
      await tools.packet('editor', 'browser', '⟳ file changed');
      setLine(stage, 'live', false);
      view.classList.add('is-loading');
      await tools.wait(500);
      view.classList.remove('is-loading');
      view.innerHTML = html;
    }

    const steps = [
      async () => {
        setActive(stage, ['editor', 'browser']);
        say('<strong>1.</strong> In VS Code, right-click <code>index.html</code> → <strong>Open with Live Server</strong>. The page opens in your browser from a small local server: <code>127.0.0.1:5500</code>.');
        setLine(stage, 'live', true);
        await tools.packet('editor', 'browser', 'open 🌐');
        setLine(stage, 'live', false);
        url.textContent = '127.0.0.1:5500/index.html';
        view.innerHTML = '<div class="lv-h1">Hello</div>';
      },
      async () => {
        setActive(stage, ['editor']);
        say('<strong>2.</strong> You change the heading. See the <strong>●</strong> on the tab? The file is not saved yet, so the browser still shows the old version.');
        await type(3, '  <h1>Hello', ', Tbilisi!', '</h1>');
        await tools.wait(500);
      },
      async () => {
        setActive(stage, ['editor', 'browser']);
        say('<strong>3.</strong> You save with <kbd>Ctrl</kbd>+<kbd>S</kbd> (<kbd>Cmd</kbd>+<kbd>S</kbd> on Mac). Live Server notices the change and reloads the browser for you. No need to press F5.');
        render(-1);
        await save('<div class="lv-h1">Hello, Tbilisi!</div>');
      },
      async () => {
        setActive(stage, ['editor']);
        say('<strong>4.</strong> <strong>Emmet</strong> writes HTML for you. Type the short form <code>ul&gt;li*3</code> ("a ul with three li inside")…');
        lines.splice(4, 0, '  ');
        await type(4, '  ', 'ul>li*3', '');
        await tools.wait(300);
        await press('Tab');
        lines.splice(4, 1, '  <ul>', '    <li></li>', '    <li></li>', '    <li></li>', '  </ul>');
        render(5, [4, 5, 6, 7, 8]);
        say('…press <kbd>Tab</kbd>, and it becomes the full HTML. (In an empty file, <code>!</code> + <kbd>Tab</kbd> writes the whole page template.)');
        await tools.wait(1200);
      },
      async () => {
        say('<strong>5.</strong> Fill in the items, save, and the list appears. <strong>Edit → save → look</strong>: this is the loop you will use for the whole course.');
        const items = ['Coffee', 'Tea', 'Juice'];
        for (let k = 0; k < items.length; k++) {
          await type(5 + k, '    <li>', items[k], '</li>');
        }
        render(-1);
        setActive(stage, ['editor', 'browser']);
        await save('<div class="lv-h1">Hello, Tbilisi!</div><ul class="lv-ul"><li>Coffee</li><li>Tea</li><li>Juice</li></ul>');
      },
    ];

    stepper(root, steps, tools, () => {
      lines = START.slice();
      render(-1);
      dirty.hidden = true;
      key.classList.remove('is-on');
      url.textContent = '';
      view.innerHTML = '';
      view.classList.remove('is-loading');
      setActive(stage, []);
      clearLines(stage);
      say('Press <strong>▶ Play</strong> to see how you will work every day: edit, save, and the browser updates by itself.');
    });
  }

  /* ------------------------------------------------------------------ */
  /* 12. How the files of a project are connected                         */
  /* ------------------------------------------------------------------ */

  function initLinks(root) {
    const box = $(root, '.wv-lk');
    const wire = $(root, '.wv-lk-wire path');
    const lines = $$(root, '.wv-lk-code [data-to]');
    const rows = $$(root, '.wv-lk-tree [data-node]');
    const explain = $(root, '.wv-explain');
    let current = null;

    function draw(line, row) {
      const b = box.getBoundingClientRect();
      const l = line.getBoundingClientRect();
      const r = row.getBoundingClientRect();
      // measure the text of the row, not the full-width row
      const range = document.createRange();
      range.selectNodeContents(row);
      const t = range.getBoundingClientRect();
      let d;
      if (r.right <= l.left) {
        // tree on the left, code on the right
        const ax = l.left - b.left;
        const ay = l.top + l.height / 2 - b.top;
        const bx = t.right - b.left + 8;
        const by = r.top + r.height / 2 - b.top;
        const dx = (ax - bx) / 2;
        d = `M${ax} ${ay} C ${ax - dx} ${ay}, ${bx + dx} ${by}, ${bx} ${by}`;
      } else {
        // stacked: code below the tree
        const ax = l.left + 40 - b.left;
        const ay = l.top - b.top;
        const bx = Math.min(t.right, r.right) - b.left - 10;
        const by = r.bottom - b.top;
        d = `M${ax} ${ay} C ${ax} ${ay - 40}, ${bx} ${by + 40}, ${bx} ${by}`;
      }
      wire.setAttribute('d', d);
      wire.parentNode.classList.add('is-on');
    }

    function show(line) {
      current = line;
      const row = rows.find((r) => r.dataset.node === line.dataset.to);
      lines.forEach((l) => l.classList.toggle('is-on', l === line));
      rows.forEach((r) => r.classList.toggle('is-found', r === row));
      explain.innerHTML = line.dataset.explain;
      draw(line, row);
    }

    lines.forEach((line) => {
      line.addEventListener('mouseenter', () => show(line));
      line.addEventListener('focus', () => show(line));
      line.addEventListener('click', () => show(line));
    });
    rows.forEach((row) => {
      row.addEventListener('mouseenter', () => {
        const line = lines.find((l) => l.dataset.to === row.dataset.node);
        if (line) show(line);
      });
    });
    window.addEventListener('resize', () => {
      if (current) show(current);
    });
  }

  /* ------------------------------------------------------------------ */
  /* 13. Upper and lower case in file names                               */
  /* ------------------------------------------------------------------ */

  function initCase(root) {
    const btn = $(root, '[data-act="rename"]');
    const names = $$(root, '.fname');
    const server = $(root, '[data-server]');
    let fixed = false;
    btn.addEventListener('click', () => {
      fixed = !fixed;
      names.forEach((n) => {
        n.textContent = fixed ? 'logo.png' : 'Logo.png';
        n.classList.toggle('is-fixed', fixed);
      });
      server.className = 'wv-case-result ' + (fixed ? 'ok' : 'bad');
      server.innerHTML = fixed
        ? '✅ 200 OK: the names match exactly'
        : '❌ 404 Not Found: <code>logo.png</code> is not <code>Logo.png</code>';
      btn.textContent = fixed ? 'Undo: rename back to Logo.png' : 'Rename the file to logo.png';
    });
  }

  /* ------------------------------------------------------------------ */
  /* 14. A request's trip across the internet (map)                       */
  /* ------------------------------------------------------------------ */

  function initTrip(root) {
    const NS = 'http://www.w3.org/2000/svg';
    const tools = stageTools(root);
    const scroller = $(root, '.wv-trip-map');
    const svg = $(scroller, 'svg');
    const caption = $(root, '.wv-caption');
    const select = $(root, '[data-act="dest"]');
    const cdnBox = $(root, '[data-act="cdn"]');
    const zoomTitle = $(root, '.wv-zoom .wv-zoom-title');
    const zoomBody = $(root, '.wv-zoom-body');
    const trace = $(root, '.wv-trace tbody');
    const stat = (k) => $(root, `[data-stat="${k}"]`);
    const card = (k) => $(root, `[data-card="${k}"]`);
    const say = (html) => {
      caption.innerHTML = html;
    };

    const PRIVATE_IP = '192.168.1.23';
    const PUBLIC_IP = '192.0.2.45';

    /* --- The map --- */
    const N = {
      L:  { x: 45,  y: 290, icon: '💻', name: 'Your laptop', sub: PRIVATE_IP },
      H:  { x: 125, y: 290, icon: '📶', name: 'Wi-Fi router', sub: 'your home' },
      I:  { x: 200, y: 212, icon: '🏢', name: 'Your ISP', sub: 'internet provider' },
      X:  { x: 282, y: 135, icon: '🔀', name: 'Exchange (IXP)', sub: 'Tbilisi' },
      T:  { x: 285, y: 290, icon: '🗄️', name: 'Data center', sub: 'Tbilisi' },
      S1: { x: 352, y: 82,  icon: '⚓', name: 'Landing station', sub: 'Black Sea coast' },
      B:  { x: 482, y: 82,  icon: '⚓', name: 'Landing station', sub: 'Bulgaria' },
      F:  { x: 592, y: 150, icon: '🔀', name: 'Exchange (IXP)', sub: 'Frankfurt' },
      FD: { x: 600, y: 290, icon: '🗄️', name: 'Data center', sub: 'Frankfurt' },
      A1: { x: 712, y: 82,  icon: '⚓', name: 'Landing station', sub: 'Atlantic coast' },
      A2: { x: 872, y: 82,  icon: '⚓', name: 'Landing station', sub: 'US East Coast' },
      V:  { x: 932, y: 165, icon: '🔀', name: 'Exchange (IXP)', sub: 'Ashburn, Virginia' },
      VD: { x: 935, y: 290, icon: '🗄️', name: 'Data center', sub: 'Virginia' },
    };

    // km and one-way milliseconds for every cable
    const E = {
      'L-H':   { medium: 'wifi',  km: 0.01, ms: 2 },
      'H-I':   { medium: 'fiber', km: 3,    ms: 2 },
      'I-X':   { medium: 'fiber', km: 10,   ms: 1 },
      'X-T':   { medium: 'fiber', km: 5,    ms: 1 },
      'X-S1':  { medium: 'fiber', km: 300,  ms: 3 },
      'S1-B':  { medium: 'sea',   km: 1200, ms: 7, d: 'M352 82 Q417 235 482 82', label: [417, 168, '≈ 1,200 km under the sea'] },
      'B-F':   { medium: 'fiber', km: 1700, ms: 10 },
      'F-FD':  { medium: 'fiber', km: 10,   ms: 1 },
      'F-A1':  { medium: 'fiber', km: 800,  ms: 5 },
      'A1-A2': { medium: 'sea',   km: 6500, ms: 34, d: 'M712 82 Q792 262 872 82', label: [792, 182, '≈ 6,500 km under the ocean'] },
      'A2-V':  { medium: 'fiber', km: 400,  ms: 3 },
      'V-VD':  { medium: 'fiber', km: 5,    ms: 1 },
    };
    const SERVER_MS = 4;

    const DEST = {
      tbilisi:   { host: 'example.ge',  ip: '203.0.113.7',   route: ['L', 'H', 'I', 'X', 'T'], where: 'Tbilisi' },
      frankfurt: { host: 'example.org', ip: '198.51.100.24', route: ['L', 'H', 'I', 'X', 'S1', 'B', 'F', 'FD'], where: 'Frankfurt' },
      virginia:  { host: 'example.com', ip: '93.184.215.14', route: ['L', 'H', 'I', 'X', 'S1', 'B', 'F', 'A1', 'A2', 'V', 'VD'], where: 'Virginia, USA' },
    };
    const CDN_IP = '203.0.113.80';

    const make = (tag, attrs, parent = svg) => {
      const el = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      parent.appendChild(el);
      return el;
    };
    const text = (attrs, content, parent = svg) => {
      const t = make('text', attrs, parent);
      t.textContent = content;
      return t;
    };

    // regions: land and sea
    [
      ['land', 0, 365, 'TBILISI, GEORGIA'],
      ['sea', 365, 105, 'BLACK SEA'],
      ['land', 470, 250, 'EUROPE'],
      ['sea', 720, 145, 'ATLANTIC OCEAN'],
      ['land', 865, 135, 'USA'],
    ].forEach(([kind, x, w, label]) => {
      make('rect', { class: `region ${kind}`, x, y: 0, width: w, height: 360 });
      text({ class: 'region-label', x: kind === 'sea' ? x + w / 2 : x + 14, y: kind === 'sea' ? 340 : 24, 'text-anchor': kind === 'sea' ? 'middle' : 'start' }, label);
    });
    [[372, 300], [400, 318], [740, 300], [790, 318], [830, 296]].forEach(([x, y]) => text({ class: 'wave', x, y }, '〰'));

    // an alternative route, to show the internet is a mesh
    make('path', { class: 'alt', d: 'M282 135 C 380 360, 500 350, 592 150' });
    text({ class: 'alt-label', x: 440, y: 300, 'text-anchor': 'middle' }, 'backup route over land (via Turkey)');

    const cables = {};
    const paths = {};
    Object.entries(E).forEach(([key, e]) => {
      const [a, b] = key.split('-');
      const d = e.d || `M${N[a].x} ${N[a].y} L${N[b].x} ${N[b].y}`;
      cables[key] = make('path', { class: `cable ${e.medium}`, d });
      paths[key] = cables[key];
      if (e.label) text({ class: 'km', x: e.label[0], y: e.label[1], 'text-anchor': 'middle' }, e.label[2]);
    });

    const nodes = {};
    Object.entries(N).forEach(([key, n]) => {
      const g = make('g', { class: 'node', transform: `translate(${n.x} ${n.y})` });
      make('circle', { class: 'ring', r: 27 }, g);
      make('circle', { class: 'disc', r: 21 }, g);
      text({ class: 'icon', y: 7, 'text-anchor': 'middle' }, n.icon, g);
      text({ class: 'name', y: 38, 'text-anchor': 'middle' }, n.name, g);
      text({ class: 'sub', y: 51, 'text-anchor': 'middle' }, n.sub, g);
      nodes[key] = g;
    });

    const layer = make('g', {});

    /* --- Zoom panel: what this part of the trip looks like up close --- */
    function routerTable(rows, hit) {
      return '<table class="wv-rt"><thead><tr><th scope="col">Destination</th><th scope="col">Send to</th></tr></thead><tbody>' +
        rows.map((r, k) => `<tr class="${k === hit ? 'is-hit' : ''}"><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('') +
        '</tbody></table>';
    }
    const ZOOM = {
      intro: () => ['🔍 Zoom', '<p>As the packet travels, this panel shows what each part of the trip looks like up close.</p>'],
      packet: () => ['🔍 A packet', `
        <svg class="zm-env" viewBox="0 0 260 110" aria-hidden="true">
          <rect x="4" y="6" width="252" height="98" rx="8" class="env"/>
          <rect x="4" y="6" width="252" height="40" rx="8" class="hdr"/>
          <text x="16" y="24">FROM ${dest().fromNow}</text>
          <text x="16" y="39">TO ${dest().ip} · TTL ${ttl}</text>
          <text x="16" y="68" class="data">GET / HTTP/1.1</text>
          <text x="16" y="86" class="data">Host: ${dest().host}</text>
        </svg>
        <p>Like an envelope: the <strong>header</strong> on top holds the addresses, the <strong>data</strong> below is a piece of your request. A packet carries at most about 1,500 bytes.</p>`],
      wifi: () => ['📶 Wi-Fi: radio waves', `
        <svg class="zm-wifi" viewBox="0 0 260 90" aria-hidden="true">
          <text x="24" y="58" class="big">💻</text>
          <path class="arc a1" d="M78 30 Q90 45 78 60"/><path class="arc a2" d="M98 20 Q118 45 98 70"/><path class="arc a3" d="M118 10 Q146 45 118 80"/>
          <path class="arc a1" d="M182 30 Q170 45 182 60"/><path class="arc a2" d="M162 20 Q142 45 162 70"/>
          <text x="200" y="58" class="big">📶</text>
        </svg>
        <p>The first few meters go through the air as <strong>radio waves</strong>. Wi-Fi is easy but slower and less stable than a cable: walls, distance and neighbours' networks all get in the way.</p>`],
      fiber: () => ['💡 Fiber-optic cable', `
        <svg class="zm-fiber" viewBox="0 0 260 80" aria-hidden="true">
          <rect x="4" y="22" width="252" height="36" rx="18" class="jacket"/>
          <rect x="4" y="34" width="252" height="12" rx="6" class="core"/>
          <g class="pulses"><rect x="0" y="36" width="14" height="8" rx="4"/><rect x="40" y="36" width="14" height="8" rx="4"/><rect x="60" y="36" width="14" height="8" rx="4"/><rect x="120" y="36" width="14" height="8" rx="4"/><rect x="160" y="36" width="14" height="8" rx="4"/><rect x="180" y="36" width="14" height="8" rx="4"/><rect x="240" y="36" width="14" height="8" rx="4"/></g>
          <text x="130" y="16" text-anchor="middle">1 0 1 1 0 0 1 0 1 1 0 0 1</text>
        </svg>
        <p>Data travels as <strong>flashes of light</strong> in a glass thread thinner than a hair: light on = 1, off = 0. Light in glass covers about <strong>200 km every millisecond</strong>.</p>`],
      sea: () => ['🌊 Undersea cable', `
        <svg class="zm-sea" viewBox="0 0 260 110" aria-hidden="true">
          <circle cx="62" cy="55" r="46" class="l1"/><circle cx="62" cy="55" r="36" class="l2"/><circle cx="62" cy="55" r="26" class="l3"/><circle cx="62" cy="55" r="15" class="l4"/>
          <circle cx="58" cy="51" r="3" class="f"/><circle cx="66" cy="51" r="3" class="f"/><circle cx="58" cy="59" r="3" class="f"/><circle cx="66" cy="59" r="3" class="f"/>
          <text x="124" y="22">plastic cover</text><text x="124" y="44">steel wires (strength)</text><text x="124" y="66">copper (power)</text><text x="124" y="88">glass fibers (data)</text>
        </svg>
        <p>About as thick as a garden hose, lying on the sea floor, in places <strong>8 km deep</strong>. Every 50–100 km a <strong>repeater</strong> makes the light strong again. Ships lay these cables, and repair them when an anchor breaks one.</p>`],
      landing: () => ['⚓ Cable landing station', `
        <svg class="zm-land" viewBox="0 0 260 90" aria-hidden="true">
          <rect x="0" y="50" width="260" height="40" class="water"/>
          <path d="M0 50 L120 50 L150 30 L260 30 L260 0 L0 0 Z" class="sky"/>
          <rect x="170" y="8" width="60" height="22" rx="3" class="house"/>
          <text x="200" y="24" text-anchor="middle">station</text>
          <path d="M200 30 L200 40 Q190 58 140 70 L0 82" class="wire"/>
        </svg>
        <p>A building on the coast where an undersea cable comes out of the water and connects to the networks on land.</p>`],
      nat: () => ['🔁 Your router swaps the address', `
        <table class="wv-rt"><tbody>
          <tr><td>inside your home</td><td><code>${PRIVATE_IP}</code></td></tr>
          <tr class="is-hit"><td>on the internet</td><td><code>${PUBLIC_IP}</code></td></tr>
        </tbody></table>
        <p><code>192.168.x.x</code> addresses work only inside a home, and every home uses the same ones. So the router replaces yours with the home's one <strong>public</strong> address and remembers who asked, to deliver the answer to the right device. This is called <strong>NAT</strong>.</p>`],
      router: (key) => {
        const local = dest().ip.startsWith('203.0.113');
        const TABLES = {
          I: [[['203.0.113.x', 'Tbilisi exchange (IXP)'], ['everything abroad', 'Tbilisi exchange (IXP)'], ['192.0.2.x', 'homes in your area']], local ? 0 : 1],
          X: [[['203.0.113.x', 'data center Tbilisi'], ['198.51.100.x', 'Black Sea cable → Europe'], ['93.184.215.x', 'Black Sea cable → Europe']], local ? 0 : dest().ip.startsWith('198') ? 1 : 2],
          F: [[['198.51.100.x', 'data center Frankfurt'], ['93.184.215.x', 'Atlantic cable → USA'], ['203.0.113.x', 'back east → Georgia']], dest().ip.startsWith('198') ? 0 : 1],
          V: [[['93.184.215.x', 'data center Virginia'], ['198.51.100.x', 'Atlantic cable → Europe']], 0],
        };
        const [rows, hit] = TABLES[key];
        return ['🔀 Inside a router', `${routerTable(rows, hit)}<p>A router looks only at the <strong>destination address</strong>, finds the matching line in its <strong>routing table</strong> and passes the packet on, in less than a millisecond. It also lowers the TTL by 1.</p>`];
      },
      dc: () => ['🗄️ Inside a data center', `
        <svg class="zm-dc" viewBox="0 0 260 96" aria-hidden="true">
          ${[0, 1, 2, 3].map((r) => `<rect x="${10 + r * 64}" y="6" width="54" height="84" rx="4" class="rack"/>` +
            [0, 1, 2, 3, 4, 5].map((s) => `<rect x="${16 + r * 64}" y="${12 + s * 13}" width="42" height="9" rx="2" class="unit"/><circle cx="${52 + r * 64}" cy="${16.5 + s * 13}" r="2" class="led" style="animation-delay:${(r * 6 + s) * -0.17}s"/>`).join('')).join('')}
        </svg>
        <p>Halls full of server racks with backup power and cooling, running day and night. A <strong>load balancer</strong> at the entrance hands each request to a server that isn't busy.</p>`],
    };
    function zoom(kind, key) {
      const [title, html] = ZOOM[kind](key);
      zoomTitle.textContent = title;
      zoomBody.innerHTML = html;
    }

    /* --- State --- */
    let gen = 0;
    let ttl = 64;
    let km = 0;
    let ms = 0;
    let hops = 0;
    let packet = null;
    const dest = () => {
      const d = DEST[select.value];
      const cdn = cdnBox.checked && select.value !== 'tbilisi';
      return {
        ...d,
        cdn,
        ip: cdn ? CDN_IP : d.ip,
        route: cdn ? ['L', 'H', 'I', 'X', 'T'] : d.route,
        fromNow: hops > 0 ? PUBLIC_IP : PRIVATE_IP,
      };
    };
    const fmtKm = (v) => (v < 1 ? `${Math.round(v * 1000)} m` : `${Math.round(v).toLocaleString('en-US')} km`);

    function showStats() {
      stat('km').textContent = fmtKm(km);
      stat('ms').textContent = `${Math.round(ms)} ms`;
      stat('hops').textContent = String(hops);
    }
    function showCard() {
      const d = dest();
      card('from').textContent = d.fromNow;
      card('to').textContent = `${d.ip} (${d.cdn ? 'CDN copy of ' : ''}${d.host})`;
      card('ttl').textContent = String(ttl);
    }
    function flash(k) {
      const el = card(k);
      el.classList.remove('wv-popped');
      void el.offsetWidth;
      el.classList.add('wv-popped');
    }

    function follow(x) {
      if (scroller.scrollWidth <= scroller.clientWidth) return;
      const scale = svg.getBoundingClientRect().width / 1000;
      scroller.scrollLeft = x * scale - scroller.clientWidth / 2;
    }

    function makePacket(label, cls) {
      if (packet) packet.remove();
      packet = make('g', { class: `pkt ${cls}` }, layer);
      const w = label.length * 7 + 16;
      make('rect', { x: -w / 2, y: -11, width: w, height: 22, rx: 11 }, packet);
      text({ y: 4, 'text-anchor': 'middle' }, label, packet);
      return packet;
    }

    /** Move the packet along one cable, counting km and ms as it goes. */
    function ride(key, reverse, speed = 1) {
      const my = gen;
      const path = paths[key];
      const e = E[key];
      const length = path.getTotalLength();
      const duration = reduced() ? 0 : (500 + length * 5.5) / speed;
      const km0 = km;
      const ms0 = ms;
      return new Promise((resolve, reject) => {
        const start = performance.now();
        const tick = (now) => {
          if (my !== gen) {
            reject(STOP);
            return;
          }
          const t = duration ? Math.min((now - start) / duration, 1) : 1;
          const ease = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
          const p = path.getPointAtLength((reverse ? 1 - ease : ease) * length);
          packet.setAttribute('transform', `translate(${p.x} ${p.y - 16})`);
          follow(p.x);
          km = km0 + e.km * t;
          ms = ms0 + e.ms * t;
          showStats();
          if (t < 1) requestAnimationFrame(tick);
          else resolve();
        };
        requestAnimationFrame(tick);
      });
    }

    function addTrace(key, rtt) {
      const n = N[key];
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${trace.children.length + 1}</td><td>${n.icon} ${n.name}</td><td>${n.sub}</td><td>${rtt} ms</td>`;
      trace.appendChild(tr);
    }

    /* --- What to say at every stop --- */
    function arrive(key, isLast) {
      const d = dest();
      const where = d.cdn ? `a nearby copy (${d.host} is really in ${d.where})` : d.where;
      const TEXT = {
        H: `<strong>Your Wi-Fi router</strong> is the door between your home and the internet. It swaps your private address for your home's public one (<strong>NAT</strong>) and lowers the <strong>TTL</strong> from 64 to 63.`,
        I: `<strong>Your internet provider (ISP)</strong>, the company you pay every month. The fiber from your street ends here, together with the traffic of thousands of other homes. Its router looks at the destination and sends the packet on.`,
        X: `<strong>An Internet Exchange Point (IXP)</strong>: a building where many networks (providers, big companies) plug into each other. Here the routes split: ${d.ip.startsWith('203.0.113') ? 'this address is in Tbilisi, so the packet stays in the city.' : 'this address is abroad, so the packet heads for the international cables.'}`,
        S1: '<strong>A cable landing station</strong> on the Georgian Black Sea coast. Here the land fiber connects to an <strong>undersea cable</strong> that crosses to Bulgaria.',
        B: 'The undersea cable comes ashore in <strong>Bulgaria</strong>. About 1,200 km in roughly 7 ms. From here, fiber across Europe to Germany.',
        F: `<strong>Frankfurt</strong> has one of the biggest internet exchange points in the world, where thousands of networks meet. ${d.ip.startsWith('198') ? 'Our server is close by.' : 'The packet isn\'t there yet: next stop, the Atlantic coast.'}`,
        A1: '<strong>A landing station on the Atlantic coast.</strong> Next: the longest part of the trip, a cable on the ocean floor to America.',
        A2: 'Ashore in the <strong>USA</strong>, about 6,500 km later. Even at the speed of light, that crossing took around 34 ms, a quarter of the whole trip.',
        V: '<strong>Ashburn, Virginia</strong>: so many data centers stand here that a big part of the world\'s internet traffic passes through it.',
      };
      if (isLast) {
        return `<strong>Arrived: a data center in ${d.cdn ? 'Tbilisi' : d.where}.</strong> ${d.cdn
          ? `With a <strong>CDN</strong>, ${d.host} keeps <em>copies</em> of its files in data centers around the world. DNS gave us the address of ${where}, so the trip ended in Tbilisi.`
          : 'Inside, a load balancer hands the request to one of thousands of servers.'} One way took <strong>${Math.round(ms)} ms</strong>.`;
      }
      return TEXT[key];
    }

    function zoomFor(key) {
      if (key === 'H') return ['nat'];
      if (['I', 'X', 'F', 'V'].includes(key)) return ['router', key];
      if (['S1', 'B', 'A1', 'A2'].includes(key)) return ['landing'];
      return ['dc'];
    }

    /* --- Build the steps for the chosen destination --- */
    const steps = [];
    function build() {
      const d = dest();
      steps.length = 0;
      steps.push(async () => {
        makePacket('📦 GET /', 'req');
        const p = N.L;
        packet.setAttribute('transform', `translate(${p.x} ${p.y - 16})`);
        follow(p.x);
        nodes.L.classList.add('is-here');
        zoom('packet');
        say(`You open <strong>${d.host}</strong>. DNS already gave the browser its address, <code>${d.ip}</code>${d.cdn ? ' (a <strong>CDN</strong> copy nearby)' : ''}. Your laptop cuts the request into <strong>packets</strong> and writes two addresses on each: <em>from</em> and <em>to</em>. <strong>TTL</strong> = 64 means "at most 64 routers, then give up", so a lost packet can't circle forever.`);
        await tools.wait(1200);
      });
      for (let k = 1; k < d.route.length; k++) {
        const a = d.route[k - 1];
        const b = d.route[k];
        const isLast = k === d.route.length - 1;
        steps.push(async () => {
          const key = `${a}-${b}`;
          const e = E[key];
          nodes[a].classList.remove('is-here');
          cables[key].classList.add('is-current');
          zoom(e.medium);
          say({
            wifi: 'Through the air: <strong>Wi-Fi</strong> carries the packet to your router a few meters away.',
            fiber: `Through <strong>fiber-optic cable</strong>${e.km >= 100 ? `, about ${fmtKm(e.km)}` : ''}.`,
            sea: `Into the sea: <strong>${fmtKm(e.km)}</strong> along the sea floor.`,
          }[e.medium]);
          await ride(key, false);
          cables[key].classList.remove('is-current');
          cables[key].classList.add('is-done');
          nodes[b].classList.add('is-visited', 'is-here');
          hops += 1;
          if (!isLast) {
            ttl -= 1;
            flash('ttl');
          }
          if (b === 'H') flash('from');
          showCard();
          showStats();
          addTrace(b, Math.round(ms * 2));
          const [kind, arg] = isLast ? ['dc'] : zoomFor(b);
          zoom(kind, arg);
          say(arrive(b, isLast));
          await tools.wait(e.medium === 'sea' || isLast ? 1600 : 1100);
        });
      }
      steps.push(async () => {
        const last = d.route[d.route.length - 1];
        say(`The server reads the request and prepares the answer (about ${SERVER_MS} ms). The answer travels <strong>back the same way</strong>, again as packets: the routers now read <em>your</em> public address, and your Wi-Fi router uses its NAT notes to hand them to your laptop.`);
        await tools.wait(1400);
        ms += SERVER_MS;
        showStats();
        makePacket('✅ 200 OK', 'res');
        for (let k = d.route.length - 1; k > 0; k--) {
          const key = `${d.route[k - 1]}-${d.route[k]}`;
          cables[key].classList.add('is-back');
          await ride(key, true, 2.4);
        }
        nodes[last].classList.remove('is-here');
        nodes.L.classList.add('is-here');
        zoom('intro');
        const light = Math.round(km / 200);
        say(`<strong>Round trip: ${Math.round(ms)} ms</strong> for ${fmtKm(km)} there and back${light >= 2 ? `. Light alone needs about ${light} ms for that distance, so no trick can make it much faster: the only way is to put a copy closer to the user. That's what a <strong>CDN</strong> does` : ''}. A page needs dozens of these round trips (HTML, CSS, images…). ${d.cdn || select.value === 'tbilisi' ? 'Now pick a server farther away and compare.' : 'Now tick <strong>Use a CDN</strong> and play again.'}`);
        $(root, '.wv-trip-tip').hidden = false;
      });
    }

    function onReset() {
      gen += 1;
      ttl = 64;
      km = 0;
      ms = 0;
      hops = 0;
      if (packet) packet.remove();
      packet = null;
      trace.innerHTML = '';
      Object.values(cables).forEach((c) => c.classList.remove('is-current', 'is-done', 'is-back'));
      const d = dest();
      Object.entries(nodes).forEach(([key, g]) => {
        g.classList.remove('is-visited', 'is-here');
        g.classList.toggle('is-off', !d.route.includes(key));
      });
      Object.entries(cables).forEach(([key, c]) => {
        const [a, b] = key.split('-');
        const i = d.route.indexOf(a);
        c.classList.toggle('is-planned', i >= 0 && d.route[i + 1] === b);
      });
      nodes.L.classList.add('is-visited');
      $(root, '.wv-trip-tip').hidden = true;
      showStats();
      showCard();
      zoom('intro');
      scroller.scrollLeft = 0;
      say(`Pick where the website's server is, then press <strong>▶ Play</strong> (or <strong>Next step</strong>). The highlighted line is the route the packet will take to ${d.cdn ? 'a CDN copy in Tbilisi' : d.where}.`);
    }

    stepper(root, steps, tools, onReset);
    const restart = () => {
      build();
      $(root, '[data-act="reset"]').click();
      cdnBox.disabled = select.value === 'tbilisi';
    };
    select.addEventListener('change', restart);
    cdnBox.addEventListener('change', restart);
    restart();
  }

  /* ------------------------------------------------------------------ */

  const INIT = {
    journey: initJourney, dns: initDns, status: initStatus, layers: initLayers, anatomy: initAnatomy,
    paths: initPaths, packets: initPackets, render: initRender, devtools: initDevtools, event: initEvent,
    live: initLive, links: initLinks, case: initCase, trip: initTrip,
  };

  document.querySelectorAll('[data-wv]').forEach((el) => {
    const init = INIT[el.dataset.wv];
    if (init) init(el);
  });
})();
