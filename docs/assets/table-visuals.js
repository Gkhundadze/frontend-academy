/**
 * Tables: interactive illustrations.
 *
 * Widgets (data-wv="…"), wired up by Visuals.register() at the end:
 *   tmap      – the expenses table built row by row; point at the code or a cell
 *   tsr       – what a screen reader says: <th scope> vs bold <td>, with and without <caption>
 *   tmerge    – rowspan and colspan, and counting the cells of each row
 *   tcollapse – border-collapse: separate vs collapse, with a zoom lens on the borders
 *   tnum      – live numbers: alignment and tabular-nums
 *   tscroll   – a wide table on a phone: the page scrolls vs the table scrolls, sticky column
 */
(() => {
  'use strict';

  const { reduced, wait, speedOf, addSpeed, $, $$, esc, pop, stageTools, stepper } = window.Visuals;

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

  /** Restart a one-shot CSS animation class. */
  function flash(el, cls = 'is-new') {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  const EXP = {
    caption: 'Monthly expenses, 2026',
    head: ['Category', 'January', 'February'],
    body: [
      ['Rent', '₾1,200', '₾1,200'],
      ['Food', '₾640', '₾580'],
      ['Transport', '₾90', '₾110'],
    ],
    foot: ['Total', '₾1,930', '₾1,890'],
  };

  /* ------------------------------------------------------------------ */
  /* 1. From code to table, row by row                                    */
  /* ------------------------------------------------------------------ */

  const TM_TEXT = {
    table: '<code>&lt;table&gt;</code>: the box around everything. Inside it go only table parts: <code>caption</code>, <code>thead</code>, <code>tbody</code>, <code>tfoot</code> and rows.',
    caption: '<code>&lt;caption&gt;</code>: the title of the table. It must be the first thing inside <code>&lt;table&gt;</code>. A screen reader reads it as soon as you enter the table.',
    thead: '<code>&lt;thead&gt;</code>: the header rows. When a long table is printed, browsers repeat it at the top of every page.',
    tbody: '<code>&lt;tbody&gt;</code>: the data rows. If you leave it out, the browser adds one by itself.',
    tfoot: '<code>&lt;tfoot&gt;</code>: summary rows, such as totals.',
    tr: '<code>&lt;tr&gt;</code>: one row. There is <strong>no element for a column</strong>: a column is simply the cells at the same position in every row.',
  };

  function initTmap(root) {
    const code = $(root, '.wv-tm-code');
    const table = $(root, '.wv-tm-table');
    const explain = $(root, '.wv-explain');
    const intro = explain.innerHTML;
    const rows = [EXP.head, ...EXP.body, EXP.foot];

    // Every piece of code and every table part has data-k (its kind) and data-s
    // (the step that adds it). A code piece and its table part share data-id.
    const part = (k, s, html, id) =>
      `<span class="wv-tm-p" data-k="${k}" data-s="${s}"${id ? ` data-id="${id}"` : ''}>${esc(html)}</span>`;
    const kindOf = (r, i) => (r === 0 ? 'thcol' : i === 0 ? 'throw' : 'td');
    const cellCode = (r, i, v) => {
      const k = kindOf(r, i);
      return k === 'td' ? `<td>${v}</td>` : `<th scope="${k === 'thcol' ? 'col' : 'row'}">${v}</th>`;
    };
    const rowCode = (r, s) =>
      `    ${part('tr', s, '<tr>', `r${r}`)} ` +
      rows[r].map((v, i) => part(kindOf(r, i), s, cellCode(r, i, v), `r${r}c${i}`)).join(' ') +
      ` ${part('tr', s, '</tr>', `r${r}`)}`;

    code.innerHTML = [
      part('table', 0, '<table>'),
      `  ${part('caption', 0, `<caption>${EXP.caption}</caption>`, 'cap')}`,
      `  ${part('thead', 1, '<thead>')}`,
      rowCode(0, 1),
      `  ${part('thead', 1, '</thead>')}`,
      `  ${part('tbody', 2, '<tbody>')}`,
      rowCode(1, 2),
      rowCode(2, 3),
      rowCode(3, 4),
      `  ${part('tbody', 4, '</tbody>')}`,
      `  ${part('tfoot', 5, '<tfoot>')}`,
      rowCode(4, 5),
      `  ${part('tfoot', 5, '</tfoot>')}`,
      part('table', 0, '</table>'),
    ].join('\n');

    const cell = (r, i, v) => {
      const k = kindOf(r, i);
      const tag = k === 'td' ? 'td' : 'th';
      const scope = k === 'td' ? '' : ` scope="${k === 'thcol' ? 'col' : 'row'}"`;
      return `<${tag}${scope} class="wv-tm-p" data-k="${k}" data-s="${STEP_OF_ROW[r]}" data-id="r${r}c${i}" tabindex="-1">${esc(v)}</${tag}>`;
    };
    const STEP_OF_ROW = [1, 2, 3, 4, 5];
    const tr = (r) => `<tr class="wv-tm-p" data-k="tr" data-s="${STEP_OF_ROW[r]}" data-id="r${r}">${rows[r].map((v, i) => cell(r, i, v)).join('')}</tr>`;
    table.innerHTML =
      `<caption class="wv-tm-p" data-k="caption" data-s="0" data-id="cap">${esc(EXP.caption)}</caption>` +
      `<thead class="wv-tm-p" data-k="thead" data-s="1">${tr(0)}</thead>` +
      `<tbody class="wv-tm-p" data-k="tbody" data-s="2">${tr(1)}${tr(2)}${tr(3)}</tbody>` +
      `<tfoot class="wv-tm-p" data-k="tfoot" data-s="5">${tr(4)}</tfoot>`;
    table.classList.add('wv-tm-p');
    table.dataset.k = 'table';

    const pieces = () => $$(root, '.wv-tm-p').filter((p) => p !== table);

    function point(p) {
      if (!p || p.classList.contains('is-hidden')) return;
      $$(root, '.is-lit, .is-head').forEach((x) => x.classList.remove('is-lit', 'is-head'));
      const { k, id } = p.dataset;
      const twins = id ? $$(root, `.wv-tm-p[data-id="${id}"]`) : [...$$(root, `.wv-tm-p[data-k="${k}"]`), ...(k === 'table' ? [table] : [])];
      twins.forEach((x) => x.classList.add('is-lit'));

      let text = TM_TEXT[k];
      const m = id && id.match(/^r(\d)c(\d)$/);
      if (m) {
        const r = Number(m[1]);
        const c = Number(m[2]);
        const v = rows[r][c];
        if (k === 'td') {
          [`r${r}c0`, `r0c${c}`].forEach((h) => $$(root, `.wv-tm-p[data-id="${h}"]`).forEach((x) => x.classList.add('is-head')));
          text = `<code>&lt;td&gt;</code>: a data cell. Its headers are <strong>${esc(rows[r][0])}</strong> (its row) and <strong>${esc(rows[0][c])}</strong> (its column), so a screen reader says: “${esc(rows[r][0])}, ${esc(rows[0][c])}, ${esc(v)}”.`;
        } else if (k === 'throw') {
          text = `<code>&lt;th scope="row"&gt;</code>: the header of its row. Every cell of this row is read as “${esc(v)}, …”.`;
        } else {
          text = `<code>&lt;th scope="col"&gt;</code>: the header of the column below it. Every cell in this column is read with “${esc(v)}”.`;
        }
      }
      explain.innerHTML = text;
      explain.style.borderLeftColor = getComputedStyle(p).getPropertyValue('--c').trim();
    }

    const pick = (e) => point(e.target.closest('.wv-tm-p'));
    root.addEventListener('mouseover', pick);
    root.addEventListener('click', pick);

    const tools = stageTools($(root, '.wv-tm-paper'));

    async function reveal(s) {
      if (s === 0) pieces().forEach((p) => p.classList.add('is-hidden'));
      for (const p of $$(code, `.wv-tm-p[data-s="${s}"]`)) {
        const { k, id } = p.dataset;
        const twins = $$(table, `.wv-tm-p[data-s="${s}"]` + (id ? `[data-id="${id}"]` : `[data-k="${k}"]`));
        [p, ...twins].forEach((x) => {
          x.classList.remove('is-hidden');
          flash(x);
        });
        point(p);
        await tools.wait(/c\d$/.test(id || '') || k === 'caption' ? 520 : 300);
      }
    }

    stepper(root, [0, 1, 2, 3, 4, 5].map((s) => () => reveal(s)), tools, () => {
      pieces().forEach((p) => p.classList.remove('is-hidden', 'is-lit', 'is-head', 'is-new'));
      explain.innerHTML = intro;
      explain.style.borderLeftColor = '';
    });
  }

  /* ------------------------------------------------------------------ */
  /* 2. What a screen reader says                                         */
  /* ------------------------------------------------------------------ */

  function initTsr(root) {
    addSpeed(root);
    const paper = $(root, '.wv-tsr-paper');
    const table = $(root, '.wv-tsr-table');
    const say = $(root, '.wv-tsr-say');
    const codeEl = $(root, '.wv-tsr-code');
    const cap = $(root, '.wv-caption');
    const btnRead = $(root, '[data-act="read"]');
    const rows = [EXP.head, ...EXP.body, EXP.foot];
    let mode = 'th';
    let withCaption = true;
    let r = 2;
    let c = 2;
    let token = 0;
    let reading = 0;

    function build() {
      const html = (v, ri, ci) => {
        const at = `data-r="${ri}" data-c="${ci}"`;
        if (ri > 0 && ci > 0) return `<td ${at}>${esc(v)}</td>`;
        return mode === 'th'
          ? `<th scope="${ri === 0 ? 'col' : 'row'}" ${at}>${esc(v)}</th>`
          : `<td class="wv-tsr-fake" ${at}><b>${esc(v)}</b></td>`;
      };
      table.innerHTML =
        (withCaption ? `<caption>${esc(EXP.caption)}</caption>` : '') +
        rows.map((row, ri) => `<tr>${row.map((v, ci) => html(v, ri, ci)).join('')}</tr>`).join('');
      mark();
    }

    function speech(ri, ci) {
      const v = rows[ri][ci];
      if (mode === 'bold') return `Row ${ri + 1}, column ${ci + 1}, ${v}`;
      if (ri === 0) return `${v}, column header`;
      if (ci === 0) return `${v}, row header`;
      return `${rows[ri][0]}, ${rows[0][ci]}, ${v}`;
    }
    const tableIntro = () => `Table${withCaption ? `, ${EXP.caption}` : ''}, ${rows.length} rows, 3 columns`;

    function mark() {
      $$(table, '[data-r]').forEach((el) => {
        const er = Number(el.dataset.r);
        const ec = Number(el.dataset.c);
        el.classList.toggle('is-cur', er === r && ec === c);
        el.classList.toggle('is-hdr', mode === 'th' && r > 0 && c > 0 && ((er === r && ec === 0) || (er === 0 && ec === c)));
      });
      const tagOf = (ri, ci) => {
        const v = rows[ri][ci];
        if (ri > 0 && ci > 0) return `<td>${v}</td>`;
        return mode === 'th' ? `<th scope="${ri === 0 ? 'col' : 'row'}">${v}</th>` : `<td><b>${v}</b></td>`;
      };
      const lines = [];
      if (r > 0 && c > 0) {
        const note = mode === 'th' ? ['← row header', '← column header'] : ['← only bold text', '← only bold text'];
        lines.push(`${esc(tagOf(r, 0))}  <span class="wv-tsr-note">${note[0]}</span>`);
        lines.push(`${esc(tagOf(0, c))}  <span class="wv-tsr-note">${note[1]}</span>`);
      }
      lines.push(`<span class="wv-tsr-this">${esc(tagOf(r, c))}</span>  <span class="wv-tsr-note">← this cell</span>`);
      codeEl.innerHTML = lines.join('\n');
      cap.innerHTML =
        (mode === 'th'
          ? 'The screen reader finds the headers through <code>&lt;th&gt;</code> and <code>scope</code> and says them before the value.'
          : 'It <em>looks</em> exactly the same, but <code>&lt;b&gt;</code> is only bold text. The reader can only give the position: which month was column 3 again?') +
        (withCaption ? '' : ' Without <code>&lt;caption&gt;</code> the reader just says “Table, 5 rows”: what is this table about?');
    }

    async function speak(text) {
      const my = ++token;
      root.classList.add('is-speaking');
      if (reduced()) say.textContent = text;
      else {
        for (let i = 1; i <= text.length; i++) {
          if (my !== token) return false;
          say.textContent = text.slice(0, i);
          await wait(root, 24);
        }
      }
      if (my === token) root.classList.remove('is-speaking');
      return my === token;
    }

    function go(nr, nc) {
      reading++;
      btnRead.innerHTML = '<fa-icon name="play"></fa-icon> Read the row';
      r = Math.max(0, Math.min(rows.length - 1, nr));
      c = Math.max(0, Math.min(2, nc));
      mark();
      speak(speech(r, c));
    }

    const MOVES = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
    $$(root, '[data-move]').forEach((b) =>
      b.addEventListener('click', () => {
        const [dr, dc] = MOVES[b.dataset.move];
        go(r + dr, c + dc);
      })
    );
    paper.addEventListener('keydown', (e) => {
      const key = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
      if (!key) return;
      e.preventDefault();
      const [dr, dc] = MOVES[key];
      go(r + dr, c + dc);
    });
    table.addEventListener('click', (e) => {
      const el = e.target.closest('[data-r]');
      if (el) go(Number(el.dataset.r), Number(el.dataset.c));
    });

    btnRead.addEventListener('click', async () => {
      const my = ++reading;
      if (btnRead.dataset.on === '1') {
        btnRead.dataset.on = '';
        btnRead.innerHTML = '<fa-icon name="play"></fa-icon> Read the row';
        return;
      }
      btnRead.dataset.on = '1';
      btnRead.innerHTML = '<fa-icon name="pause"></fa-icon> Stop';
      if (r === 0) r = 1;
      for (let ci = 0; ci < 3; ci++) {
        c = ci;
        mark();
        if (!(await speak(speech(r, c))) || my !== reading) return;
        await wait(root, 550);
        if (my !== reading) return;
      }
      btnRead.dataset.on = '';
      btnRead.innerHTML = '<fa-icon name="play"></fa-icon> Read the row';
    });

    choice(root, 'mode', (m) => {
      mode = m;
      build();
      speak(tableIntro());
    });
    $(root, '[data-opt="caption"]').addEventListener('change', (e) => {
      withCaption = e.target.checked;
      build();
      speak(tableIntro());
    });

    build();
    say.textContent = speech(r, c);
  }

  /* ------------------------------------------------------------------ */
  /* 3. rowspan and colspan                                               */
  /* ------------------------------------------------------------------ */

  const TG = {
    times: ['10:00', '11:00', '12:00', '13:00'],
    days: ['Mon', 'Tue', 'Wed'],
    grid: [
      ['HTML', 'CSS', 'JS'],
      ['Design', 'Git', 'React'],
      ['Figma', 'Sass', 'Node'],
      ['Lunch', 'Lunch', 'Lunch'],
    ],
  };

  function initTmerge(root) {
    const table = $(root, '.wv-tg-table');
    const code = $(root, '.wv-tg-code');
    const cap = $(root, '.wv-caption');
    const removeOpt = $(root, '[data-opt="remove"]');
    const val = { rs: 2, cs: 3 };

    function model() {
      const rows = [{ head: true, cells: [{ text: 'Time' }, ...TG.days.map((d) => ({ text: d }))], above: 0 }];
      for (let i = 0; i < 4; i++) {
        const cells = [{ text: TG.times[i], th: true }];
        let above = 0;
        for (let d = 0; d < 3; d++) {
          const byRow = d === 0 && i > 0 && i < val.rs;
          const byCol = i === 3 && d > 0 && d < val.cs;
          if (byRow) above++;
          if (byRow || byCol) {
            if (!removeOpt.checked) cells.push({ text: TG.grid[i][d], extra: true });
            else if (byRow) cells.push({ gone: true });
            continue;
          }
          const cell = { text: TG.grid[i][d] };
          if (i === 0 && d === 0) {
            cell.k = 'row';
            if (val.rs > 1) {
              cell.rowspan = val.rs;
              cell.text = `HTML (${val.rs} hours)`;
            }
          }
          if (i === 3 && d === 0) {
            cell.k = 'col';
            if (val.cs > 1) {
              cell.colspan = val.cs;
              cell.text = 'Lunch break';
            }
          }
          if (i === 3) cell.lunch = true;
          cells.push(cell);
        }
        rows.push({ cells, above });
      }
      return rows;
    }

    function render(changed) {
      const rows = model();
      const attrs = (cell) => (cell.rowspan ? ` rowspan="${cell.rowspan}"` : '') + (cell.colspan ? ` colspan="${cell.colspan}"` : '');
      const cls = (cell) =>
        [cell.k && `wv-tg-${cell.k}`, cell.extra && 'wv-tg-extra', cell.lunch && 'wv-tg-break'].filter(Boolean).join(' ');

      const htmlRow = (row) =>
        `<tr>${row.cells
          .filter((cell) => !cell.gone)
          .map((cell) => {
            const tag = row.head || cell.th ? 'th' : 'td';
            const c = cls(cell);
            return `<${tag}${attrs(cell)}${c ? ` class="${c}"` : ''}>${esc(cell.text)}</${tag}>`;
          })
          .join('')}</tr>`;
      table.innerHTML = `<thead>${htmlRow(rows[0])}</thead><tbody>${rows.slice(1).map(htmlRow).join('')}</tbody>`;

      let broken = false;
      code.innerHTML = rows
        .map((row) => {
          const own = row.cells.filter((cell) => !cell.gone).reduce((n, cell) => n + (cell.colspan || 1), 0);
          const total = own + row.above;
          const ok = total === 4;
          if (!ok) broken = true;
          const cells = row.cells
            .map((cell) => {
              if (cell.gone) return '<span class="wv-tg-gone">&lt;!-- taken by HTML --&gt;</span>';
              const tag = row.head || cell.th ? 'th' : 'td';
              const c = cls(cell);
              return `<span${c ? ` class="${c}"` : ''}>${esc(`<${tag}${attrs(cell)}>${cell.text}</${tag}>`)}</span>`;
            })
            .join('');
          const sum = row.above ? `${own} + ${row.above} from above = ${total}` : `${total}`;
          return `<div class="wv-tg-line${ok ? '' : ' is-bad'}"><code>&lt;tr&gt;${cells}&lt;/tr&gt;</code><span class="wv-tg-count">${sum} ${ok ? '✓' : '✗'}</span></div>`;
        })
        .join('');

      if (changed) {
        $$(root, `.wv-tg-${changed}`).forEach(pop);
      }
      $(root, '[data-o="rs"]').textContent = val.rs;
      $(root, '[data-o="cs"]').textContent = val.cs;
      $$(root, '[data-d]').forEach((b) => {
        const [key, d] = b.dataset.d.split(':');
        const next = val[key] + Number(d);
        b.disabled = next < 1 || next > 3;
      });

      if (broken) {
        cap.innerHTML =
          '✗ The covered cells are still in the code. The browser does not delete them: it <strong>pushes them to the right</strong>, into a column that does not exist (red). Count the cells of each row!';
      } else {
        const parts = [];
        if (val.rs > 1) parts.push(`The HTML cell is <strong>${val.rs} rows tall</strong>, so the next ${val.rs - 1 === 1 ? 'row has' : `${val.rs - 1} rows have`} one cell fewer.`);
        if (val.cs > 1) parts.push(`The lunch cell is <strong>${val.cs} columns wide</strong>: it replaces ${val.cs} cells in its row.`);
        cap.innerHTML = parts.length ? `✓ ${parts.join(' ')} Every row still adds up to 4.` : '✓ No merged cells: every row has 4 cells.';
      }
    }

    $$(root, '[data-d]').forEach((b) =>
      b.addEventListener('click', () => {
        const [key, d] = b.dataset.d.split(':');
        val[key] = Math.max(1, Math.min(3, val[key] + Number(d)));
        render(key === 'rs' ? 'row' : 'col');
      })
    );
    removeOpt.addEventListener('change', () => render('extra'));
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 4. border-collapse                                                   */
  /* ------------------------------------------------------------------ */

  function initTcollapse(root) {
    const table = $(root, '.wv-tc-table');
    const lens = $(root, '.wv-tc-lens');
    const range = $(root, '[data-act="spacing"]');
    const out = $(root, '[data-o="spacing"]');
    const label = $(root, '.wv-tc-measure');
    const cap = $(root, '.wv-caption');
    const codeEl = $(root, '.wv-tc-code');
    let mode = 'separate';
    const Z = 5;

    table.innerHTML =
      '<tr><th>Name</th><th>Age</th><th>City</th></tr><tr><td>Nino</td><td>24</td><td>Tbilisi</td></tr><tr><td>Giorgi</td><td>31</td><td>Batumi</td></tr>';

    function render() {
      const s = Number(range.value);
      table.style.borderCollapse = mode;
      table.style.borderSpacing = mode === 'separate' ? `${s}px` : '';
      range.disabled = mode === 'collapse';
      out.textContent = `${s}px`;
      codeEl.textContent =
        mode === 'collapse'
          ? 'table { border-collapse: collapse; }\nth, td { border: 2px solid; }'
          : `table { border-collapse: separate; border-spacing: ${s}px; }\nth, td { border: 2px solid; }`;

      // The lens: the same table, 5× bigger, centred on the corner where four cells meet
      lens.replaceChildren();
      const clone = table.cloneNode(true);
      clone.removeAttribute('aria-hidden');
      lens.append(clone);
      const tb = table.getBoundingClientRect();
      const cb = table.rows[1].cells[1].getBoundingClientRect();
      const gap = mode === 'separate' ? s / 2 + 2 : 1;
      const jx = cb.left - tb.left - gap + (mode === 'separate' ? 2 : 0);
      const jy = cb.top - tb.top - gap + (mode === 'separate' ? 2 : 0);
      clone.style.width = `${tb.width}px`;
      clone.style.transform = `translate(${lens.clientWidth / 2 - jx * Z}px, ${lens.clientHeight / 2 - jy * Z}px) scale(${Z})`;

      if (mode === 'collapse') {
        label.innerHTML = 'Between two cells: <strong>one 2px line</strong>. The two borders merged into one.';
        cap.innerHTML = '✓ <code>border-collapse: collapse</code>: neighbouring cells share one border. This is what you want for almost every data table.';
      } else {
        label.innerHTML = `Between two cells: 2px + ${s}px gap + 2px = <strong>${4 + s}px</strong>`;
        cap.innerHTML =
          s === 0
            ? 'The default is <code>separate</code>: every cell draws its own border, so between two cells you get a <strong>double line</strong>, even with no gap.'
            : '<code>separate</code> + <code>border-spacing</code>: each cell is its own little box with a gap around it. Rarely what a data table needs.';
      }
    }

    choice(root, 'bc', (m) => {
      mode = m;
      render();
    });
    range.addEventListener('input', render);
    new ResizeObserver(() => render()).observe(table);
    render();
  }

  /* ------------------------------------------------------------------ */
  /* 5. Numbers that don't jump                                           */
  /* ------------------------------------------------------------------ */

  const COURSES = [
    ['HTML', 1204],
    ['CSS', 998],
    ['JavaScript', 11250],
    ['React', 731],
    ['Git', 104],
  ];

  function initTnum(root) {
    addSpeed(root);
    const table = $(root, '.wv-tn-table');
    const right = $(root, '[data-opt="right"]');
    const tab = $(root, '[data-opt="tab"]');
    const btn = $(root, '[data-act="live"]');
    const cap = $(root, '.wv-caption');
    const values = COURSES.map(([, n]) => n);
    const fmt = (n) => n.toLocaleString('en-US');
    let running = false;
    let visible = false;
    let token = 0;

    table.innerHTML =
      '<thead><tr><th scope="col">Course</th><th scope="col" class="num">Students</th><th scope="col" class="num">Today</th></tr></thead><tbody>' +
      COURSES.map(([name, n]) => `<tr><th scope="row">${name}</th><td class="num">${fmt(n)}</td><td class="num wv-tn-d">+0</td></tr>`).join('') +
      '</tbody>';
    const cells = $$(table, 'tbody tr').map((tr) => [tr.cells[1], tr.cells[2]]);

    function style() {
      table.classList.toggle('is-right', right.checked);
      table.classList.toggle('is-tab', tab.checked);
      const key = `${right.checked ? 'r' : 'l'}${tab.checked ? 't' : 'p'}`;
      cap.innerHTML = {
        lp: 'Left-aligned with normal digits: ones, tens and hundreds don’t line up, and the end of each number wobbles whenever it changes.',
        rp: 'Right-aligned: digits now line up by place. But a <code>1</code> is narrower than an <code>8</code>, so the numbers still wiggle as they change.',
        lt: '<code>tabular-nums</code>: every digit is the same width. Still, short and long numbers start at the same edge, so you can’t compare them at a glance.',
        rt: '✓ Right-aligned + <code>font-variant-numeric: tabular-nums</code>: units under units, thousands under thousands, and nothing moves when the numbers change.',
      }[key];
    }

    function step() {
      cells.forEach(([num, diff], i) => {
        if (Math.random() < 0.35) return;
        const big = values[i] > 5000;
        const d = Math.round((Math.random() - 0.4) * (big ? 260 : 24));
        values[i] = Math.max(1, values[i] + d);
        num.textContent = fmt(values[i]);
        diff.textContent = `${d >= 0 ? '+' : '−'}${Math.abs(d)}`;
        diff.classList.toggle('is-down', d < 0);
        flash(num);
      });
    }

    async function loop() {
      const my = ++token;
      while (running && visible && my === token) {
        step();
        await wait(root, 900);
      }
    }

    function setRunning(on) {
      running = on;
      btn.innerHTML = on ? '<fa-icon name="pause"></fa-icon> Pause' : '<fa-icon name="play"></fa-icon> Live';
      btn.setAttribute('aria-pressed', String(on));
      loop();
    }

    btn.addEventListener('click', () => setRunning(!running));
    right.addEventListener('change', style);
    tab.addEventListener('change', style);
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      loop();
    }).observe(root);

    style();
    setRunning(!reduced());
  }

  /* ------------------------------------------------------------------ */
  /* 6. A wide table on a phone                                           */
  /* ------------------------------------------------------------------ */

  const PHONES = [
    ['Model A', '6.1"', '3,500 mAh', '48 MP', '170 g', '₾2,100'],
    ['Model B', '6.7"', '5,000 mAh', '50 MP', '205 g', '₾1,750'],
    ['Model C', '6.3"', '4,400 mAh', '64 MP', '188 g', '₾1,300'],
  ];

  function initTscroll(root) {
    addSpeed(root);
    const screen = $(root, '.wv-ts-screen');
    const page = $(root, '.wv-ts-page');
    const wrapOpt = $(root, '[data-opt="wrap"]');
    const stickyOpt = $(root, '[data-opt="sticky"]');
    const btn = $(root, '[data-act="swipe"]');
    const finger = $(root, '.wv-ts-finger');
    const status = $(root, '.wv-ts-status');
    const cap = $(root, '.wv-caption');
    let token = 0;

    const tableHtml =
      '<table class="wv-t wv-ts-table"><thead><tr>' +
      ['Phone', 'Screen', 'Battery', 'Camera', 'Weight', 'Price'].map((h) => `<th scope="col">${h}</th>`).join('') +
      '</tr></thead><tbody>' +
      PHONES.map((p) => `<tr><th scope="row">${p[0]}</th>${p.slice(1).map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('') +
      '</tbody></table>';

    page.innerHTML =
      '<div class="wv-ts-bar"><b><fa-icon name="phone"></fa-icon> PhoneShop</b><span>☰</span></div>' +
      '<div class="wv-ts-body"><h4>Compare phones</h4><div class="wv-ts-ph"><i></i><i class="s"></i></div>' +
      '<div class="wv-ts-slot"></div><div class="wv-ts-ph"><i></i><i></i><i class="s"></i></div></div>';
    const slot = $(page, '.wv-ts-slot');

    const scroller = () => (wrapOpt.checked ? $(page, '.wv-ts-wrap') : screen);

    function render() {
      token++;
      const wrap = wrapOpt.checked;
      slot.innerHTML = wrap
        ? `<div class="wv-ts-wrap" tabindex="0" role="region" aria-label="Phone comparison (scrollable)">${tableHtml}</div>`
        : tableHtml;
      $(slot, 'table').classList.toggle('is-sticky', stickyOpt.checked);
      page.classList.toggle('is-fit', wrap); // with a wrapper the page keeps the screen's width
      screen.scrollLeft = 0;

      const pageW = screen.scrollWidth;
      const screenW = screen.clientWidth;
      const pageOk = pageW <= screenW + 1;
      root.classList.toggle('is-page-scroll', !pageOk);
      const lines = [
        `<li class="${pageOk ? 'ok' : 'bad'}">${pageOk ? '✓' : '✗'} Page: ${pageW}px wide on a ${screenW}px screen</li>`,
      ];
      if (wrap) {
        const w = $(page, '.wv-ts-wrap');
        lines.push(`<li class="ok">✓ Table: ${w.scrollWidth}px, scrolls inside its ${w.clientWidth}px box</li>`);
      }
      lines.push(
        `<li class="${stickyOpt.checked ? 'ok' : 'meh'}">${stickyOpt.checked ? '✓ The phone names stay visible' : '• The phone names scroll away'}</li>`
      );
      status.innerHTML = lines.join('');

      cap.innerHTML = wrap
        ? `Only the table scrolls; the page stays put. Press <strong><fa-icon name="hand"></fa-icon> Swipe</strong> or scroll the table yourself.${
            stickyOpt.checked ? ' With <code>position: sticky</code> the first column stays, so you always know which phone a value belongs to.' : ''
          }`
        : '✗ Without a wrapper the table makes the <strong>whole page</strong> wider than the screen: the menu bar and the text slide sideways too, and the page looks broken.';
    }

    function scrollTo(el, to, ms, my) {
      return new Promise((resolve) => {
        const from = el.scrollLeft;
        const dur = reduced() ? 1 : ms / speedOf(root);
        const t0 = performance.now();
        const tick = (now) => {
          if (my !== token) return resolve(false);
          const k = Math.min(1, (now - t0) / dur);
          const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
          el.scrollLeft = from + (to - from) * e;
          if (k < 1) requestAnimationFrame(tick);
          else resolve(true);
        };
        requestAnimationFrame(tick);
      });
    }

    btn.addEventListener('click', async () => {
      const my = ++token;
      const el = scroller();
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;
      btn.disabled = true;
      finger.hidden = false;
      const anim = finger.animate(
        [
          { transform: 'translateX(60px)', opacity: 0 },
          { transform: 'translateX(60px)', opacity: 1, offset: 0.1 },
          { transform: 'translateX(-60px)', opacity: 1, offset: 0.9 },
          { transform: 'translateX(-60px)', opacity: 0 },
        ],
        { duration: 1500 / speedOf(root), easing: 'ease-in-out' }
      );
      const done = await scrollTo(el, max, 1500, my);
      anim.cancel();
      finger.hidden = true;
      if (done) {
        await wait(root, 900);
        if (my === token) await scrollTo(el, 0, 1100, my);
      }
      btn.disabled = false;
    });

    wrapOpt.addEventListener('change', render);
    stickyOpt.addEventListener('change', render);
    render();
  }

  window.Visuals.register({
    tmap: initTmap,
    tsr: initTsr,
    tmerge: initTmerge,
    tcollapse: initTcollapse,
    tnum: initTnum,
    tscroll: initTscroll,
  });
})();
