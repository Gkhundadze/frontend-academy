/**
 * Part 0: Computer & IT Foundations — Interactive Animations & Simulators
 *
 * Registers 15 interactive widgets across the 5 Part 0 lessons:
 *   Lesson 0.1 (Hardware & Boot):   motherboard, bootSeq, cpuCycle, memRace
 *   Lesson 0.2 (Binary & Data):     logicGates, byteBoard, utf8Lab, pixelGrid
 *   Lesson 0.3 (OS & Files):        osManager, cliMirror
 *   Lesson 0.4 (How Code Runs):     codePipeline, execModes, stackHeap
 *   Lesson 0.5 (IT Ecosystem):      stackJourney, rolesExplorer
 */
(() => {
  'use strict';

  const {
    STOP, reduced, wait, speedOf, addSpeed, $, $$, esc, pop,
    stageTools, stepper,
  } = window.Visuals;

  async function guarded(fn) {
    try {
      await fn();
    } catch (e) {
      if (e !== STOP) throw e;
    }
  }

  /* ======================================================================== */
  /* 1. Interactive Motherboard X-Ray (computer-hardware-boot.html)           */
  /* ======================================================================== */

  const MB_PARTS = {
    cpu: {
      title: 'CPU (Central Processing Unit) — The Brain',
      analogy: 'Like a master chef executing recipe steps billions of times per second.',
      role: 'Fetches instructions from RAM, decodes them, and computes math/logic inside its ALU cores (e.g. 3.8 GHz = 3.8 billion clock ticks/sec).',
      frontend: 'Runs your JavaScript, calculates CSS Flexbox/Grid layouts, and parses HTML into the DOM.',
    },
    ram: {
      title: 'RAM (Random Access Memory) — The Fast Workbench',
      analogy: 'The kitchen counter right in front of the chef: ultra-fast to reach, wiped clean when power turns off (volatile).',
      role: 'Holds the running Operating System, open apps, browser tabs, and every JavaScript variable/DOM node currently alive.',
      frontend: 'A single complex web tab can use 100–400 MB of RAM; memory leaks in JS fill this up!',
    },
    ssd: {
      title: 'NVMe SSD — The Permanent Warehouse',
      analogy: 'The pantry shelves: keeps your files even when the laptop is unplugged (non-volatile), but ~600× slower latency than RAM.',
      role: 'Stores Windows/macOS/Linux, Chrome, VS Code, your code files, photos, and browser disk cache.',
      frontend: 'localStorage and cached CSS/JS bundles persist here between browser restarts.',
    },
    bios: {
      title: 'UEFI / BIOS Firmware Chip — The Awakening Spark',
      analogy: 'The starter motor in a car: tiny built-in instructions soldered directly onto the motherboard.',
      role: 'Runs the instant you press Power, tests hardware (POST), and wakes up the OS Bootloader on your SSD.',
      frontend: 'Without UEFI/BIOS handing control to the OS, no browser or program could ever launch.',
    },
    gpu: {
      title: 'GPU (Graphics Processing Unit) — The Parallel Artist',
      analogy: 'An army of thousands of small painters coloring millions of screen pixels simultaneously.',
      role: 'Renders 2D/3D graphics, smooth 60–120fps screen frames, video decoding, and modern AI matrix math.',
      frontend: 'CSS transform and opacity animations run smoothly on the GPU compositor!',
    },
    nic: {
      title: 'Network Card (Wi-Fi / Ethernet) — The World Gateway',
      analogy: 'The courier dock turning internal bytes into radio waves or fiber-optic light pulses.',
      role: 'Sends HTTP requests and receives HTML, CSS, JS, and JSON packets from remote servers.',
      frontend: 'Every fetch() call and image download travels through this chip.',
    },
  };

  function initMotherboard(root) {
    const stage = $(root, '.wv-mb-stage');
    const tools = stageTools(stage);
    const nodes = $$(root, '[data-actor]');
    const detail = $(root, '.wv-fd-detail');
    const btnRun = $(root, '[data-act="play"]');
    const btnReset = $(root, '[data-act="reset"]');
    const caption = $(root, '.wv-caption');
    let token = 0;

    function showPart(key) {
      const info = MB_PARTS[key] || MB_PARTS.cpu;
      nodes.forEach((n) => n.classList.toggle('is-selected', n.dataset.actor === key));
      detail.innerHTML =
        `<div><strong>${esc(info.title)}</strong></div>` +
        `<div class="muted"><strong>Analogy:</strong> ${esc(info.analogy)}</div>` +
        `<div style="margin-top:6px">${esc(info.role)}</div>` +
        `<div class="muted"><strong>Why frontend devs care:</strong> ${esc(info.frontend)}</div>`;
      pop(detail);
    }

    nodes.forEach((n) => {
      n.addEventListener('click', () => showPart(n.dataset.actor));
    });

    btnRun.addEventListener('click', () => {
      tools.cancel();
      const my = ++token;
      btnRun.disabled = true;
      guarded(async () => {
        showPart('ssd');
        caption.innerHTML = '<strong>Step 1/4:</strong> You double-click Chrome — the OS copies browser code from <strong>NVMe SSD → RAM</strong>.';
        await tools.packet('ssd', 'ram', 'chrome.bin (140 MB)', 'info');
        if (my !== token) return;

        showPart('cpu');
        caption.innerHTML = '<strong>Step 2/4:</strong> <strong>CPU</strong> fetches instructions from <strong>RAM</strong> and asks the <strong>Network Card</strong> to load a website.';
        await tools.packet('ram', 'cpu', 'execute()', '');
        await tools.packet('cpu', 'nic', 'GET index.html', 'warn');
        await tools.packet('nic', 'ram', 'HTML + CSS + JS', 'ok');
        if (my !== token) return;

        showPart('gpu');
        caption.innerHTML = '<strong>Step 3/4:</strong> <strong>CPU</strong> parses HTML/JS in RAM and hands painted layers to the <strong>GPU</strong> at 60 frames/sec!';
        await tools.packet('cpu', 'gpu', '60fps frame', 'ok');
        if (my !== token) return;

        caption.innerHTML = '<strong>Complete!</strong> SSD stores it, RAM stages it, NIC downloads data, CPU computes logic, and GPU paints pixels.';
        btnRun.disabled = false;
      });
    });

    btnReset.addEventListener('click', () => {
      token++;
      tools.cancel();
      btnRun.disabled = false;
      showPart('cpu');
      caption.innerHTML = 'Click any hardware chip to inspect it, or press <strong>Simulate Opening Browser</strong>.';
    });

    showPart('cpu');
  }

  /* ======================================================================== */
  /* 2. Power-On -> BIOS/UEFI -> OS Boot Stepper                              */
  /* ======================================================================== */

  function initBootSeq(root) {
    const cards = $$(root, '.wv-boot-card');
    const screen = $(root, '.wv-boot-screen');
    const faultChk = $(root, '[data-boot-fault]');
    let token = 0;

    const fakeTools = {
      cancel() { token++; },
      async wait(ms) {
        const my = token;
        await wait(root, ms);
        if (my !== token) throw STOP;
      },
    };

    const setCard = (idx, err = false) => {
      cards.forEach((c, i) => {
        c.classList.toggle('is-current', i === idx && !err);
        c.classList.toggle('is-done', i < idx);
        c.classList.toggle('is-error', i === idx && err);
      });
    };

    const steps = [
      async () => {
        setCard(0);
        screen.innerHTML = '<span class="hl">[0.00s] PSU POWER_GOOD</span> → Stable 3.3V / 5V / 12V reaches motherboard. CPU reset pin triggered.';
        await fakeTools.wait(350);
      },
      async () => {
        setCard(1);
        screen.innerHTML = '<span class="hl">[0.04s] UEFI / BIOS FIRMWARE</span> → CPU jumps to fixed flash address on motherboard. RAM &amp; SSD are not initialized yet!';
        await fakeTools.wait(350);
      },
      async () => {
        if (faultChk && faultChk.checked) {
          setCard(2, true);
          screen.innerHTML = '<span class="err">[0.15s] POST FAILED (3 BEEPS): No DDR RAM detected in slots!</span>\nSystem halted safely by UEFI before touching disk.';
          throw STOP;
        }
        setCard(2);
        screen.innerHTML = '<span class="ok">[0.18s] POST PASSED ✓</span> → CPU: 8 cores OK · RAM: 16,384 MB OK · NVMe SSD: 512 GB OK · Keyboard OK.';
        await fakeTools.wait(350);
      },
      async () => {
        setCard(3);
        screen.innerHTML = '<span class="hl">[0.40s] BOOTLOADER (EFI)</span> → UEFI reads first boot partition on SSD and runs OS Bootloader.';
        await fakeTools.wait(350);
      },
      async () => {
        setCard(4);
        screen.innerHTML = '<span class="ok">[1.10s] OS KERNEL IN RAM ✓</span> → Kernel takes full control of hardware, starts drivers, desktop &amp; browser!';
        cards.forEach((c) => { c.classList.remove('is-current'); c.classList.add('is-done'); });
      },
    ];

    stepper(root, steps, fakeTools, () => {
      cards.forEach((c) => c.classList.remove('is-current', 'is-done', 'is-error'));
      screen.innerHTML = 'System powered off. Press <strong>Play</strong> or <strong>Next step</strong> to press the physical Power button.';
    });

    if (faultChk) {
      faultChk.addEventListener('change', () => {
        const rst = $(root, '[data-act="reset"]');
        if (rst) rst.click();
      });
    }
  }

  /* ======================================================================== */
  /* 3. Miniature CPU Fetch-Decode-Execute Cycle                              */
  /* ======================================================================== */

  function initCpuCycle(root) {
    addSpeed(root);
    const regEls = {
      pc: $(root, '[data-reg="pc"]'),
      ir: $(root, '[data-reg="ir"]'),
      r1: $(root, '[data-reg="r1"]'),
      r2: $(root, '[data-reg="r2"]'),
      alu: $(root, '[data-reg="alu"]'),
    };
    const ramRows = $$(root, '[data-ram]');
    const inA = $(root, '[data-in-a]');
    const inB = $(root, '[data-in-b]');
    const outCell = $(root, '[data-ram-out]');
    const btnStep = $(root, '[data-act="next"]');
    const btnPlay = $(root, '[data-act="play"]');
    const btnReset = $(root, '[data-act="reset"]');
    const caption = $(root, '.wv-caption');

    let pc = 0;
    let r1 = 0;
    let r2 = 0;
    let playing = false;
    let token = 0;

    const valA = () => Number(inA.value) || 0;
    const valB = () => Number(inB.value) || 0;

    function lit(regs, ramIdx) {
      Object.entries(regEls).forEach(([k, el]) => el.closest('.wv-cpu-reg').classList.toggle('is-lit', regs.includes(k)));
      ramRows.forEach((row) => row.classList.toggle('is-lit', Number(row.dataset.ram) === ramIdx));
    }

    function reset() {
      token++;
      playing = false;
      pc = 0; r1 = 0; r2 = 0;
      regEls.pc.textContent = '00';
      regEls.ir.textContent = '—';
      regEls.r1.textContent = '0';
      regEls.r2.textContent = '0';
      regEls.alu.textContent = 'Idle';
      outCell.textContent = '0';
      lit([], -1);
      btnPlay.innerHTML = '<fa-icon name="play"></fa-icon> Run CPU';
      btnStep.disabled = false;
      caption.innerHTML = 'Edit the two numbers in RAM slots <code>[04]</code> and <code>[05]</code>, then step or run the CPU clock!';
    }

    function stepOnce() {
      if (pc === 0) {
        r1 = valA();
        regEls.pc.textContent = '01';
        regEls.ir.textContent = 'LOAD R1, [04]';
        regEls.r1.textContent = String(r1);
        lit(['pc', 'ir', 'r1'], 4);
        caption.innerHTML = `<strong>Cycle 1 (Fetch → Decode → Execute):</strong> Fetched instruction <code>[00]</code> and copied <strong>${r1}</strong> from RAM <code>[04]</code> into CPU register <code>R1</code>.`;
        pc = 1;
      } else if (pc === 1) {
        r2 = valB();
        regEls.pc.textContent = '02';
        regEls.ir.textContent = 'LOAD R2, [05]';
        regEls.r2.textContent = String(r2);
        lit(['pc', 'ir', 'r2'], 5);
        caption.innerHTML = `<strong>Cycle 2:</strong> Fetched instruction <code>[01]</code> and copied <strong>${r2}</strong> from RAM <code>[05]</code> into CPU register <code>R2</code>.`;
        pc = 2;
      } else if (pc === 2) {
        const sum = r1 + r2;
        regEls.pc.textContent = '03';
        regEls.ir.textContent = 'ADD R1, R2';
        regEls.alu.textContent = `${r1} + ${r2} = ${sum}`;
        r1 = sum;
        regEls.r1.textContent = String(r1);
        lit(['ir', 'alu', 'r1'], 2);
        caption.innerHTML = `<strong>Cycle 3:</strong> The <strong>ALU</strong> added registers <code>R1 + R2</code> directly in silicon → <strong>${sum}</strong> stored in <code>R1</code>.`;
        pc = 3;
      } else if (pc === 3) {
        regEls.pc.textContent = '04 (HALT)';
        regEls.ir.textContent = 'STORE R1, [06]';
        outCell.textContent = String(r1);
        lit(['ir'], 6);
        caption.innerHTML = `<strong>Cycle 4:</strong> Wrote result <strong>${r1}</strong> from register <code>R1</code> back to RAM address <code>[06]</code>. Modern CPUs do billions of cycles like this every second!`;
        pc = 4;
        btnStep.disabled = true;
      }
    }

    btnStep.addEventListener('click', () => { if (pc < 4) stepOnce(); });
    btnReset.addEventListener('click', reset);
    inA.addEventListener('input', reset);
    inB.addEventListener('input', reset);

    btnPlay.addEventListener('click', async () => {
      if (playing) return;
      if (pc >= 4) reset();
      playing = true;
      const my = ++token;
      btnPlay.innerHTML = '<fa-icon name="pause"></fa-icon> Running…';
      btnStep.disabled = true;
      while (pc < 4 && my === token) {
        stepOnce();
        if (pc < 4) await wait(root, 950);
      }
      if (my === token) {
        playing = false;
        btnPlay.innerHTML = '<fa-icon name="reset"></fa-icon> Replay';
      }
    });

    reset();
  }

  /* ======================================================================== */
  /* 4. Memory Hierarchy Speed Race                                           */
  /* ======================================================================== */

  function initMemRace(root) {
    addSpeed(root);
    const bars = $$(root, '[data-race-bar]');
    const statuses = $$(root, '[data-race-status]');
    const btnRun = $(root, '[data-act="play"]');
    const btnReset = $(root, '[data-act="reset"]');
    const durations = [180, 700, 2200, 4200]; // visual log-scaled ms
    let anims = [];

    function reset() {
      anims.forEach((a) => a.cancel());
      anims = [];
      bars.forEach((b) => { b.style.width = '0%'; });
      statuses.forEach((s) => { s.textContent = 'Ready'; });
      btnRun.disabled = false;
    }

    btnRun.addEventListener('click', () => {
      reset();
      btnRun.disabled = true;
      const rate = speedOf(root);
      let finished = 0;
      bars.forEach((bar, i) => {
        statuses[i].textContent = 'Fetching…';
        const dur = reduced() ? 60 : durations[i] / rate;
        const anim = bar.animate([{ width: '0%' }, { width: '100%' }], {
          duration: dur,
          easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
          fill: 'forwards',
        });
        anims.push(anim);
        anim.onfinish = () => {
          statuses[i].textContent = 'Arrived ✓';
          finished++;
          if (finished === bars.length) btnRun.disabled = false;
        };
      });
    });

    btnReset.addEventListener('click', reset);
    reset();
  }

  /* ======================================================================== */
  /* 5. Transistors & Logic Gate Lab (binary-data-representation.html)        */
  /* ======================================================================== */

  const GATES = {
    AND: { fn: (a, b) => a & b, binary: true, js: 'isLoggedIn && hasTicket' },
    OR:  { fn: (a, b) => a | b, binary: true, js: 'isAdmin || isModerator' },
    XOR: { fn: (a, b) => a ^ b, binary: true, js: 'bitA !== bitB (used in binary addition!)' },
    NOT: { fn: (a) => (a ? 0 : 1), binary: false, js: '!isMenuOpen' },
  };

  function initLogicGates(root) {
    const gateBtns = $$(root, '[data-gate]');
    const swA = $(root, '[data-sw="a"]');
    const swB = $(root, '[data-sw="b"]');
    const gateBox = $(root, '[data-gate-label]');
    const led = $(root, '[data-led]');
    const tbody = $(root, '[data-truth-body]');
    const caption = $(root, '.wv-caption');

    let gate = 'AND';
    let a = 1;
    let b = 0;

    function render() {
      const cfg = GATES[gate];
      const out = cfg.fn(a, b);

      gateBtns.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.gate === gate)));
      swA.classList.toggle('is-on', a === 1);
      swA.textContent = `Input A: ${a} (${a ? '3.3V ON' : '0V OFF'})`;

      swB.hidden = !cfg.binary;
      swB.classList.toggle('is-on', b === 1);
      swB.textContent = `Input B: ${b} (${b ? '3.3V ON' : '0V OFF'})`;

      gateBox.textContent = `${gate} Gate`;
      led.classList.toggle('is-on', out === 1);
      led.textContent = `Output: ${out} (${out ? 'LED ON' : 'OFF'})`;

      const rows = cfg.binary
        ? [[0, 0], [0, 1], [1, 0], [1, 1]]
        : [[0], [1]];

      tbody.innerHTML = rows.map((r) => {
        const res = cfg.fn(r[0], r[1] ?? 0);
        const active = cfg.binary ? (r[0] === a && r[1] === b) : (r[0] === a);
        return `<tr class="${active ? 'is-active' : ''}">` +
          `<td>${r[0]}</td>` +
          (cfg.binary ? `<td>${r[1]}</td>` : '<td>—</td>') +
          `<td>${res}</td></tr>`;
      }).join('');

      caption.innerHTML = `<strong>${gate}</strong> in real JavaScript: <code>${esc(cfg.js)}</code> → currently evaluates to <strong>${out === 1} (${out})</strong>.`;
    }

    gateBtns.forEach((btn) => btn.addEventListener('click', () => { gate = btn.dataset.gate; render(); }));
    swA.addEventListener('click', () => { a = a ? 0 : 1; render(); });
    swB.addEventListener('click', () => { b = b ? 0 : 1; render(); });
    render();
  }

  /* ======================================================================== */
  /* 6. 8-Bit Byte Switchboard (0-255)                                        */
  /* ======================================================================== */

  function initByteBoard(root) {
    const bitBtns = $$(root, '[data-bit]');
    const presets = $$(root, '[data-preset]');
    const decEl = $(root, '[data-out="dec"]');
    const hexEl = $(root, '[data-out="hex"]');
    const asciiEl = $(root, '[data-out="ascii"]');
    const sumEl = $(root, '[data-out="sum"]');
    let value = 65; // 'A'

    function render() {
      const activeWeights = [];
      bitBtns.forEach((btn) => {
        const weight = Number(btn.dataset.bit);
        const on = (value & weight) !== 0;
        btn.classList.toggle('is-on', on);
        btn.setAttribute('aria-pressed', String(on));
        btn.querySelector('.val').textContent = on ? '1' : '0';
        if (on) activeWeights.push(weight);
      });

      decEl.textContent = String(value);
      hexEl.textContent = '0x' + value.toString(16).toUpperCase().padStart(2, '0');
      asciiEl.textContent = (value >= 32 && value <= 126) ? `'${String.fromCharCode(value)}'` : '(non-printable)';
      sumEl.textContent = activeWeights.length ? activeWeights.join(' + ') + ` = ${value}` : '0';
    }

    bitBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        value ^= Number(btn.dataset.bit);
        render();
      });
    });

    presets.forEach((p) => {
      p.addEventListener('click', () => {
        value = Number(p.dataset.preset);
        render();
      });
    });

    render();
  }

  /* ======================================================================== */
  /* 7. Live UTF-8 Text Inspector (English + Georgian + Emoji + Mojibake)     */
  /* ======================================================================== */

  function initUtf8Lab(root) {
    const input = $(root, '.wv-utf-input');
    const presets = $$(root, '[data-utf-preset]');
    const brokenChk = $(root, '[data-utf-broken]');
    const cardsEl = $(root, '.wv-utf-cards');
    const summaryEl = $(root, '[data-utf-summary]');
    const encoder = new TextEncoder();

    function render() {
      const str = (input.value || '').slice(0, 14);
      const chars = Array.from(str);
      const allBytes = encoder.encode(str);
      const broken = brokenChk && brokenChk.checked;

      if (broken) {
        // Simulate interpreting UTF-8 bytes as Latin-1 (ISO-8859-1) — classic missing charset="UTF-8" bug!
        const mojibake = Array.from(allBytes).map((b) => String.fromCharCode(b)).join('');
        summaryEl.innerHTML =
          `<span class="wv-fd-pill err">Wrong Encoding (Latin-1): "${esc(mojibake)}"</span> ` +
          `<span class="wv-fd-pill brand">Total in RAM: ${allBytes.length} bytes</span>`;
      } else {
        summaryEl.innerHTML =
          `<span class="wv-fd-pill ok">UTF-8 Decoded Cleanly: ${chars.length} characters</span> ` +
          `<span class="wv-fd-pill brand">Total in RAM: ${allBytes.length} bytes (${allBytes.length * 8} bits)</span>`;
      }

      cardsEl.innerHTML = chars.map((ch) => {
        const bytes = Array.from(encoder.encode(ch));
        const cp = 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
        const hex = bytes.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
        const disp = broken ? bytes.map((b) => String.fromCharCode(b)).join('') : (ch === ' ' ? '␣' : ch);
        return (
          `<div class="wv-utf-card b${Math.min(bytes.length, 4)}">` +
            `<div class="wv-utf-ch">${esc(disp)}</div>` +
            `<div class="wv-utf-cp">${cp} · ${bytes.length}B</div>` +
            `<div class="wv-utf-hex">${hex}</div>` +
          `</div>`
        );
      }).join('');
    }

    input.addEventListener('input', render);
    if (brokenChk) brokenChk.addEventListener('change', render);
    presets.forEach((btn) => {
      btn.addEventListener('click', () => {
        input.value = btn.dataset.utfPreset;
        render();
      });
    });

    render();
  }

  /* ======================================================================== */
  /* 8. Pixel RGB Color Bytes Magnifier                                       */
  /* ======================================================================== */

  const PIXEL_ART = [
    '#e2e8f0', '#f43f5e', '#f43f5e', '#e2e8f0', '#f43f5e', '#f43f5e',
    '#f43f5e', '#fb7185', '#f43f5e', '#f43f5e', '#fb7185', '#f43f5e',
    '#f43f5e', '#f43f5e', '#f43f5e', '#f43f5e', '#f43f5e', '#f43f5e',
    '#e2e8f0', '#f43f5e', '#f43f5e', '#f43f5e', '#f43f5e', '#e2e8f0',
    '#e2e8f0', '#e2e8f0', '#f43f5e', '#f43f5e', '#e2e8f0', '#e2e8f0',
    '#e2e8f0', '#e2e8f0', '#e2e8f0', '#4f46e5', '#e2e8f0', '#e2e8f0',
  ];
  const PAINT_PALETTE = ['#f43f5e', '#4f46e5', '#10b981', '#f59e0b', '#0ea5e9', '#e2e8f0', '#0f172a'];

  function initPixelGrid(root) {
    const canvas = $(root, '.wv-px-canvas');
    const detail = $(root, '.wv-fd-detail');
    const colors = PIXEL_ART.slice();
    let selected = 7;

    function hexToRgb(hex) {
      const n = parseInt(hex.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    function inspect(idx) {
      selected = idx;
      const cells = $$(canvas, '.wv-px-cell');
      cells.forEach((c, i) => c.classList.toggle('is-selected', i === idx));
      const hex = colors[idx].toUpperCase();
      const [r, g, b] = hexToRgb(hex);
      const bin = (n) => n.toString(2).padStart(8, '0');
      detail.innerHTML =
        `<div><strong>Pixel #${idx + 1} (${Math.floor(idx / 6) + 1}, ${(idx % 6) + 1}) — 3 Bytes (24 Bits) in RAM:</strong> <code>${hex}</code></div>` +
        `<div style="margin-top:6px;font-family:ui-monospace,Consolas,monospace;font-size:0.82rem">` +
          `<div>Red   = <strong>${String(r).padStart(3, ' ')}</strong> → <code>${bin(r)}</code></div>` +
          `<div>Green = <strong>${String(g).padStart(3, ' ')}</strong> → <code>${bin(g)}</code></div>` +
          `<div>Blue  = <strong>${String(b).padStart(3, ' ')}</strong> → <code>${bin(b)}</code></div>` +
        `</div>` +
        `<div class="muted">Click the selected pixel again to cycle its RGB color in memory!</div>`;
    }

    canvas.innerHTML = colors.map((c, i) =>
      `<button type="button" class="wv-px-cell" style="background:${c}" aria-label="Pixel ${i + 1}"></button>`
    ).join('');

    $$(canvas, '.wv-px-cell').forEach((cell, i) => {
      cell.addEventListener('mouseenter', () => inspect(i));
      cell.addEventListener('click', () => {
        if (selected === i) {
          const next = PAINT_PALETTE[(PAINT_PALETTE.indexOf(colors[i].toLowerCase()) + 1) % PAINT_PALETTE.length];
          colors[i] = next;
          cell.style.background = next;
        }
        inspect(i);
      });
    });

    inspect(7);
  }

  /* ======================================================================== */
  /* 9. Mini OS Kernel: Process Manager & CPU Scheduler                       */
  /* ======================================================================== */

  const APP_TEMPLATES = {
    browser: { name: 'Browser Tab (Academy)', ram: 1.4, cpu: 14, buggy: false },
    vscode:  { name: 'VS Code Editor',        ram: 1.1, cpu: 10, buggy: false },
    music:   { name: 'Music Streamer',        ram: 0.5, cpu: 6,  buggy: false },
    loop:    { name: 'Buggy Tab (while(true))', ram: 2.2, cpu: 95, buggy: true },
  };

  function initOsManager(root) {
    const launchBtns = $$(root, '[data-launch]');
    const ramFill = $(root, '[data-os-ram-bar]');
    const ramText = $(root, '[data-os-ram-text]');
    const procList = $(root, '.wv-os-procs');
    const core1 = $(root, '[data-core="1"]');
    const core2 = $(root, '[data-core="2"]');
    const caption = $(root, '.wv-caption');

    const TOTAL_RAM = 8.0;
    let nextPid = 1020;
    let procs = [
      { pid: 1,    name: 'OS Kernel & Drivers', ram: 1.2, cpu: 4,  system: true, buggy: false },
      { pid: 1012, name: 'Browser Tab (Academy)', ram: 1.4, cpu: 14, system: false, buggy: false },
    ];

    function render() {
      const usedRam = Math.min(TOTAL_RAM, +procs.reduce((s, p) => s + p.ram, 0).toFixed(1));
      const pct = Math.round((usedRam / TOTAL_RAM) * 100);
      ramFill.style.width = `${pct}%`;
      ramFill.style.background = pct > 85 ? '#f43f5e' : pct > 65 ? '#f59e0b' : 'var(--primary)';
      ramText.textContent = `${usedRam} / ${TOTAL_RAM} GB (${pct}%)`;

      const hasBug = procs.some((p) => p.buggy);
      const userProcs = procs.filter((p) => !p.system);
      core1.innerHTML = hasBug
        ? '<strong>Core 1:</strong> <span style="color:#e11d48;font-weight:700">100% — Pinned by Buggy Tab!</span>'
        : `<strong>Core 1:</strong> Time-slicing ${esc((userProcs[0] || procs[0]).name)}`;
      core2.innerHTML = `<strong>Core 2:</strong> Smoothly running OS + ${esc((userProcs.find((p) => !p.buggy) || procs[0]).name)}`;

      procList.innerHTML = procs.map((p) =>
        `<div class="wv-os-proc ${p.buggy ? 'is-hot' : ''}">` +
          `<div><strong>${esc(p.name)}</strong> <span style="color:var(--text-muted)">PID ${p.pid} · ${p.ram} GB</span></div>` +
          (p.system
            ? `<span class="wv-fd-pill brand">Protected</span>`
            : `<button type="button" class="wv-btn" data-kill="${p.pid}">End Task</button>`) +
        `</div>`
      ).join('');

      $$(procList, '[data-kill]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const pid = Number(btn.dataset.kill);
          procs = procs.filter((p) => p.pid !== pid);
          caption.innerHTML = `<strong>OS Kernel terminated PID ${pid}</strong> and immediately reclaimed its isolated Virtual Memory!`;
          render();
        });
      });

      if (hasBug) {
        caption.innerHTML = '<strong>Notice Process Isolation:</strong> The infinite loop froze <em>its own tab</em> on Core 1, while Core 2 keeps the OS and other apps responsive! Click <strong>End Task</strong> on the buggy tab.';
      }
    }

    launchBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tpl = APP_TEMPLATES[btn.dataset.launch];
        if (!tpl) return;
        const used = procs.reduce((s, p) => s + p.ram, 0);
        if (used + tpl.ram > TOTAL_RAM + 0.1) {
          caption.innerHTML = '<strong>RAM is full!</strong> The OS must swap inactive pages to SSD (slow) or ask you to close an app first.';
          return;
        }
        procs.push({ pid: ++nextPid, ...tpl, system: false });
        caption.innerHTML = `Launched <strong>${esc(tpl.name)}</strong> in its own isolated memory space.`;
        render();
      });
    });

    render();
  }

  /* ======================================================================== */
  /* 10. Visual Explorer <-> Command Line (CLI) Sync Mirror                   */
  /* ======================================================================== */

  function initCliMirror(root) {
    const pathEl = $(root, '.wv-gui-path');
    const itemsEl = $(root, '.wv-gui-items');
    const logEl = $(root, '.wv-term-log');
    const dotChk = $(root, '[data-cli-dots]');
    const cmdBtns = $$(root, '[data-cmd]');

    const tree = {
      '/home/student': [
        { name: '.gitconfig', type: 'file', dot: true, content: '[user]\n  name = Nino' },
        { name: 'notes.txt', type: 'file', dot: false, content: ' computers love bytes!' },
        { name: 'projects', type: 'dir', dot: false },
      ],
      '/home/student/projects': [
        { name: '.git', type: 'dir', dot: true },
        { name: '.env', type: 'file', dot: true, content: 'API_URL=https://api.academy.ge' },
        { name: 'index.html', type: 'file', dot: false, content: '<h1>Hello World</h1>' },
        { name: 'style.css', type: 'file', dot: false, content: 'body { margin: 0; }' },
      ],
    };

    let cwd = '/home/student';

    function logCmd(cmd, out) {
      const line = document.createElement('div');
      line.innerHTML = `<span class="prompt">student@pc:${esc(cwd)}$</span> ${esc(cmd)}` +
        (out ? `\n<span class="out">${esc(out)}</span>` : '');
      logEl.appendChild(line);
      logEl.scrollTop = logEl.scrollHeight;
    }

    function renderGui() {
      pathEl.textContent = cwd;
      const showDots = dotChk && dotChk.checked;
      const list = (tree[cwd] || []).filter((item) => showDots || !item.dot);

      let html = '';
      if (cwd !== '/home/student') {
        html += `<button type="button" class="wv-gui-item" data-up="1"><fa-icon name="folder"></fa-icon> .. (Up)</button>`;
      }
      html += list.map((it) =>
        `<button type="button" class="wv-gui-item ${it.dot ? 'is-dot' : ''}" data-item="${esc(it.name)}" data-type="${it.type}">` +
          `<fa-icon name="${it.type === 'dir' ? 'folder' : 'file'}"></fa-icon> ${esc(it.name)}` +
        `</button>`
      ).join('');
      itemsEl.innerHTML = html;

      const upBtn = $(itemsEl, '[data-up]');
      if (upBtn) {
        upBtn.addEventListener('click', () => {
          cwd = '/home/student';
          logCmd('cd ..', '');
          renderGui();
        });
      }

      $$(itemsEl, '[data-item]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const name = btn.dataset.item;
          const nextPath = `${cwd}/${name}`;
          if (btn.dataset.type === 'dir' && tree[nextPath]) {
            cwd = nextPath;
            logCmd(`cd ${name}`, '');
            renderGui();
          } else if (btn.dataset.type === 'file') {
            const found = (tree[cwd] || []).find((x) => x.name === name);
            logCmd(`cat ${name}`, found ? found.content : '');
          }
        });
      });
    }

    cmdBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = btn.dataset.cmd;
        if (c === 'pwd') {
          logCmd('pwd', cwd);
        } else if (c === 'ls') {
          const showDots = dotChk && dotChk.checked;
          const flag = showDots ? 'ls -la' : 'ls';
          const names = (tree[cwd] || []).filter((x) => showDots || !x.dot).map((x) => x.name).join('   ');
          logCmd(flag, names || '(empty)');
        } else if (c === 'mkdir') {
          const list = tree[cwd] || [];
          if (!list.some((x) => x.name === 'demo-app')) {
            list.push({ name: 'demo-app', type: 'dir', dot: false });
            tree[`${cwd}/demo-app`] = [{ name: 'README.md', type: 'file', dot: false, content: '# My First App' }];
            logCmd('mkdir demo-app', '');
            renderGui();
          } else {
            logCmd('mkdir demo-app', 'mkdir: demo-app already exists');
          }
        }
      });
    });

    if (dotChk) {
      dotChk.addEventListener('change', () => {
        renderGui();
        const names = (tree[cwd] || []).filter((x) => dotChk.checked || !x.dot).map((x) => x.name).join('   ');
        logCmd(dotChk.checked ? 'ls -a  # reveals hidden dotfiles' : 'ls', names);
      });
    }

    logEl.innerHTML = '';
    logCmd('pwd', cwd);
    renderGui();
  }

  /* ======================================================================== */
  /* 11. Code-to-CPU Pipeline (how-code-runs.html)                            */
  /* ======================================================================== */

  const PIPELINE_STEPS = [
    {
      title: '1. Source Code (UTF-8 Text)',
      body: 'const total = 100 * 1.18;\n\n// To the computer right now, this is just 25 UTF-8 text characters sitting in RAM — it cannot execute text directly!',
    },
    {
      title: '2. Lexer / Tokenizer',
      body: '[Keyword: "const"] → [Identifier: "total"] → [Operator: "="] → [Number: 100] → [Operator: "*"] → [Number: 1.18]\n\n// The engine slices raw text into meaningful grammar words (tokens) and catches typos.',
    },
    {
      title: '3. Parser → AST (Abstract Syntax Tree)',
      body: 'VariableDeclaration (const)\n └── Identifier: total\n └── BinaryExpression (*)\n      ├── NumericLiteral: 100\n      └── NumericLiteral: 1.18\n\n// Tokens become a structured tree showing exact mathematical precedence.',
    },
    {
      title: '4. Bytecode & Hot JIT Machine Code',
      body: 'V8 Ignition Bytecode:   LdaSmi [100]  →  Mul [1.18]  →  Star r0\nV8 TurboFan JIT (x86):  MOVSD xmm0, [100.0] ; MULSD xmm0, [1.18]\n\n// Runs immediately as compact bytecode; if run in a hot loop, V8 compiles it directly to native CPU instructions!',
    },
    {
      title: '5. CPU Silicon Execution → RAM',
      body: 'CPU FPU Register xmm0 computes: 118.0\nStored in RAM slot for `total` → 118\n\n// Electric signals flip transistors inside the CPU ALU/FPU and write 118 into memory!',
    },
  ];

  function initCodePipeline(root) {
    const stages = $$(root, '.wv-pipe-stage');
    const view = $(root, '.wv-pipe-view');
    let token = 0;

    const fakeTools = {
      cancel() { token++; },
      async wait(ms) {
        const my = token;
        await wait(root, ms);
        if (my !== token) throw STOP;
      },
    };

    const steps = PIPELINE_STEPS.map((st, idx) => async () => {
      stages.forEach((el, i) => {
        el.classList.toggle('is-current', i === idx);
        el.classList.toggle('is-done', i < idx);
      });
      view.textContent = st.body;
      pop(view);
      await fakeTools.wait(300);
    });

    stepper(root, steps, fakeTools, () => {
      stages.forEach((el) => el.classList.remove('is-current', 'is-done'));
      view.textContent = '// Press Play or Next step to trace how `const total = 100 * 1.18;` travels from your keyboard into CPU transistors.';
    });
  }

  /* ======================================================================== */
  /* 12. Compiler vs Interpreter vs Modern JIT                                */
  /* ======================================================================== */

  const EXEC_MODES = {
    aot: {
      badge: 'Ahead-of-Time Compiler (C, C++, Rust, Go)',
      startup: 'Build step takes seconds/minutes before shipping; app launches instantly.',
      loop: 'Peak native CPU speed from iteration #1.',
      flow: '[Source Code] ──(Compiler builds binary once)──▶ [app.exe Machine Code] ──▶ [CPU]',
    },
    interp: {
      badge: 'Classic Interpreter (Early scripting engines)',
      startup: 'Zero build step — starts running line 1 immediately.',
      loop: 'Slower in heavy loops because it re-translates instructions repeatedly.',
      flow: '[Source Code] ──▶ [Interpreter translates & runs step-by-step] ──▶ [CPU]',
    },
    jit: {
      badge: 'Modern JIT Engine (JavaScript V8 in Chrome / Node.js)',
      startup: 'Best of both worlds: starts immediately via fast bytecode interpreter…',
      loop: '…watches "hot" functions running 1,000+ times and compiles them to native CPU machine code on the fly!',
      flow: '[JS Code] ──▶ [Fast Bytecode] ──(Hot loop profiler)──▶ [Optimized Native Machine Code] ──▶ [CPU]',
    },
  };

  function initExecModes(root) {
    const btns = $$(root, '[data-exec-mode]');
    const detail = $(root, '.wv-fd-detail');
    const pipe = $(root, '.wv-pipe-view');

    function show(mode) {
      const m = EXEC_MODES[mode];
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.execMode === mode)));
      pipe.textContent = m.flow;
      detail.innerHTML =
        `<div><strong>${esc(m.badge)}</strong></div>` +
        `<div style="margin-top:4px"><strong>Startup:</strong> ${esc(m.startup)}</div>` +
        `<div style="margin-top:4px"><strong>Heavy Loops:</strong> ${esc(m.loop)}</div>`;
      pop(detail);
    }

    btns.forEach((b) => b.addEventListener('click', () => show(b.dataset.execMode)));
    show('jit');
  }

  /* ======================================================================== */
  /* 13. Stack & Heap Memory Animator                                         */
  /* ======================================================================== */

  function initStackHeap(root) {
    const lines = $$(root, '[data-sh-line]');
    const stackEl = $(root, '[data-sh-stack]');
    const heapEl = $(root, '[data-sh-heap]');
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

    const states = [
      {
        line: 0,
        stack: ['global: price = 25'],
        heap: [],
        msg: '<strong>Line 1:</strong> Primitive number <code>25</code> has a fixed size, so it sits directly inside the fast <strong>Call Stack</strong>.',
      },
      {
        line: 1,
        stack: ['global: user = → 0x7F01', 'global: price = 25'],
        heap: [{ text: '0x7F01: { name: "Nino", pro: true }', gc: false }],
        msg: '<strong>Line 2:</strong> Objects can grow dynamically, so <code>{ name: "Nino", pro: true }</code> is allocated on the <strong>Heap</strong> at address <code>0x7F01</code>, and the Stack stores a pointer to it.',
      },
      {
        line: 2,
        stack: ['greet(): u = → 0x7F01', 'greet(): msg = "Hi Nino"', 'global: user = → 0x7F01', 'global: price = 25'],
        heap: [
          { text: '0x7F01: { name: "Nino", pro: true }', gc: false },
          { text: '0x7F09: { tempBadge: "VIP" }', gc: false },
        ],
        msg: '<strong>Line 3:</strong> Calling <code>greet(user)</code> pushes a new <strong>Stack Frame</strong> on top! Notice <code>u</code> points to the same Heap object <code>0x7F01</code>, plus creates temporary object <code>0x7F09</code>.',
      },
      {
        line: 3,
        stack: ['global: user = → 0x7F01', 'global: price = 25'],
        heap: [
          { text: '0x7F01: { name: "Nino", pro: true }', gc: false },
          { text: '0x7F09: { tempBadge: "VIP" } (Unreachable → Freed by GC!)', gc: true },
        ],
        msg: '<strong>Line 4:</strong> <code>greet()</code> returns — its entire Stack Frame pops off instantly, and the <strong>Garbage Collector</strong> sweeps <code>0x7F09</code> because nothing points to it anymore!',
      },
    ];

    const steps = states.map((st) => async () => {
      lines.forEach((l, i) => l.classList.toggle('is-current', i === st.line));
      stackEl.innerHTML = st.stack.map((s) => `<div class="wv-sh-slot">${esc(s)}</div>`).join('');
      heapEl.innerHTML = st.heap.length
        ? st.heap.map((h) => `<div class="wv-sh-slot ${h.gc ? 'gc' : ''}">${esc(h.text)}</div>`).join('')
        : '<div style="color:var(--text-muted);font-size:0.78rem">(empty)</div>';
      caption.innerHTML = st.msg;
      await fakeTools.wait(300);
    });

    stepper(root, steps, fakeTools, () => {
      lines.forEach((l) => l.classList.remove('is-current'));
      stackEl.innerHTML = '<div style="color:var(--text-muted);font-size:0.78rem">(waiting to run)</div>';
      heapEl.innerHTML = '<div style="color:var(--text-muted);font-size:0.78rem">(empty)</div>';
      caption.innerHTML = 'Press <strong>Play</strong> or <strong>Next step</strong> to watch how RAM divides work between the <strong>Stack</strong> and the <strong>Heap</strong>.';
    });
  }

  /* ======================================================================== */
  /* 14. One Tap Across the Whole IT Stack (it-ecosystem-roles.html)          */
  /* ======================================================================== */

  function initStackJourney(root) {
    const layers = $$(root, '.wv-it-layer');
    const detail = $(root, '.wv-fd-detail');
    let token = 0;

    const fakeTools = {
      cancel() { token++; },
      async wait(ms) {
        const my = token;
        await wait(root, ms);
        if (my !== token) throw STOP;
      },
    };

    const notes = [
      '<strong>1. UI/UX Design:</strong> Researched user checkout friction and designed an accessible one-tap "Order Khachapuri · ₾18" button with clear loading feedback.',
      '<strong>2. Frontend Engineer:</strong> Handles the click in React/JS, prevents accidental double-charging, shows a spinner, and sends <code>POST /api/orders</code> with JSON.',
      '<strong>3. Security &amp; Cloud/DevOps:</strong> Encrypts traffic via HTTPS/TLS, passes Cloudflare firewall, and routes the request to a healthy Linux Docker container.',
      '<strong>4. Backend Engineer:</strong> Verifies the user session token, checks restaurant availability, calculates delivery fee, and authorizes payment.',
      '<strong>5. Database &amp; Data:</strong> Saves Order <code>#4092</code> reliably onto NVMe storage in PostgreSQL so not a single tetri is lost.',
      '<strong>6. QA &amp; Live Confirmation:</strong> Automated Playwright tests verified this flow before deploy; Backend returns <code>201 Created</code> and Frontend renders <strong>"Order Confirmed — arriving in 25 min!"</strong>',
    ];

    const steps = notes.map((html, idx) => async () => {
      layers.forEach((l, i) => {
        l.classList.toggle('is-current', i === idx);
        l.classList.toggle('is-done', i < idx);
      });
      detail.innerHTML = html;
      pop(detail);
      await fakeTools.wait(350);
    });

    stepper(root, steps, fakeTools, () => {
      layers.forEach((l) => l.classList.remove('is-current', 'is-done'));
      detail.innerHTML = 'Press <strong>Play ("Place Order · ₾18")</strong> to trace how 6 IT specialties collaborate on a single button click.';
    });
  }

  /* ======================================================================== */
  /* 15. Interactive IT Career Map & Role Explorer                            */
  /* ======================================================================== */

  const IT_ROLES = {
    frontend: {
      title: 'Frontend Engineer (Your Track in This Course!)',
      daily: 'Turns designs and product ideas into fast, accessible, interactive web interfaces that real people touch every day.',
      tools: 'HTML, CSS, JavaScript, TypeScript, React, Next.js, Tailwind, Git, Testing Library, Browser DevTools.',
      collab: 'Works daily with UI/UX Designers (visuals & flows), Backend Engineers (API contracts), and QA.',
      fit: 'You enjoy instant visual feedback, combining logical engineering with human-friendly design and polish.',
    },
    backend: {
      title: 'Backend Engineer',
      daily: 'Builds server APIs, business logic, authentication, payment integrations, background jobs, and database queries.',
      tools: 'Node.js, Python, Go, Java/C#, PostgreSQL, Redis, REST/GraphQL, Docker.',
      collab: 'Designs JSON API endpoints and error codes together with Frontend and Mobile engineers.',
      fit: 'You love data modeling, security rules, distributed performance, and behind-the-scenes architecture.',
    },
    fullstack: {
      title: 'Full-Stack Engineer',
      daily: 'Ships end-to-end features across both the UI (React) and the API/database layer.',
      tools: 'TypeScript, React / Next.js, Node.js / Supabase / PostgreSQL, Git, CI/CD.',
      collab: 'Bridges Frontend and Backend teams—most strong Full-Stack developers start by mastering one side deeply first!',
      fit: 'You want to build complete standalone products from database table all the way to button animation.',
    },
    uiux: {
      title: 'UI/UX Designer & Researcher',
      daily: 'Interviews users, maps user journeys, sketches wireframes, builds design systems, and prototypes interfaces.',
      tools: 'Figma, user interviews, usability testing, typography & color contrast systems.',
      collab: 'Partners closely with Frontend Engineers (Part 6 of this course teaches you their language!).',
      fit: 'You care deeply about empathy, visual hierarchy, psychology, and making complex tasks feel effortless.',
    },
    qa: {
      title: 'QA & Test Automation Engineer',
      daily: 'Hunts edge-case bugs before users hit them and writes automated browser/API test suites that run on every Git push.',
      tools: 'Playwright, Cypress, Vitest, Postman, CI pipelines, bug trackers.',
      collab: 'Reviews requirements early and guards release quality alongside Frontend and Backend devs.',
      fit: 'You have eagle-eyed attention to detail and enjoy thinking "how could someone break this?".',
    },
    devops: {
      title: 'DevOps / Cloud / Site Reliability Engineer',
      daily: 'Automates servers, CI/CD deployment pipelines, cloud scaling, backups, uptime monitoring, and Linux containers.',
      tools: 'Linux, Docker, Kubernetes, GitHub Actions, AWS / GCP / Cloudflare, Terraform.',
      collab: 'Builds the deployment pipelines and preview URLs that ship Frontend and Backend code safely.',
      fit: 'You love automation, Linux terminals, networking, and keeping systems fast under heavy traffic.',
    },
    data: {
      title: 'Data & AI Engineer',
      daily: 'Builds analytics pipelines, recommendation systems, search ranking, and LLM/AI product integrations.',
      tools: 'Python, SQL, vector databases, PyTorch / LLM APIs, analytics dashboards.',
      collab: 'Exposes smart AI/search endpoints that Frontend Engineers stream into interactive chat and dashboard UIs.',
      fit: 'You enjoy statistics, patterns in large datasets, and building intelligent features.',
    },
    security: {
      title: 'Cybersecurity / AppSec Engineer',
      daily: 'Protects user accounts and infrastructure from XSS, SQL injection, phishing, leaked secrets, and breaches.',
      tools: 'Penetration testing, OWASP checklists, auth protocols (OAuth/Passkeys), CSP headers.',
      collab: 'Audits both Frontend (XSS, token handling) and Backend/Cloud permissions.',
      fit: 'You think like a defender and puzzle-solver protecting real people and data.',
    },
  };

  function initRolesExplorer(root) {
    const btns = $$(root, '[data-role]');
    const detail = $(root, '.wv-fd-detail');

    function select(key) {
      const r = IT_ROLES[key] || IT_ROLES.frontend;
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === key)));
      detail.innerHTML =
        `<div><strong>${esc(r.title)}</strong></div>` +
        `<div style="margin-top:6px"><strong>Daily work:</strong> ${esc(r.daily)}</div>` +
        `<div style="margin-top:4px"><strong>Core tools:</strong> <code>${esc(r.tools)}</code></div>` +
        `<div style="margin-top:4px"><strong>How they work with Frontend:</strong> ${esc(r.collab)}</div>` +
        `<div class="muted" style="margin-top:6px"><strong>Great fit if:</strong> ${esc(r.fit)}</div>`;
      pop(detail);
    }

    btns.forEach((b) => b.addEventListener('click', () => select(b.dataset.role)));
    select('frontend');
  }

  /* ======================================================================== */
  /* Register all 15 Part 0 widgets                                           */
  /* ======================================================================== */

  Visuals.register({
    motherboard: initMotherboard,
    bootSeq: initBootSeq,
    cpuCycle: initCpuCycle,
    memRace: initMemRace,
    logicGates: initLogicGates,
    byteBoard: initByteBoard,
    utf8Lab: initUtf8Lab,
    pixelGrid: initPixelGrid,
    osManager: initOsManager,
    cliMirror: initCliMirror,
    codePipeline: initCodePipeline,
    execModes: initExecModes,
    stackHeap: initStackHeap,
    stackJourney: initStackJourney,
    rolesExplorer: initRolesExplorer,
  });
})();
