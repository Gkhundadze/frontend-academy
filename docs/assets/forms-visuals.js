/**
 * HTML Forms: interactive illustrations.
 *
 * Widgets (data-wv="…"), wired up by Visuals.register() at the end:
 *   fsend    – what a form sends: name=value pairs, GET (in the URL) vs POST (in the body)
 *   fkeys    – which on-screen keyboard a phone shows for each type / inputmode / enterkeyhint
 *   flabel   – is the label connected? click target and what a screen reader says
 *   fradio   – radio groups share one name; what checkboxes and radios send
 *   fbutton  – a <button> without type submits the form by accident
 *   fstates  – readonly vs disabled: typing, Tab, sending
 *   fmeter   – why <meter> is green, yellow or red (low, high, optimum)
 *   fvalid   – the browser's own validity check, flag by flag
 *   ferror   – can a screen reader hear the error message?
 *
 * Every form here is a real <form> with real fields: what gets sent is read with FormData,
 * validity comes from the browser itself.
 */
(() => {
  'use strict';

  const { reduced, wait, speedOf, addSpeed, $, $$, esc } = window.Visuals;

  /** Buttons with data-<key>: pressing one marks it and calls fn(value). Returns a setter. */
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

  /** Flies a small chip with text from one element to another (inside root). */
  async function fly(root, text, from, to, cls = '') {
    if (reduced()) return;
    const chip = document.createElement('span');
    chip.className = `wv-fly ${cls}`;
    chip.textContent = text;
    root.appendChild(chip);
    const r = root.getBoundingClientRect();
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const x0 = a.left - r.left + 6;
    const y0 = a.top - r.top + a.height / 2 - 12;
    const x1 = b.left - r.left + Math.min(40, b.width / 3);
    const y1 = b.top - r.top + b.height / 2 - 12;
    const anim = chip.animate(
      [
        { transform: `translate(${x0}px, ${y0}px) scale(0.6)`, opacity: 0 },
        { transform: `translate(${x0}px, ${y0 - 10}px) scale(1)`, opacity: 1, offset: 0.2 },
        { transform: `translate(${x1}px, ${y1}px) scale(1)`, opacity: 1 },
      ],
      { duration: 800 / speedOf(root), easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }
    );
    await anim.finished.catch(() => {});
    chip.remove();
  }

  /** Replays a CSS animation class on an element. */
  function flash(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  /** The name=value pairs a form would send, read by the browser itself. */
  const pairsOf = (form) => [...new FormData(form).entries()];

  /** Inserts text as if the user typed it (counts as a user edit, unlike setting .value). */
  function typeInto(input, text) {
    input.focus();
    input.select();
    const ok = text ? document.execCommand('insertText', false, text) : document.execCommand('delete');
    if (!ok) {
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  /* ------------------------------------------------------------------ */
  /* 1. What does the form send?                                          */
  /* ------------------------------------------------------------------ */

  const FS_FORMS = {
    search: {
      action: '/search',
      rows: [
        ['Search', '<input name="q" value="running shoes">'],
        ['Size', '<select name="size"><option>41</option><option selected>42</option><option>43</option></select>'],
        ['On sale only', '<input type="checkbox" name="sale" value="yes" checked>'],
        ['Nickname', '<input value="I am never sent">'],
      ],
    },
    login: {
      action: '/login',
      rows: [
        ['Email', '<input type="email" name="email" value="ana@example.com">'],
        ['Password', '<input type="password" name="password" value="Tbilisi2026">'],
        ['Remember me', '<input type="checkbox" name="remember" value="yes">'],
      ],
    },
  };

  function initFsend(root) {
    addSpeed(root);
    const form = $(root, '.wv-fs-form');
    const query = $(root, '.wv-fs-query');
    const path = $(root, '.wv-fs-path');
    const url = $(root, '.wv-fs-url');
    const body = $(root, '.wv-fs-bodybox');
    const bodyWrap = $(root, '.wv-fs-body');
    const server = $(root, '.wv-fs-server ul');
    const serverBox = $(root, '.wv-fs-server');
    const history = $(root, '.wv-fs-history ul');
    const cap = $(root, '.wv-caption');
    const btnSend = $(root, '[data-act="play"]');
    let kind = 'search';
    let method = 'get';
    let token = 0;

    function build() {
      token++;
      const f = FS_FORMS[kind];
      form.innerHTML = f.rows
        .map(([label, html]) => {
          const name = (html.match(/name="([^"]+)"/) || [])[1];
          const tag = name ? `<code class="wv-fs-name">name="${name}"</code>` : '<code class="wv-fs-name is-none">no name</code>';
          const check = html.includes('checkbox');
          return `<label class="wv-fs-row${check ? ' is-check' : ''}">${check ? html : ''}<span>${label}</span>${check ? '' : html}${tag}</label>`;
        })
        .join('');
      clear();
      cap.innerHTML = 'Change anything you like, then press <strong><fa-icon name="mail"></fa-icon> Submit</strong>.';
    }

    function clear() {
      path.textContent = FS_FORMS[kind].action;
      query.textContent = '';
      body.textContent = '';
      server.innerHTML = '';
      url.classList.remove('is-bad');
      bodyWrap.classList.toggle('is-off', method === 'get');
      $$(form, '.wv-fs-row').forEach((r) => r.classList.remove('is-skip', 'is-sent'));
    }

    async function send() {
      const my = ++token;
      const stale = () => my !== token;
      btnSend.disabled = true;
      clear();
      cap.innerHTML = '…';
      const get = method === 'get';
      const target = get ? url : body;
      let n = 0;
      for (const row of $$(form, '.wv-fs-row')) {
        const el = $(row, 'input, select');
        if (!el.name || (el.type === 'checkbox' && !el.checked)) {
          row.dataset.why = !el.name ? '✗ no name: skipped' : '✗ not checked: not sent';
          flash(row, 'is-skip');
          await wait(root, 900);
          if (stale()) return;
          continue;
        }
        const pair = new URLSearchParams([[el.name, el.value]]).toString();
        row.classList.add('is-sent');
        await fly(root, `${el.name}=${el.value}`, el, target, el.type === 'password' ? 'is-secret' : '');
        if (stale()) return;
        if (get) query.textContent += (n ? '&' : '?') + pair;
        else body.textContent += (n ? '&' : '') + pair;
        n++;
        await wait(root, 150);
        if (stale()) return;
      }
      // Check against what the browser itself would send
      const real = new URLSearchParams(pairsOf(form)).toString();
      if (get) query.textContent = real ? `?${real}` : '';
      else body.textContent = real;

      await fly(root, `📨 ${method.toUpperCase()} ${FS_FORMS[kind].action}`, target, serverBox, 'is-packet');
      if (stale()) return;
      server.innerHTML = pairsOf(form)
        .map(([k, v]) => `<li><code>${esc(k)}</code> = ${esc(v)}</li>`)
        .join('') || '<li class="none">(nothing)</li>';
      flash(serverBox, 'is-hit');
      const visited = FS_FORMS[kind].action + (get && real ? `?${real}` : '');
      history.insertAdjacentHTML('afterbegin', `<li class="${get && kind === 'login' ? 'bad' : ''}">${esc(visited)}</li>`);
      while (history.children.length > 4) history.lastElementChild.remove();
      const leak = get && kind === 'login';
      url.classList.toggle('is-bad', leak);
      cap.innerHTML = {
        'search-get': '✓ A search with <code>GET</code>: everything is in the URL, so the results can be bookmarked and shared. The field without <code>name</code> and unchecked boxes are skipped.',
        'search-post': 'It works, but the URL is just <code>/search</code>: nobody can bookmark or share these results, and reloading asks “Resend the form?”. Searches use <code>GET</code>.',
        'login-get': '✗ The password is now in the URL: in the browser history, in server logs, in screenshots. Logins use <code>POST</code>.',
        'login-post': '✓ With <code>POST</code> the data travels in the request body, not the URL, and nothing private lands in the history. (Only HTTPS keeps it secret on the way.)',
      }[`${kind}-${method}`];
      btnSend.disabled = false;
    }

    choice(root, 'form', (k) => {
      kind = k;
      btnSend.disabled = false;
      build();
    });
    choice(root, 'method', (m) => {
      method = m;
      token++;
      btnSend.disabled = false;
      clear();
      cap.innerHTML = `<code>method="${m}"</code>. Press <strong><fa-icon name="mail"></fa-icon> Submit</strong>.`;
    });
    btnSend.addEventListener('click', send);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!btnSend.disabled) send();
    });
    build();
  }

  /* ------------------------------------------------------------------ */
  /* 2. Which keyboard does the phone show?                              */
  /* ------------------------------------------------------------------ */

  const LETTERS = [
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    ['⇧', 'z', 'x', 'c', 'v', 'b', 'n', 'm', '⌫'],
  ];
  const KB = {
    abc: [...LETTERS, ['123', 'space', '↵']],
    email: [...LETTERS, ['123', 'space', '@', '.', '↵']],
    url: [...LETTERS, ['123', '.', '/', '.com', '↵']],
    num: [
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
      ['-', '/', ':', ';', '(', ')', '$', '&', '@', '"'],
      ['.', ',', '?', '!', "'", '⌫'],
      ['ABC', 'space', '↵'],
    ],
    tel: [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['+', '0', '⌫'], ['↵']],
    pad: [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['', '0', '⌫'], ['↵']],
    dec: [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['.', '0', '⌫'], ['↵']],
  };
  const PAD_SUB = { 2: 'ABC', 3: 'DEF', 4: 'GHI', 5: 'JKL', 6: 'MNO', 7: 'PQRS', 8: 'TUV', 9: 'WXYZ', 0: '+' };
  const FK = {
    text: { attr: 'type="text"', name: 'fullname', label: 'Full name', kb: 'abc', ac: ['name', 'Ana Beridze'], note: 'The normal letter keyboard.' },
    email: { attr: 'type="email"', name: 'email', label: 'Email', kb: 'email', ac: ['email', 'ana@example.com'], note: '<kbd>@</kbd> and <kbd>.</kbd> are right on the first screen.' },
    url: { attr: 'type="url"', name: 'website', label: 'Website', kb: 'url', ac: ['url', 'https://ana.dev'], note: '<kbd>/</kbd>, <kbd>.</kbd> and <kbd>.com</kbd>, and no space bar: addresses have no spaces.' },
    search: { attr: 'type="search"', name: 'q', label: 'Search', kb: 'abc', ac: null, enter: 'search', note: 'Letters, and the Enter key becomes a search key.' },
    tel: { attr: 'type="tel"', name: 'phone', label: 'Phone', kb: 'tel', ac: ['tel', '+995 555 12 34 56'], note: 'A phone pad with <kbd>+</kbd>.' },
    number: { attr: 'type="number"', name: 'qty', label: 'Quantity', kb: 'num', ac: null, note: 'Digits and symbols. Use it for amounts, not codes: it adds ▲▼ arrows and drops leading zeros (007 → 7).' },
    numeric: { attr: 'inputmode="numeric"', name: 'code', label: '6-digit code', kb: 'pad', ac: ['one-time-code', '482913', 'From Messages'], extra: ' maxlength="6"', note: 'Only the digits 0–9: ideal for PINs and codes. It is still a text field, so leading zeros stay.' },
    decimal: { attr: 'inputmode="decimal"', name: 'price', label: 'Price', kb: 'dec', ac: null, note: 'Digits plus a decimal point, for prices and measurements.' },
  };
  const ENTER = {
    '': ['return', '↵ Enter in a one-line field submits the form.'],
    enter: ['return', '↵ A normal Enter key.'],
    next: ['next', '→ Jumps to the next field.'],
    send: ['send', '✉ Sends the message.'],
    search: ['search', '🔍 Starts the search.'],
    done: ['done', '✓ Closes the keyboard.'],
    go: ['go', '➜ Goes to the address.'],
  };

  function initFkeys(root) {
    const label = $(root, '.wv-fk-label');
    const val = $(root, '.wv-fk-val');
    const done = $(root, '.wv-fk-done');
    const suggest = $(root, '.wv-fk-suggest');
    const kbEl = $(root, '.wv-fk-kb');
    const code = $(root, '.wv-fk-code');
    const cap = $(root, '.wv-caption');
    const hint = $(root, '[data-sel="hint"]');
    const acBox = $(root, '[data-opt="ac"]');
    let kind = 'email';
    let layout = null;
    let shift = false;

    function enterLabel() {
      const h = hint.value || (FK[kind].enter || '');
      return ENTER[h] ? ENTER[h][0] : 'return';
    }

    function drawKb() {
      const rows = KB[layout || FK[kind].kb];
      const pad = ['tel', 'pad', 'dec'].includes(layout || FK[kind].kb);
      kbEl.className = `wv-fk-kb${pad ? ' is-pad' : ''}`;
      kbEl.innerHTML = rows
        .map(
          (row) =>
            `<div class="wv-fk-row">${row
              .map((k) => {
                if (!k) return '<span class="wv-fk-key is-blank"></span>';
                const cls = ['⇧', '⌫', '123', 'ABC'].includes(k) ? ' is-fn' : k === 'space' ? ' is-space' : k === '↵' ? ` is-enter${hint.value || FK[kind].enter ? ' is-blue' : ''}` : '';
                const shown = k === '↵' ? enterLabel() : k === 'space' ? 'space' : shift && k.length === 1 ? k.toUpperCase() : k;
                const sub = pad && PAD_SUB[k] && layout !== 'dec' && (layout || FK[kind].kb) === 'tel' ? `<small>${PAD_SUB[k]}</small>` : '';
                return `<button type="button" class="wv-fk-key${cls}${k === '⇧' && shift ? ' is-on' : ''}" data-key="${esc(k)}">${esc(shown)}${sub}</button>`;
              })
              .join('')}</div>`
        )
        .join('');
    }

    function render(animate) {
      const f = FK[kind];
      label.textContent = f.label;
      done.textContent = '';
      const ac = acBox.checked && f.ac;
      suggest.innerHTML = ac ? `<button type="button" class="wv-fk-sug"><fa-icon name="key"></fa-icon> ${f.ac[2] ? `<small>${f.ac[2]}</small> ` : ''}${esc(f.ac[1])}</button>` : '';
      acBox.disabled = !f.ac;
      drawKb();
      if (animate) flash(kbEl, 'is-swap');
      const lines = [f.attr, ac ? `autocomplete="${f.ac[0]}"` : '', hint.value ? `enterkeyhint="${hint.value}"` : ''].filter(Boolean);
      code.innerHTML =
        esc(`<label for="${f.name}">${f.label}</label>\n<input id="${f.name}" name="${f.name}"`) +
        lines.map((l) => `\n       <mark>${esc(l)}</mark>`).join('') +
        esc(`${f.extra || ''}>`);
      let note = f.note;
      if (!f.ac) note += ' (No useful <code>autocomplete</code> value for this field.)';
      else if (!acBox.checked) note += ' Without <code>autocomplete</code> the phone may not offer the saved value.';
      cap.innerHTML = `${note} <span class="wv-muted">Real keyboards differ between phones; this is a simplified one.</span>`;
    }

    kbEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-key]');
      if (!b) return;
      const k = b.dataset.key;
      done.textContent = '';
      if (k === '⌫') val.textContent = val.textContent.slice(0, -1);
      else if (k === '⇧') shift = !shift;
      else if (k === '123') layout = 'num';
      else if (k === 'ABC') layout = null;
      else if (k === 'space') val.textContent += ' ';
      else if (k === '↵') {
        const h = hint.value || FK[kind].enter || '';
        done.textContent = ENTER[h][1];
        flash(done, 'is-new');
      } else {
        val.textContent += shift ? k.toUpperCase() : k;
        shift = false;
      }
      drawKb();
    });
    suggest.addEventListener('click', (e) => {
      if (!e.target.closest('.wv-fk-sug')) return;
      val.textContent = FK[kind].ac[1];
      flash(val, 'is-new');
    });
    choice(root, 'kt', (k) => {
      kind = k;
      layout = null;
      shift = false;
      val.textContent = '';
      render(true);
    });
    hint.addEventListener('change', () => render(false));
    acBox.addEventListener('change', () => render(false));
    render(false);
  }

  /* ------------------------------------------------------------------ */
  /* 3. Is the label connected?                                          */
  /* ------------------------------------------------------------------ */

  const FL_MODES = {
    none: {
      html: '<input class="wv-fl-in" type="text" placeholder="Username">',
      code: '<input type="text" placeholder="Username">',
      named: false,
      checks: [false, false, false],
    },
    loose: {
      html: '<label class="wv-fl-lb">Username</label><input class="wv-fl-in" type="text">',
      code: '<label>Username</label>\n<input type="text">',
      named: false,
      checks: [false, false, true],
    },
    for: {
      html: '<label class="wv-fl-lb" for="wvfl-user">Username</label><input class="wv-fl-in" type="text" id="wvfl-user">',
      code: '<label <mark>for="username"</mark>>Username</label>\n<input type="text" <mark>id="username"</mark>>',
      named: true,
      checks: [true, true, true],
    },
    wrap: {
      html: '<label class="wv-fl-lb is-wrap">Username <input class="wv-fl-in" type="text"></label>',
      code: '<mark><label></mark>\n  Username\n  <input type="text">\n<mark></label></mark>',
      named: true,
      checks: [true, true, true],
    },
  };
  const FL_CHECKS = ['Clicking the word focuses the field', 'A screen reader says “Username”', 'The name stays visible while typing'];

  function initFlabel(root) {
    addSpeed(root);
    const stage = $(root, '.wv-fl-stage');
    const code = $(root, '.wv-fl-code');
    const checks = $(root, '.wv-fl-checks');
    const cap = $(root, '.wv-caption');
    const say = typer(root, $(root, '.wv-fl-say'));
    let mode = 'none';

    function render() {
      const m = FL_MODES[mode];
      stage.innerHTML = m.html;
      stage.classList.toggle('is-linked', m.named);
      code.innerHTML = m.code.replace(/<(?!\/?mark>)/g, '&lt;');
      checks.innerHTML = FL_CHECKS.map((c, i) => `<li class="${m.checks[i] ? 'ok' : 'bad'}">${m.checks[i] ? '✓' : '✗'} ${c}</li>`).join('');
      $(root, '.wv-fl-say').textContent = '';
      cap.innerHTML = 'Click the word <strong>Username</strong>, then click the field and type.';
      const input = $(stage, '.wv-fl-in');
      input.addEventListener('focus', () => {
        const m2 = FL_MODES[mode];
        const v = input.value ? `, ${input.value}` : ', blank';
        say(m2.named ? `Username, edit text${v}` : `Edit text${v}`);
        if (!m2.named) cap.innerHTML = mode === 'none' ? 'The reader has no real name for this field. Some readers fall back to the placeholder, but sighted users lose it as soon as they type.' : 'The label is on the screen, but nothing connects it to the field: the reader just says “edit text”.';
        else cap.innerHTML = '✓ The field has a name. And the whole label is a click target: easier to hit, especially on a phone.';
      });
      input.addEventListener('input', () => {
        if (mode === 'none') cap.innerHTML = input.value ? 'The placeholder is gone. What was this field for again?' : 'The placeholder is back because the field is empty.';
      });
      const lb = $(stage, '.wv-fl-lb');
      if (lb)
        lb.addEventListener('click', () =>
          requestAnimationFrame(() => {
            if (document.activeElement !== input) {
              flash(lb, 'is-shake');
              cap.innerHTML = '✗ Nothing happened: this label is not connected to the field.';
            }
          })
        );
    }

    choice(root, 'lm', (m) => {
      mode = m;
      render();
    });
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 4. Radio groups and what gets sent                                  */
  /* ------------------------------------------------------------------ */

  const FR_SIZES = ['small', 'medium', 'large'];
  const FR_HOBBIES = ['reading', 'sports', 'music'];

  function initFradio(root) {
    const form = $(root, '.wv-fr-form');
    const sent = $(root, '.wv-fr-sent');
    const code = $(root, '.wv-fr-code');
    const cap = $(root, '.wv-caption');
    const opt = (k) => $(root, `[data-opt="${k}"]`).checked;
    let state = { size: ['medium'], hobbies: ['reading', 'music'] };
    let last = '';

    function read() {
      state = {
        size: $$(form, '[data-g="size"]:checked').map((x) => x.dataset.v),
        hobbies: $$(form, '[data-g="hobbies"]:checked').map((x) => x.dataset.v),
      };
    }

    function render() {
      const same = opt('samename');
      const values = opt('values');
      const nm = (i) => (same ? 'size' : `size${i + 1}`);
      const vAttr = (v) => (values ? ` value="${v}"` : '');
      form.innerHTML =
        `<fieldset><legend>Size</legend>${FR_SIZES.map(
          (v, i) => `<label><input type="radio" data-g="size" data-v="${v}" name="${nm(i)}"${vAttr(v)}${state.size.includes(v) ? ' checked' : ''}> ${v[0].toUpperCase() + v.slice(1)}</label>`
        ).join('')}</fieldset>` +
        `<fieldset><legend>Hobbies</legend>${FR_HOBBIES.map(
          (v) => `<label><input type="checkbox" data-g="hobbies" data-v="${v}" name="hobbies"${vAttr(v)}${state.hobbies.includes(v) ? ' checked' : ''}> ${v[0].toUpperCase() + v.slice(1)}</label>`
        ).join('')}</fieldset>`;
      const line = (type, n, v, chk) =>
        esc(`<input type="${type}" `) +
        (same || type === 'checkbox' ? esc(`name="${n}"`) : `<span class="bad">${esc(`name="${n}"`)}</span>`) +
        (values ? esc(` value="${v}"`) : '') +
        (chk ? esc(' checked') : '') +
        esc('>');
      code.innerHTML = [...FR_SIZES.map((v, i) => line('radio', nm(i), v, state.size.includes(v))), '', ...FR_HOBBIES.map((v) => line('checkbox', 'hobbies', v, state.hobbies.includes(v)))].join('\n');
      update();
    }

    function update() {
      const pairs = pairsOf(form);
      const key = JSON.stringify(pairs);
      sent.innerHTML = pairs.length
        ? pairs.map(([k, v]) => `<span class="wv-fr-pair${v === 'on' ? ' is-bad' : ''}"><code>${esc(k)}=${esc(v)}</code></span>`).join('')
        : '<span class="wv-muted">(nothing is checked: nothing is sent)</span>';
      if (key !== last) $$(sent, '.wv-fr-pair').forEach((p) => flash(p, 'is-new'));
      last = key;
      const notes = [];
      if (!opt('samename')) notes.push(state.size.length > 1 ? '✗ Each radio has its own <code>name</code>, so each is its own group: you can pick every size and never un-pick one.' : 'Each radio has its own <code>name</code>. Now try picking a second size.');
      if (!opt('values')) notes.push('✗ Without <code>value</code> the browser sends <code>on</code>: the server can’t tell which one was picked.');
      if (!notes.length) notes.push('✓ The radios share <code>name="size"</code>, so only one can be picked (try the arrow keys). Checked boxes are sent, unchecked ones are not, and <code>hobbies</code> can appear several times.');
      cap.innerHTML = notes.join(' ');
    }

    form.addEventListener('change', (e) => {
      read();
      render();
      // keep keyboard focus on the same control after redrawing
      const again = $(form, `[data-g="${e.target.dataset.g}"][data-v="${e.target.dataset.v}"]`);
      if (again) again.focus();
    });
    $$(root, '[data-opt]').forEach((el) => el.addEventListener('change', () => {
      if (el.dataset.opt === 'samename' && el.checked && state.size.length > 1) state.size = [state.size[0]];
      render();
    }));
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 5. The button that submits by accident                              */
  /* ------------------------------------------------------------------ */

  function initFbutton(root) {
    addSpeed(root);
    const form = $(root, '.wv-fb-form');
    const show = $(root, '[data-b="show"]');
    const pw = $(form, '[name="password"]');
    const email = $(form, '[name="email"]');
    const load = $(root, '.wv-fb-load');
    const veil = $(root, '.wv-fb-veil');
    const code = $(root, '.wv-fb-code');
    const log = $(root, '.wv-fb-log');
    const cap = $(root, '.wv-caption');
    const typeBox = $(root, '[data-opt="type"]');
    let reloads = 0;
    let busy = false;

    const fill = () => {
      email.value = 'ana@example.com';
      pw.value = 'Tbilisi2026!';
      pw.type = 'password';
      show.innerHTML = '<fa-icon name="eye"></fa-icon> Show';
    };
    const say = (html, cls = '') => {
      log.insertAdjacentHTML('afterbegin', `<li class="${cls}">${html}</li>`);
      while (log.children.length > 4) log.lastElementChild.remove();
    };

    function render() {
      if (typeBox.checked) show.setAttribute('type', 'button');
      else show.removeAttribute('type');
      const showLine = typeBox.checked ? esc('<button type="button">👁 Show</button>') : `${esc('<button>👁 Show</button>')}   <span class="bad">← no type = submit!</span>`;
      code.innerHTML = [esc('<form action="/signup" method="post">'), esc('  <input type="email" name="email">'), esc('  <input type="password" name="password">'), `  <mark>${showLine}</mark>`, esc('  <button type="reset">↺ Reset</button>'), esc('  <button>Sign up</button>'), esc('</form>')].join('\n');
    }

    async function reload(text) {
      busy = true;
      const dur = (reduced() ? 200 : 1100) / speedOf(root);
      veil.hidden = false;
      const a = load.animate([{ width: '0%' }, { width: '100%' }], { duration: dur, easing: 'ease-in', fill: 'forwards' });
      const b = veil.animate([{ opacity: 0 }, { opacity: 0.92, offset: 0.4 }, { opacity: 0.92 }], { duration: dur, fill: 'forwards' });
      await Promise.all([a.finished, b.finished]).catch(() => {});
      form.reset();
      pw.type = 'password';
      show.innerHTML = '<fa-icon name="eye"></fa-icon> Show';
      await wait(root, 250);
      const c = veil.animate([{ opacity: 0.92 }, { opacity: 0 }], { duration: 300 / speedOf(root), fill: 'forwards' });
      await c.finished.catch(() => {});
      a.cancel();
      b.cancel();
      c.cancel();
      veil.hidden = true;
      if (text) cap.innerHTML = text;
      busy = false;
    }

    show.addEventListener('click', () => {
      if (show.getAttribute('type') !== 'button') return; // a submit button: the form's submit handler takes over
      const visible = pw.type === 'password';
      pw.type = visible ? 'text' : 'password';
      show.innerHTML = visible ? '<fa-icon name="eyeOff"></fa-icon> Hide' : '<fa-icon name="eye"></fa-icon> Show';
      say('<fa-icon name="eye"></fa-icon> Show → <code>type="button"</code>: nothing is sent, the script just shows the password.', 'ok');
      cap.innerHTML = '✓ With <code>type="button"</code> the button only does what its script says.';
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (busy) return;
      const by = e.submitter;
      if (by === show) {
        reloads++;
        say(`<fa-icon name="eye"></fa-icon> Show → no <code>type</code>, so it is a <strong>submit</strong> button → the form is sent → page reloads (#${reloads})`, 'bad');
        cap.innerHTML = '…';
        await reload(`✗ The page reloaded and the typed email and password are gone. A <code>&lt;button&gt;</code> inside a form is <code>type="submit"</code> unless you say otherwise. Tick the checkbox to fix it.`);
      } else {
        say('Sign up → the form is sent ✓ (that is its job)', 'ok');
        await reload('✓ “Sign up” is the real submit button. Press <strong>Fill in again</strong> or type something, then try <fa-icon name="eye"></fa-icon> Show.');
      }
    });
    form.addEventListener('reset', () => {
      if (busy) return;
      say('↺ Reset → <code>type="reset"</code> clears every field. Rarely useful: people hit it by accident.', '');
      cap.innerHTML = 'Reset buttons are almost never a good idea: one wrong click and everything is gone.';
    });
    $(root, '[data-act="fill"]').addEventListener('click', fill);
    typeBox.addEventListener('change', render);
    render();
    fill();
    cap.innerHTML = 'Press <strong><fa-icon name="eye"></fa-icon> Show</strong> to see the password.';
  }

  /* ------------------------------------------------------------------ */
  /* 6. readonly vs disabled                                             */
  /* ------------------------------------------------------------------ */

  const FST_ROWS = [
    ['type', 'Can type in it'],
    ['tab', 'Tab reaches it'],
    ['copy', 'Can select and copy'],
    ['send', 'Sent with the form'],
  ];

  function initFstates(root) {
    const form = $(root, '.wv-fst-form');
    const fs = $(root, '.wv-fst-fs');
    const grid = $(root, '.wv-fst-table');
    const sent = $(root, '.wv-fst-sent');
    const cap = $(root, '.wv-caption');
    const fields = $$(form, 'input');
    let idx = -1;

    function can(el, what) {
      const off = el.matches(':disabled');
      if (what === 'type') return !off && !el.readOnly;
      return !off;
    }

    function drawTable(active) {
      grid.innerHTML =
        '<span></span>' +
        fields.map((f) => `<span class="wv-fst-h${f === active ? ' is-on' : ''}">${f.closest('label').dataset.row}</span>`).join('') +
        FST_ROWS.map(([k, label]) => `<span class="wv-fst-rl">${label}</span>` + fields.map((f) => `<span class="wv-fst-c ${can(f, k) ? 'ok' : 'bad'}${f === active ? ' is-on' : ''}">${can(f, k) ? '✓' : '✗'}</span>`).join('')).join('');
    }

    function tab() {
      const reach = fields.filter((f) => !f.matches(':disabled'));
      if (!reach.length) {
        cap.innerHTML = '⇥ Tab finds nothing: <code>&lt;fieldset disabled&gt;</code> switched off every field inside it.';
        return;
      }
      const cur = reach.indexOf(fields[idx]);
      const next = reach[(cur + 1) % reach.length];
      const skipped = fields.slice(idx + 1 < fields.indexOf(next) ? idx + 1 : 0, fields.indexOf(next)).filter((f) => f.matches(':disabled'));
      idx = fields.indexOf(next);
      next.focus();
      skipped.forEach((f) => flash(f.closest('label'), 'is-skipped'));
      const kind = next.closest('label').dataset.row;
      cap.innerHTML =
        (skipped.length ? '⇥ Tab jumped over the <strong>disabled</strong> field. ' : '⇥ ') +
        (kind === 'readonly' ? 'The <strong>readonly</strong> field gets focus: you can select and copy, but not change it.' : kind === 'normal' ? 'A normal field.' : '');
    }

    function send() {
      const pairs = pairsOf(form);
      const names = pairs.map(([k]) => k);
      sent.innerHTML =
        fields
          .map((f) => (names.includes(f.name) ? `<span class="wv-fr-pair"><code>${esc(f.name)}=${esc(f.value)}</code></span>` : `<span class="wv-fr-pair is-gone"><code>${esc(f.name)}</code> not sent</span>`))
          .join('');
      $$(sent, '.wv-fr-pair').forEach((p) => flash(p, 'is-new'));
      cap.innerHTML = fs.disabled
        ? '✗ Nothing is sent: every field inside a disabled fieldset is disabled.'
        : 'The <strong>readonly</strong> order number is sent, the <strong>disabled</strong> coupon is not. Need a fixed value to reach the server? Use <code>readonly</code>.';
    }

    form.addEventListener('focusin', (e) => {
      idx = fields.indexOf(e.target);
      drawTable(e.target);
    });
    form.addEventListener('focusout', () => drawTable(null));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      send();
    });
    $(root, '[data-act="tab"]').addEventListener('click', tab);
    $(root, '[data-act="send"]').addEventListener('click', send);
    $(root, '[data-opt="fieldset"]').addEventListener('change', (e) => {
      fs.disabled = e.target.checked;
      fs.classList.toggle('is-boxed', e.target.checked);
      sent.innerHTML = '';
      drawTable(null);
      cap.innerHTML = e.target.checked ? '<code>&lt;fieldset disabled&gt;</code> turns off every field inside it at once: try Tab and Submit.' : 'Try ⇥ Tab and 📤 Submit.';
    });
    // Keyboard users can also use the real Tab key: focusin keeps the table in step
    drawTable(null);
    cap.innerHTML = 'Try ⇥ Tab and <fa-icon name="mail"></fa-icon> Submit, or click into the fields and type.';
  }

  /* ------------------------------------------------------------------ */
  /* 7. Meter colors                                                     */
  /* ------------------------------------------------------------------ */

  const FM_PRESETS = {
    disk: { label: 'Disk used', unit: '%', min: 0, max: 100, value: 85, low: 60, high: 80, optimum: 20 },
    battery: { label: 'Battery', unit: '%', min: 0, max: 100, value: 30, low: 20, high: 80, optimum: 100 },
    temp: { label: 'Room temperature', unit: '°C', min: 10, max: 35, value: 29, low: 18, high: 25, optimum: 21 },
  };
  const FM_REGION = ['low', 'middle', 'high'];
  const FM_COLOR = ['green', 'yellow', 'red'];

  function initFmeter(root) {
    addSpeed(root);
    const scale = $(root, '.wv-fm-scale');
    const meter = $(root, '.wv-fm-meter');
    const state = $(root, '.wv-fm-state');
    const code = $(root, '.wv-fm-code');
    const title = $(root, '.wv-fm-name');
    const cap = $(root, '.wv-caption');
    const btnPlay = $(root, '[data-act="play"]');
    const inputs = Object.fromEntries($$(root, '[data-m]').map((i) => [i.dataset.m, i]));
    let p = { ...FM_PRESETS.disk };
    let token = 0;

    const region = (x) => (x < p.low ? 0 : x > p.high ? 2 : 1);
    const pct = (x) => `${((x - p.min) / (p.max - p.min)) * 100}%`;

    function render() {
      p.low = Math.min(Math.max(p.low, p.min), p.max);
      p.high = Math.min(Math.max(p.high, p.low), p.max);
      for (const k of ['value', 'low', 'high', 'optimum']) {
        const i = inputs[k];
        i.min = p.min;
        i.max = p.max;
        i.value = p[k];
        i.nextElementSibling.textContent = `${p[k]}${p.unit}`;
      }
      const o = region(p.optimum);
      const v = region(p.value);
      const d = Math.abs(o - v);
      const bounds = [p.min, p.low, p.high, p.max];
      scale.innerHTML =
        '<div class="wv-fm-bands">' +
        [0, 1, 2]
          .map((r) => {
            const w = bounds[r + 1] - bounds[r];
            const dist = Math.abs(o - r);
            return `<span class="wv-fm-band is-${FM_COLOR[dist]}" style="flex:${w} 1 0">${w > (p.max - p.min) * 0.12 ? `${FM_REGION[r]}${r === o ? ' ★' : ''}` : ''}</span>`;
          })
          .join('') +
        '</div>' +
        `<span class="wv-fm-mark is-low" style="left:${pct(p.low)}">low</span>` +
        `<span class="wv-fm-mark is-high" style="left:${pct(p.high)}">high</span>` +
        `<span class="wv-fm-mark is-opt" style="left:${pct(p.optimum)}">★ optimum</span>` +
        `<span class="wv-fm-mark is-val" style="left:${pct(p.value)}">▼ ${p.value}${p.unit}</span>`;
      for (const k of ['min', 'max', 'low', 'high', 'optimum', 'value']) meter[k] = p[k];
      title.textContent = p.label;
      state.innerHTML = `<span class="wv-fm-dot is-${FM_COLOR[d]}"></span> ${['optimum', 'OK, not ideal', 'bad'][d]}`;
      code.innerHTML = esc(`<meter value="${p.value}" min="${p.min}" max="${p.max}"\n       low="${p.low}" high="${p.high}"\n       optimum="${p.optimum}"></meter>`);
      cap.innerHTML =
        `The value is in the <strong>${FM_REGION[v]}</strong> region, <code>optimum</code> is in the <strong>${FM_REGION[o]}</strong> region` +
        (d === 0 ? ': same region → <strong>green</strong>.' : d === 1 ? ': next to it → <strong>yellow</strong>.' : ': two regions away → <strong>red</strong>.') +
        (o === 1 ? ' With the optimum in the middle, both ends are only “one away”, so there is no red.' : '');
    }

    for (const [k, i] of Object.entries(inputs))
      i.addEventListener('input', () => {
        token++;
        p[k] = Number(i.value);
        render();
      });

    btnPlay.addEventListener('click', async () => {
      const my = ++token;
      btnPlay.disabled = true;
      const span = p.max - p.min;
      for (let x = p.min; x <= p.max; x += span / 50) {
        if (my !== token) break;
        p.value = Math.round(x);
        render();
        await wait(root, 70);
      }
      btnPlay.disabled = false;
    });
    choice(root, 'mp', (k) => {
      token++;
      p = { ...FM_PRESETS[k] };
      render();
    });
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 8. Validation inspector                                             */
  /* ------------------------------------------------------------------ */

  const FV_PRESETS = {
    user: { label: 'Username', attrs: { type: 'text', required: '', minlength: '3' }, tries: [''], typeIt: 'Type “an”, then “ana” yourself.' },
    pass: { label: 'Password', attrs: { type: 'password', required: '', minlength: '8', maxlength: '20' }, tries: [''], typeIt: 'Type a short password, then a long one: after 20 characters it just stops.' },
    age: { label: 'Age', attrs: { type: 'number', min: '1', max: '100' }, tries: ['0', '42', '150', '4.5'] },
    email: { label: 'Email', attrs: { type: 'email', required: '' }, tries: ['ana', 'ana@', 'ana@example.com'] },
    code: { label: 'Country code', attrs: { type: 'text', pattern: '[A-Za-z]{3,}', title: 'At least 3 letters' }, tries: ['GE', 'GE0', 'GEO'] },
  };
  const FV_FLAGS = [
    ['valueMissing', 'required', 'it is empty, but required'],
    ['typeMismatch', 'type', 'it is not an email address'],
    ['patternMismatch', 'pattern', 'it does not match the pattern'],
    ['tooShort', 'minlength', 'it is shorter than minlength'],
    ['tooLong', 'maxlength', 'it is longer than maxlength'],
    ['rangeUnderflow', 'min', 'it is below min'],
    ['rangeOverflow', 'max', 'it is above max'],
    ['stepMismatch', 'step', 'it is not a whole number (number fields allow step="1" by default)'],
    ['badInput', 'number', 'the browser cannot read it as a number'],
  ];

  function initFvalid(root) {
    const form = $(root, '.wv-fv-form');
    let input = $(root, '.wv-fv-in');
    const lbl = $(root, '.wv-fv-label span');
    const tries = $(root, '.wv-fv-tries');
    const code = $(root, '.wv-fv-code');
    const flags = $(root, '.wv-fv-flags');
    const msg = $(root, '.wv-fv-msg');
    const pseudo = $(root, '.wv-fv-pseudo');
    const cap = $(root, '.wv-caption');
    let preset = 'user';

    const relevant = (flag, attrs) =>
      ({
        valueMissing: 'required' in attrs,
        typeMismatch: attrs.type === 'email',
        patternMismatch: 'pattern' in attrs,
        tooShort: 'minlength' in attrs,
        tooLong: 'maxlength' in attrs,
        rangeUnderflow: 'min' in attrs,
        rangeOverflow: 'max' in attrs,
        stepMismatch: attrs.type === 'number',
        badInput: attrs.type === 'number',
      })[flag];

    function matches(sel) {
      try {
        return input.matches(sel);
      } catch {
        return null;
      }
    }

    function update() {
      const v = input.validity;
      const attrs = FV_PRESETS[preset].attrs;
      flags.innerHTML =
        FV_FLAGS.map(([f]) => `<li class="${v[f] ? 'is-on' : ''}${relevant(f, attrs) ? '' : ' is-dim'}"><code>${f}</code> <b>${v[f]}</b></li>`).join('') +
        `<li class="is-valid ${v.valid ? 'ok' : 'bad'}"><code>valid</code> <b>${v.valid}</b></li>`;
      msg.innerHTML = input.validationMessage ? `<span class="wv-ps-label">validationMessage (the browser’s own words)</span>${esc(input.validationMessage)}` : '';
      pseudo.innerHTML = [':valid', ':invalid', ':user-valid', ':user-invalid']
        .map((s) => {
          const m = matches(s);
          return `<span class="wv-fv-ps${m ? ' is-on' : ''}${m === null ? ' is-na' : ''}"><code>${s}</code> ${m === null ? 'n/a' : m ? '✓' : '✗'}</span>`;
        })
        .join('');
      const on = FV_FLAGS.filter(([f]) => v[f]);
      if (on.length) cap.innerHTML = `✗ Invalid: ${on.map(([, , t]) => t).join('; ')}.` + (matches(':user-invalid') === false ? ' <span class="wv-muted"><code>:user-invalid</code> waits until you have edited the field and left it.</span>' : '');
      else cap.innerHTML = input.value || !('required' in attrs) ? '✓ Every rule passes: <code>validity.valid</code> is <code>true</code>.' : '';
    }

    function setPreset(k) {
      preset = k;
      const f = FV_PRESETS[k];
      // A fresh input, so the browser forgets whether the user has edited it
      const fresh = document.createElement('input');
      fresh.className = 'wv-fv-in';
      fresh.name = 'field';
      for (const [a, val] of Object.entries(f.attrs)) fresh.setAttribute(a, val);
      input.replaceWith(fresh);
      input = fresh;
      bind(fresh);
      lbl.textContent = f.label;
      tries.innerHTML =
        '<span class="wv-muted">Try:</span> ' +
        f.tries.map((t) => `<button type="button" class="wv-chip" data-try="${esc(t)}">${t ? esc(t) : '(empty)'}</button>`).join('') +
        (f.typeIt ? `<span class="wv-muted">${f.typeIt} <code>minlength</code> only checks text a person typed: a value set by a script doesn’t count.</span>` : '');
      code.textContent = `<input ${Object.entries(f.attrs)
        .map(([a, val]) => (val === '' ? a : `${a}="${val}"`))
        .join(' ')}>`;
      update();
      cap.innerHTML = 'Type in the field or use the “Try” buttons. Then press Submit: the browser shows its own message.';
    }

    function bind(el) {
      ['input', 'blur', 'focus', 'change'].forEach((ev) => el.addEventListener(ev, () => requestAnimationFrame(update)));
    }

    tries.addEventListener('click', (e) => {
      const b = e.target.closest('[data-try]');
      if (!b) return;
      typeInto(input, b.dataset.try);
      input.blur();
      requestAnimationFrame(update);
    });
    form.addEventListener('invalid', () => setTimeout(() => (cap.innerHTML = '✗ The browser stopped the submit and showed its own message next to the field.'), 60), true);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      cap.innerHTML = '✓ Every rule passes, so the browser lets the form be sent.';
    });
    choice(root, 'vp', setPreset);
    setPreset('user');
  }

  /* ------------------------------------------------------------------ */
  /* 9. Can a screen reader hear the error?                              */
  /* ------------------------------------------------------------------ */

  function initFerror(root) {
    addSpeed(root);
    const input = $(root, '.wv-fe-in');
    const err = $(root, '.wv-fe-err');
    const page = $(root, '.wv-fe-page');
    const code = $(root, '.wv-fe-code');
    const cap = $(root, '.wv-caption');
    const say = typer(root, $(root, '.wv-fe-say'));
    let mode = 'border';

    const SPEECH = {
      border: 'Email, edit text, ana@',
      text: 'Email, edit text, ana@',
      aria: 'Email, invalid entry, edit text, ana@ … Enter an email like name@example.com',
    };
    const CAPS = {
      border: '✗ Only the red border says something is wrong, and a screen reader can’t see colors.',
      text: '✗ The message is right there on the screen, but nothing connects it to the field, so the reader never reads it.',
      aria: '✓ <code>aria-invalid</code> adds “invalid entry”, and <code>aria-describedby</code> makes the reader read the message right after the field.',
    };

    function render() {
      const aria = mode === 'aria';
      err.hidden = mode === 'border';
      if (aria) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', err.id);
      } else {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
      }
      page.classList.toggle('is-linked', aria);
      const inputLine = aria
        ? esc('<input id="mail" type="email" ') + '<mark class="a">aria-invalid="true"</mark>\n       <mark class="b">aria-describedby="mail-error"</mark>' + esc('>')
        : esc('<input id="mail" type="email">');
      const errLine = mode === 'border' ? '<span class="gone">&lt;!-- no message --&gt;</span>' : aria ? esc('<p ') + '<mark class="b">id="mail-error"</mark>' + esc('>Enter an email like …</p>') : esc('<p class="error">Enter an email like …</p>');
      code.innerHTML = [esc('<label for="mail">Email</label>'), inputLine, errLine].join('\n');
      $(root, '.wv-fe-say').textContent = '';
      cap.innerHTML = 'Press <strong>⇥ Tab into the field</strong> and listen.';
    }

    input.addEventListener('focus', async () => {
      const ok = await say(SPEECH[mode]);
      if (ok) cap.innerHTML = CAPS[mode];
    });
    $(root, '[data-act="play"]').addEventListener('click', () => {
      input.blur();
      input.focus();
    });
    $(root, '[data-opt="blind"]').addEventListener('change', (e) => page.classList.toggle('is-blind', e.target.checked));
    choice(root, 'em', (m) => {
      mode = m;
      render();
    });
    render();
  }

  window.Visuals.register({
    fsend: initFsend,
    fkeys: initFkeys,
    flabel: initFlabel,
    fradio: initFradio,
    fbutton: initFbutton,
    fstates: initFstates,
    fmeter: initFmeter,
    fvalid: initFvalid,
    ferror: initFerror,
  });
})();
