#!/usr/bin/env node
/**
 * Build the static client-side search index (`docs/assets/search-index.js`)
 * from `docs/assets/sidebar.js`, all lesson pages in `docs/*.html`, and all
 * practice projects in `projects/*\/index.html`.
 *
 * Run after adding or editing lessons/headings:
 *   node scripts/build-search-index.js
 *
 * Output is a classic JS script (`window.FA_SEARCH_INDEX = ...`) rather than
 * JSON so it works identically on GitHub Pages, localhost, offline and `file://`.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');
const OUT_FILE = path.join(DOCS_DIR, 'assets', 'search-index.js');

const PARTS = {
  foundations: { label: 'Foundations', full: 'Part 0: Computer & IT Foundations', icon: 'cpu' },
  html:        { label: 'HTML',        full: 'Part 1: HTML',                      icon: 'globe' },
  css:         { label: 'CSS',         full: 'Part 2: CSS',                       icon: 'palette' },
  js:          { label: 'JS',          full: 'Part 3: JavaScript',                icon: 'bolt' },
  ts:          { label: 'TypeScript',  full: 'Part 4: Tooling & TypeScript',      icon: 'shield' },
  react:       { label: 'React',       full: 'Part 5: React',                     icon: 'atom' },
  design:      { label: 'Design',      full: 'Part 6: Design Thinking',           icon: 'compass' },
  skills:      { label: 'Skills',      full: 'Part 7: Professional Skills',       icon: 'rocket' },
  proj:        { label: 'Projects',    full: 'Practice Projects',                 icon: 'wrench' },
};

function partKeyFromTitle(title) {
  const t = String(title || '').toLowerCase();
  if (t.includes('part 0')) return 'foundations';
  if (t.includes('part 1')) return 'html';
  if (t.includes('part 2')) return 'css';
  if (t.includes('part 3')) return 'js';
  if (t.includes('part 4')) return 'ts';
  if (t.includes('part 5')) return 'react';
  if (t.includes('part 6')) return 'design';
  if (t.includes('part 7')) return 'skills';
  if (t.includes('project')) return 'proj';
  return null;
}

function decodeEntities(str) {
  return String(str || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&rarr;/gi, '→')
    .replace(/&larr;/gi, '←')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

function stripTags(html) {
  return decodeEntities(String(html || '').replace(/<[^>]+>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Deterministic heading slugifier — MUST stay identical to `slugifyHeading`
 * in `docs/assets/script.js` so every search deep link resolves to its DOM id.
 */
