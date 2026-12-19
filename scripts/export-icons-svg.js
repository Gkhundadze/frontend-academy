#!/usr/bin/env node
/**
 * Export standalone SVG files (`docs/assets/icons/<name>.svg`) from the single
 * source of truth `docs/assets/icons.js`, for use in Markdown files (README.md)
 * where `<script>` and `<fa-icon>` custom elements cannot execute.
 *
 * Run after editing icons in `docs/assets/icons.js`:
 *   node scripts/export-icons-svg.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const ICONS_JS = path.join(ROOT, 'docs', 'assets', 'icons.js');
const OUT_DIR = path.join(ROOT, 'docs', 'assets', 'icons');

function loadSymbols() {
  const src = fs.readFileSync(ICONS_JS, 'utf8');
  const sandbox = {
    window: {},
    document: {
      getElementById: () => ({}),
      addEventListener: () => {},
      body: null,
    },
    HTMLElement: class {},
  };
  vm.runInNewContext(src, sandbox);
  return sandbox.window.FaIcons.symbols;
}

function main() {
  const symbols = loadSymbols();
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // Clean stale SVGs if an icon was ever removed
  const names = Object.keys(symbols);
  const nameSet = new Set(names.map((n) => `${n}.svg`));
  for (const existing of fs.readdirSync(OUT_DIR)) {
    if (existing.endsWith('.svg') && !nameSet.has(existing)) {
      fs.unlinkSync(path.join(OUT_DIR, existing));
    }
  }

  let totalBytes = 0;
  for (const name of names) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">${symbols[name]}</svg>\n`;
    fs.writeFileSync(path.join(OUT_DIR, `${name}.svg`), svg, 'utf8');
    totalBytes += Buffer.byteLength(svg, 'utf8');
  }

  console.log(`Exported ${names.length} SVGs to ${path.relative(ROOT, OUT_DIR)} (${(totalBytes / 1024).toFixed(1)} KB total).`);
}

main();