function slugifyHeading(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/['"`]/g, '')
    .replace(/[^a-z0-9\u10A0-\u10FF]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'section';
}

function loadSidebarConfig() {
  const src = fs.readFileSync(path.join(DOCS_DIR, 'assets', 'sidebar.js'), 'utf8');
  const sandbox = {
    window: {},
    document: {
      readyState: 'loading',
      addEventListener: () => {},
      querySelector: () => null,
    },
    sessionStorage: { getItem: () => null, setItem: () => {} },
  };
  vm.runInNewContext(src, sandbox);
  return sandbox.window.FrontendAcademyNav.config;
}

/**
 * Mask out `.wv` interactive widget subtrees (balanced tags) so demo headings
 * inside widgets (e.g. sample rendered pages) are never indexed as lesson sections.
 */
function maskWidgets(html) {
  let out = html;
  const startRe = /<(div|section|figure)\b[^>]*\bclass\s*=\s*["'][^"']*\bwv\b[^"']*["'][^>]*>/gi;
  let m;
  while ((m = startRe.exec(out)) !== null) {
    const tag = m[1].toLowerCase();
    const openRe = new RegExp(`<${tag}\\b`, 'gi');
    const closeRe = new RegExp(`</${tag}\\s*>`, 'gi');
    let depth = 1;
    let pos = m.index + m[0].length;
    while (depth > 0 && pos < out.length) {
      openRe.lastIndex = pos;
      closeRe.lastIndex = pos;
      const nextOpen = openRe.exec(out);
      const nextClose = closeRe.exec(out);
      if (!nextClose) { pos = out.length; break; }
      if (nextOpen && nextOpen.index < nextClose.index) {
        depth++;
        pos = nextOpen.index + nextOpen[0].length;
      } else {
        depth--;
        pos = nextClose.index + nextClose[0].length;
      }
    }
    const len = pos - m.index;
    out = out.slice(0, m.index) + ' '.repeat(len) + out.slice(pos);
    startRe.lastIndex = pos;
  }
  return out;
}

/**
 * Mask out non-DOM regions (comments, script, style, template, pre) with spaces
 * while keeping string length/indices intact.
 */
function maskNonContent(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, (m) => ' '.repeat(m.length))
    .replace(/<(script|style|template|pre)\b[^>]*>[\s\S]*?<\/\1>/gi, (m) => ' '.repeat(m.length));
}

function extractInlineCodeTerms(htmlSlice, limit = 14) {
  const masked = maskNonContent(htmlSlice);
  const terms = [];
  const seen = new Set();
  for (const m of masked.matchAll(/<code\b[^>]*>([\s\S]*?)<\/code>/gi)) {
    const t = stripTags(m[1]);
    if (!t || t.length < 2 || t.length > 34) continue;
    if (/^[\d\s.,;:()[\]{}+\-*/=!?%]+$/.test(t)) continue;
    const key = t.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    terms.push(t);
    if (terms.length >= limit) break;
  }
  return terms;
}

function extractSnippet(htmlSlice, maxLen = 115) {
  const masked = maskNonContent(htmlSlice);
  const pMatch = masked.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i) || masked.match(/<li\b[^>]*>([\s\S]*?)<\/li>/i);
  if (!pMatch) return '';
  let text = stripTags(pMatch[1]);
  if (text.length > maxLen) {
    text = text.slice(0, maxLen - 1).replace(/\s+\S*$/, '') + '…';
  }
  return text;
}

function indexLesson(href, label, partKey, lessonIndex) {
  const filePath = path.join(DOCS_DIR, href);
  const raw = fs.readFileSync(filePath, 'utf8');
  const maskedAll = maskNonContent(raw);

  // Collect all existing DOM id attributes across the entire document so
  // auto-generated heading slugs never collide with any existing id.
  // Note: require whitespace before `id=` so `data-id=` / `data-node-id=` don't match.
  const usedIds = new Set();
  for (const m of maskedAll.matchAll(/(?:^|\s)id\s*=\s*["']([^"']+)["']/gi)) {
    usedIds.add(m[1]);
  }

  // Locate <main class="main-content"> slice (matches script.js `.main-content`)
  const mainMatch = maskedAll.match(/<main\b[^>]*class=["'][^"']*\bmain-content\b[^"']*["'][^>]*>/i);
  const mainStart = mainMatch ? mainMatch.index + mainMatch[0].length : 0;
  const mainEndIdx = maskedAll.indexOf('</main>', mainStart);
  const mainEnd = mainEndIdx !== -1 ? mainEndIdx : maskedAll.length;
  const mainHtml = raw.slice(mainStart, mainEnd);
  const mainMasked = maskWidgets(maskedAll.slice(mainStart, mainEnd));

  // Lesson icon from <h1><fa-icon name="...">
  const h1Match = mainMasked.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const h1Inner = h1Match ? mainHtml.slice(h1Match.index, h1Match.index + h1Match[0].length) : '';
  const iconMatch = h1Inner.match(/<fa-icon\s+name="([^"]+)"/i);
  const icon = iconMatch ? iconMatch[1] : PARTS[partKey].icon;
  const h1Title = h1Match ? stripTags(h1Match[1]) : label;

  // Lead description: meta description or first <p> after <h1>
  const metaDesc = (raw.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i) || [])[1];
  const afterH1 = h1Match ? mainHtml.slice(h1Match.index + h1Match[0].length) : mainHtml;
  const desc = metaDesc ? decodeEntities(metaDesc).trim() : extractSnippet(afterH1, 140);

  // Interactive visual widgets count
  const widgets = (raw.match(/\bdata-wv=/g) || []).length;

  // Extract every <h2> and <h3> inside .main-content
  const headingMatches = [];
  const headingRe = /<h([23])\b([^>]*)>([\s\S]*?)<\/h\1>/gi;
  let hm;
  while ((hm = headingRe.exec(mainMasked)) !== null) {
    const level = Number(hm[1]);
    const attrs = hm[2] || '';
    const rawInner = mainHtml.slice(hm.index, hm.index + hm[0].length);
    const title = stripTags(hm[3]);
    if (!title) continue;
    const existingIdMatch = attrs.match(/(?:^|\s)id\s*=\s*["']([^"']+)["']/i);
    let id;
    if (existingIdMatch) {
      id = existingIdMatch[1];
    } else {
      const base = slugifyHeading(title);
      id = base;
      let n = 2;
      while (usedIds.has(id)) {
        id = `${base}-${n++}`;
      }
      usedIds.add(id);
    }
    headingMatches.push({
      level,
      id,
      title,
      start: hm.index + hm[0].length,
      rawStart: hm.index,
      hasWidget: rawInner.includes('data-wv'),
    });
  }

  const sections = [];
  const lessonTerms = new Set();
  for (let i = 0; i < headingMatches.length; i++) {
    const cur = headingMatches[i];
    const nextStart = i + 1 < headingMatches.length ? headingMatches[i + 1].rawStart : mainHtml.length;
    const bodySlice = mainHtml.slice(cur.start, nextStart);
    const terms = extractInlineCodeTerms(bodySlice, 12);
    terms.forEach((t) => lessonTerms.add(t));
    const snippet = extractSnippet(bodySlice, 110);

    const entry = {
      li: lessonIndex,
      id: cur.id,
      l: cur.level,
      t: cur.title,
    };
    if (snippet) entry.s = snippet;
    if (terms.length) entry.k = terms.join(' ');
    sections.push(entry);
  }

  // Fallback top keywords from lesson if few sections
  if (lessonTerms.size < 10) {
    extractInlineCodeTerms(mainHtml, 16).forEach((t) => lessonTerms.add(t));
  }

  const lessonEntry = {
    h: href,
    t: label,
    p: partKey,
    ic: icon,
  };
  if (h1Title && h1Title.toLowerCase() !== label.toLowerCase()) {
    lessonEntry.ht = h1Title;
  }
  if (desc) lessonEntry.d = desc;
  if (widgets > 0) lessonEntry.w = widgets;
  const kwList = Array.from(lessonTerms).slice(0, 20);
  if (kwList.length) lessonEntry.k = kwList.join(' ');

  return { lesson: lessonEntry, sections };
}

function indexProject(relHref, label) {
  // sidebar href is like '../projects/snake-game/index.html' -> normalize to 'projects/snake-game/index.html'
  const cleanHref = relHref.replace(/^\.\.\//, '');
  const fullPath = path.join(ROOT, cleanHref);
  const raw = fs.existsSync(fullPath) ? fs.readFileSync(fullPath, 'utf8') : '';
  const metaDesc = (raw.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i) || [])[1];
  const readmePath = path.join(path.dirname(fullPath), 'README.md');
  const keywords = new Set();
  if (fs.existsSync(readmePath)) {
    const md = fs.readFileSync(readmePath, 'utf8');
    for (const m of md.matchAll(/`([^`\n]{2,28})`/g)) {
      keywords.add(m[1].trim());
      if (keywords.size >= 10) break;
    }
  }
  const entry = {
    h: cleanHref,
    t: label,
    p: 'proj',
    ic: 'wrench',
  };
  if (metaDesc) entry.d = decodeEntities(metaDesc).trim();
  if (keywords.size) entry.k = Array.from(keywords).join(' ');
  return entry;
}

function main() {
  const navConfig = loadSidebarConfig();
  const lessons = [];
  const sections = [];
  const projects = [];

  for (const group of navConfig) {
    const partKey = partKeyFromTitle(group.title);
    if (!partKey) continue;
    for (const item of group.items) {
      if (item.heading || !item.href) continue;
      if (partKey === 'proj') {
        projects.push(indexProject(item.href, item.label));
      } else {
        const res = indexLesson(item.href, item.label, partKey, lessons.length);
        lessons.push(res.lesson);
        sections.push(...res.sections);
      }
    }
  }

  const payload = {
    v: 1,
    parts: PARTS,
    lessons,
    sections,
    projects,
  };

  const banner =
    '/* Auto-generated by scripts/build-search-index.js — do not edit by hand.\n' +
    `   ${lessons.length} lessons · ${sections.length} sections · ${projects.length} projects */\n`;
  const output = banner + 'window.FA_SEARCH_INDEX=' + JSON.stringify(payload) + ';\n';

  fs.writeFileSync(OUT_FILE, output, 'utf8');
  const kb = (Buffer.byteLength(output, 'utf8') / 1024).toFixed(1);
  console.log(`Generated ${path.relative(ROOT, OUT_FILE)} (${kb} KB): ${lessons.length} lessons, ${sections.length} sections, ${projects.length} projects.`);
}

main();
