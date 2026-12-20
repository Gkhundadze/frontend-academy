# Changes Applied to Frontend Academy

This document lists every modification made during the review. Changes are
grouped by the issue they fix.

---

## 1. Broken homepage links — FIXED

### 13 stub doc pages created
All previously-broken `index.html` links now resolve:

- `docs/react-introduction.html`
- `docs/react-components.html`
- `docs/react-props-state.html`
- `docs/react-events.html`
- `docs/react-lists.html`
- `docs/react-forms.html`
- `docs/react-hooks.html`
- `docs/react-context.html`
- `docs/tailwind-css.html`
- `docs/accessibility.html`
- `docs/git-workflow.html`
- `docs/team-collaboration.html`
- `docs/deployment.html`

Each is a "Coming Soon" placeholder using the shared sidebar and site styling.
Replace the content section with real lessons when ready.

### 3 missing projects removed from homepage
Dead project-card for `canvas-ball-game/` was linked but doesn't exist.
Removed from homepage + course-card. `react-movie-app` and `react-mini-ecommerce`
were already absent from the project-grid cards in the homepage, so only
`canvas-ball-game` needed removing.

### 2 orphan pages linked
`user-research.html` and `wireframing.html` existed but weren't reachable
from the homepage. Added to the Part 4 course-card list.

---

## 2. Shared sidebar — NEW

### `docs/assets/sidebar.js`
Single source of truth for docs navigation. Edit the `NAV_CONFIG` array
at the top of this file to change the sidebar across every doc page at once.

### All doc pages migrated
Every doc page now has just:

```html
<nav class="sidebar" data-current-title="Page Name"></nav>
...
<script src="assets/sidebar.js"></script>
<script src="assets/script.js"></script>
```

40 of 41 pages migrated. `react-hooks-usecontext.html` has a unique
self-contained design and was deliberately left alone.

---

## 3. `docs/assets/script.js` bug fixes

### Removed aggressive HTML-stripping regex
**Before:** `rawCode.replace(/<\/?[a-z][^>]+(>|$)/gi, "")` — destroyed valid
JS like `str.split("<div>")`, JSX, and template literals containing HTML.
**After:** run the user's code as-is. The iframe sandbox is already isolation.

### Copy button now works on file:// and insecure contexts
`navigator.clipboard.writeText()` silently fails without HTTPS / localhost.
Added a textarea + `execCommand('copy')` fallback, a `.catch()` handler,
and a visible "⚠ Failed" state so students know when a copy didn't work.

### Mobile sidebar: closes on nav-link click
Previously, tapping a link inside the sidebar navigated but left the sidebar
open. Now a click handler on `.sidebar` listens for link clicks and closes
the sidebar on mobile. The outside-click listener also now early-returns
when the sidebar is closed (was firing on every desktop click).

### Infinite-loop guard on the Run button
A 4-second timeout now kills the iframe if user code runs too long
(`while(true){}`, etc.). Without this, the whole browser tab hangs until
force-refresh. Runs a timeout handler that removes the iframe and logs
`"⏱ Execution timeout (4000ms)"` to the console output.

### Modernised caret-aware text insertion
Replaced deprecated `document.execCommand('insertText', ...)` in the
contentEditable code editor with a modern Selection/Range-based
`insertTextAtCaret()` helper. Fires an `input` event so Prism
re-highlighting still kicks in.

---

## 4. `docs/assets/style.css` fixes

### Removed misleading `cursor: pointer` on `.course-card`
The card itself isn't clickable — only the `<a>` links inside it are.
Cursor was lying to users. Removed.

### Fixed invalid CSS selector
`pre:not(.code-editor pre)` used a descendant selector inside `:not()`,
which isn't a simple selector and has spotty support. Replaced with
`pre.standalone, body > pre`. Code-editor `<pre>` elements are naturally
scoped inside `.code-editor` wrappers and don't match these selectors.

---

## 5. `index.html` fixes

### Loaded all Prism language components
Previously only `prism-javascript` was loaded explicitly, so HTML/CSS/JSX/JSON
code blocks fell back to plain highlighting. Added:
- `prism-markup` (HTML)
- `prism-css`
- `prism-jsx`
- `prism-json`

---

## 6. Code hygiene

### UTF-8 BOMs stripped from all HTML files
Several HTML files began with the UTF-8 BOM byte sequence (`EF BB BF`).
Harmless but inconsistent. All HTML files now start directly with `<!DOCTYPE`.

---

## Not changed (intentional)

- `react-hooks-usecontext.html` — kept its unique self-contained design.
  If you want it to match the rest of the site, convert it manually.
- Content of all existing lessons — only navigation/structure touched.
- `projects/` directories — out of scope for this review.
- Georgian vs English comments — left as-is. If you want to standardise,
  that's a separate pass.

---

## Post-fix verification

```
BROKEN LINKS (homepage -> docs):    0  (was 13)
ORPHAN DOC PAGES:                   0  (was 2)
SIDEBAR DUPLICATION:                fixed  (40 pages now share one file)
script.js syntax:                   parses cleanly
sidebar.js syntax:                  parses cleanly
```

---

# Technical fix pass (2026-12-13)

## Code editor "Run" sandbox (`docs/assets/script.js`)
- **Runtime errors are now shown.** User code runs inside an async IIFE, so thrown
  errors became rejected promises that `window.onerror` never saw. Added `.catch`
  plus an `unhandledrejection` listener; errors now appear in the inline console.
- **Full console mock:** `info`, `debug`, `table` (rendered as a table), `clear`,
  `assert`, `count`, `time`/`timeEnd`, `group`/`groupEnd` and more. Before this,
  `console.info()` threw a TypeError and silently stopped the snippet.
- **Real infinite-loop protection.** The old 4 s `setTimeout` could never fire
  (the iframe shares the page's main thread) and was cleared on `load` anyway.
  Loops are now instrumented (`instrumentLoops`) with a guard that breaks any
  loop running longer than 5 s and logs a message.
- Console output formats `Map`, `Set`, DOM elements, `undefined`, functions and
  circular objects correctly.
- Removed the unused `showNotification` helper and its global `style` element.
- `Prism` is optional (`highlight()` guard) so a page missing Prism still works.
- Smooth-scroll only intercepts anchors with a real target and updates the URL hash.

## Language detection
- `detectLanguage` rewritten: HTML only when the block *starts* with a tag;
  JavaScript is validated by parsing it; SCSS, CSS, JSON and plain text
  (`none`: diagrams, prose, URLs) are recognised. Fixes CSS with
  `letter-spacing` being treated as JS and JS containing `'<strong>'` being
  rendered as HTML.
- The **Run** button only appears for runnable code (`isRunnable`): never for
  CSS/SCSS/text, ES modules, or comment-only blocks.
- Figma instructions in `wireframing.html` changed from `language-javascript`
  to `language-none`; `prism-scss` added to `scss-basics.html`.

## Code editor layout (`docs/assets/style.css`)
- Line numbers, highlighted code and the textarea now share one line-height
  (was 1.7 vs 1.5, so numbers drifted ~1 line per 5). Textarea styles moved
  from inline JS into CSS variables on `.code-editor`.
- Styles for `console.table` output.

## Snippets that failed when run
- `javascript-basics.html`: duplicate `greet` / `checkAge` declarations renamed.
- `dom-manipulation.html`: five `const element` declarations renamed.
- `array-methods.html`: "Basic syntax" templates (undefined `array`) commented out.

## Projects
- **Quiz App:** an answer can no longer be changed after selecting (you could
  click the revealed correct answer); Skip is disabled after answering; pending
  feedback can no longer enable "Next" on the following question (that caused
  a crash in Review); options are real `<button>`s.
- **Snake:** only an actual turn locks input for the tick; Space on a focused
  button no longer toggles pause twice; `highScore` parsed as a number;
  `generateFood` can't loop forever on a full board.
- **React Tic Tac Toe:** added the missing `src/main.jsx`, `package.json` and
  `vite.config.js`; `npm install && npm run build` verified. `index.html` shows
  run instructions when opened without Vite.

## Links and docs
- Landing Page / Burger Menu / Memory Game (README-only briefs) now link to
  their README instead of a missing `index.html`; Movie App and Mini
  E-commerce marked "coming soon".
- `wireframing.html` "Next" pointed to non-existent `ui-ux-principles.html`
  and now points to `performance-optimization.html`.
- Dashboard: added the missing Web Storage lesson, matched sidebar order.
- README: project structure and counts match the repository.
- Removed `tester.js` (did not parse). Added `.gitignore`.

---

# HTML / CSS / JavaScript review: second pass (2026-12-13)

Scope: all non-React lessons, the dashboard and the Dark Mode, Quiz and Snake
projects. Checked with html-validate, csstree-validator and a headless-Chrome
run of every page (every Run button, a 375 px mobile viewport, light/dark contrast).

| Check (headless Chrome)                  | Before | After |
|------------------------------------------|-------:|------:|
| Run buttons that end in an error         | 36/252 | 0     |
| Pages with horizontal scroll at 375 px   | 21/35  | 0     |
| Text below 3:1 contrast (light + dark)   | 279    | 12¹   |
| html-validate errors (excl. raw `>`)     | 168    | 4²    |

¹ white labels on coloured swatches in `css-colors.html`; they have a dark
text-shadow, which the contrast probe does not account for.
² the sidebar `<nav>` gets its `aria-label` from `sidebar.js` at runtime, and
the two demo forms intentionally have no submit button.

## Broken markup inside code blocks
- `fetch-api.html` and `javascript-classes.html` had unescaped `<li>`, `<input>`,
  `<button>`, `<h3>` and `<div>` inside `<pre>`. The browser rendered them as real
  elements (a live checkbox and button inside the code sample), and the code text
  shown to students and copied by them was missing those lines. All raw `<` in
  code blocks are now escaped. Two raw `&` in URLs are escaped too.

## Run sandbox (`docs/assets/script.js`)
- **Placeholder elements:** selectors a snippet uses (`#myDiv`, `.box`,
  `#myForm`, `.item`…) that don't exist in the preview are created automatically
  (`ensureReferencedElements`). Before this, 26 DOM/event examples failed with
  "Cannot read properties of null".
- **Mock API:** placeholder addresses (`api.example.com`, `/api/...`) get mock
  JSON responses (GET/POST/PUT/DELETE, users, login…). The console says so.
  Real URLs (jsonplaceholder) still use the network.
- **Console output matches the lessons' style:** `{ name: 'Alice' }`,
  `[1, 2, 3, empty × 2]`, `Map(1) { 'a' => 1 }`, `User { … }`, and elements as
  `<div id="main">Content</div>`, replacing JSON.
- `gtag` stand-in for the analytics example. SCSS with `//` comments or `&`
  nesting is now detected as SCSS, not CSS.

## Lesson content fixes
- `dom-manipulation.html`: the remove example called `element.parentElement`
  **after** `element.remove()`, when it is always `null`. It now uses a second
  element. The `insertBefore` example queries the existing child inside the
  parent.
- `javascript-objects-arrays.html`: undefined `arr` / `person`. Also added a note
  that `?.` does not protect an undeclared variable.
- `event-handling.html`, `performance-optimization.html`, `user-research.html`:
  examples used undeclared `element`, `button`, `form`, `link`, `input`,
  `elements`, `searchAPI`, `cartItems`… Short setup lines were added.
  `expensiveCalc` returned an undefined `result`.
- `event-handling.html`: "Interactive Demo: Mouse Tracker" contained no demo.
  It is now a runnable block (move the mouse over the preview).

## CSS
- **Mobile:** `.main-content` gets `min-width: 0` (one long code line used to
  widen the whole page), and tables scroll inside themselves under 768 px.
- **Contrast:** new `--primary-fill` / `--on-primary` / `--primary-text` /
  `--accent-text` variables. White text on `#5ca3f5` (dark mode) was 2.6:1 on
  every table header, nav button and active sidebar link. Accent green used as
  text was 2:1.
- **Dark mode:** Flexbox/Grid/Box-model demos and the CSS-architecture file tree
  were hard-coded light colours with light text on top (box-model "CONTENT" was
  1.02:1, i.e. invisible).
- Links inside info boxes use the box's text colour.

## Accessibility
- `scope="col"` on all 139 table header cells. `aria-label` on the sidebar
  `<nav>` and `aria-current="page"` on the active link (`sidebar.js`).
  `aria-pressed` on the Dark Mode project toggle. `type="button"` on project buttons.

## Projects
- **Snake:** swipe controls (pointer events) so it is playable on phones.

## Remaining content and links

**New lessons** (previously "Coming Soon" placeholders): Web Accessibility, Git & GitHub, Team Collaboration, Deployment, Tailwind CSS (v4, with runnable CDN demos). Web Storage API expanded from two examples to a full lesson.

**New projects** (reference solutions; the READMEs still work as briefs): Landing Page, Burger Menu, Memory Game. Sidebar, dashboard and root README now link to the running projects.

**Links:**
- Prev/next buttons on every non-React lesson now follow the sidebar order (14 pages had wrong or circular links, e.g. Classes → Canvas → Async).
- Dashboard lesson lists reordered to match the sidebar.
- Missing  anchor added in CSS Pseudo-Classes.
- Lesson navigation wraps on phones.

**Verified in headless Chrome:** all Run buttons on the new pages work, no horizontal scroll at 375px, project interactions (menu open/close/Esc/focus trap, form validation, full memory game incl. best score) pass with no console errors. Local link check: 448 links, no broken ones (remaining hits are code examples).

React lesson pages were not changed.

## Design system: Modern Indigo

The course site (dashboard and lessons) now uses the "Modern Indigo" palette. Practice projects keep their own designs.

- **Tokens** (`docs/assets/style.css`): Indigo/Slate primitives and accents with the exact HEX values from the brief; semantic tokens for light (default) and dark (`[data-theme="dark"]`); a separate dark code scheme used in both themes; typography, spacing, radius and layout scales. Older variable names (`--primary-color`, `--border-color`, …) are aliases of the new tokens, so lesson pages' own styles follow the theme.
- **Fonts:** Inter, Noto Sans Georgian (`:lang(ka)` and fallback), JetBrains Mono for code with ligatures turned off (`===` stays three characters).
- **Theme:** stored on `<html data-theme>`, light by default, the choice is saved in localStorage and applied before the page renders; `body.dark-mode` is kept in sync for older lesson styles. The toggle has `aria-pressed`.
- **Components:** light sidebar with an indigo active state, flatter headings, callouts mapped to info / success / warning / brand, neutral table headers, outlined prev/next buttons, Prism colors replaced by the code tokens, indigo Run button.
- **Dashboard:** gradient hero and gradient "Getting Started" box replaced by token-based surfaces; inline styles removed; hero call-to-action buttons.
- **Sandbox preview** default styles use the palette.
- **Contrast:** no text below 3:1 in light or dark on any non-React page, except the six intentional CSS Colors swatches (white text on named colors such as `coral`). Lesson-specific colors in CSS Pseudo-Classes and CSS Architecture moved to tokens.
- **Verified:** no horizontal scroll at 375px on 37 pages; Run buttons still work.

---

## React lessons & live JSX playground

- Replaced all 8 placeholder React pages with full lessons (`react-introduction`, `react-components`, `react-props-state`, `react-events`, `react-lists`, `react-forms`, `react-hooks`, `react-context`) plus `react-hooks-usecontext` and `react-styling`.
- Added in-browser JSX execution in `docs/assets/script.js` using React `19.3.1` (`esm.sh` importmap), `@babel/standalone`, and auto-detected Tailwind CSS v4 CDN support.

## HTML & CSS curriculum expansion

- Split HTML and CSS into dedicated parts and expanded **Part 1: HTML** to 8 lessons (adding `html-tables`, `html-head-seo`, `html-interactive`) and **Part 2: CSS** to 14 lessons (adding `css-colors`, `css-units`, `css-typography`, `css-positioning`, `css-pseudo-classes`, `responsive-images`, `css-architecture`) with modern platform features and `caniuse.com` browser support notes.
- Added Open Graph / Twitter social preview meta tags and category OG images (`docs/assets/og/*.png`) across all lessons, dashboard and practice projects.

## Interactive animations & illustrations (9 / 53 lessons · 87 widgets)

Added a shared zero-build animation engine (`docs/assets/visuals.js`, `docs/assets/visuals.css`) with Play / Pause / Next step controls, speed slider (`0.25×`–`5×`), `prefers-reduced-motion` support and interactive lesson-specific visual modules:

- **Part 1: HTML (7 / 8 lessons)**
  - `docs/web-fundamentals.html` — 17 widgets (`web-visuals.css/.js`): request journey, DNS lookup & cache, HTTP status codes, HTML/CSS/JS layers, file paths, packets & cut cable, render pipeline, simulated DevTools, click events, Live Server & Emmet, internet trip map (Tbilisi → Frankfurt → Virginia).
  - `docs/html-basics.html` — 14 widgets (`html-visuals.css/.js`): HTML template anatomy, tag tokenizer/stack/DOM parser, headings outline & screen reader, semantic emphasis, whitespace, list builder, block/inline flow, selectors & duplicate ID, character entities, comments, DOM tree repair, interactive validator.
  - `docs/html-links-media.html` — 15 widgets (`media-visuals.css/.js`): href behaviors, fragment scroll & `scroll-margin-top`, `target="_blank"` tabnabbing, screen reader link list, keyboard focus (`<a>` vs `<button>` vs `<div>`), CLS image dimensions, `loading="lazy"`, `alt` text lab, image format sizes & vector zoom, `<video>` attributes, WebVTT captions, `<iframe>` sandbox, 16:9 ratio, SVG `viewBox`.
  - `docs/html-tables.html` — 6 widgets (`table-visuals.css/.js`): table structure, `colspan`/`rowspan` grid builder, `border-collapse`, numeric alignment & `tabular-nums`, accessible headers/scope, responsive table wrapper.
  - `docs/semantic-html.html` — 5 widgets (`semantic-visuals.css/.js`): `<div>` soup vs semantic X-ray, page landmark builder, screen reader landmark tour, `<article>` vs `<section>`, skip link keyboard navigation.
  - `docs/html-head-seo.html` — 5 widgets (`head-visuals.css/.js`): `charset`/`viewport` & pinch-zoom, Google SERP title/description preview, Open Graph social card preview, `<script>` vs `defer` vs `async` loading waterfall, canonical & meta inspector.
  - `docs/html-forms.html` — 9 widgets (`forms-visuals.css/.js`): `GET` vs `POST` submission & payload, mobile keyboard & `inputmode`/`enterkeyhint`, `<label>` hit target & accessibility, radio groups & values, `<button>` default submit trap, `readonly` vs `disabled` & `<fieldset disabled>`, `<meter>`/`<progress>`, Constraint Validation API & pseudo-classes, accessible error messages (`aria-invalid` / `aria-describedby`).
- **Part 2: CSS (1 / 14 lessons)**
  - `docs/css-basics.html` — 8 widgets (`css-basics-visuals.css/.js`): external vs internal vs inline maintainability, CSS rule anatomy, live selector playground, `display: block / inline / inline-block / none`, cascade priority & `!important`, interactive specificity calculator `(ID, Class, Element)`, CSS inheritance tree (`inherit` on `<button>`), DevTools Styles & Computed panel.
- **Part 3: JavaScript (1 / 12 lessons)**
  - `docs/async-javascript.html` — 8 widgets (`async-visuals.css/.js`): blocking sync vs non-blocking async UI freeze lab, Event Loop visualizer (Call Stack, Web APIs, Microtask Queue, Macrotask Queue), Callback Hell vs Promises vs `async/await` stepper, Promise state machine & immutability, `await` suspension & resumption trace, `Promise.all` / `allSettled` / `race` / `any` race lab, sequential vs parallel waterfall benchmark, retry with exponential backoff simulator.

See the **Interactive Visuals Coverage** checklist in `README.md` for the full list of remaining 44 lessons.

## Custom Soft Flat Color SVG icon library

- Created `docs/assets/icons.js`: injects one hidden inline SVG `<symbol>` sprite (77 custom `24×24` Soft Flat Color icons, zero `url(#)` gradients for cross-browser and `file://` compatibility) and registers the `<fa-icon name="..." [badge]>` Custom Element plus `FaIcons.html()`.
- Added icon and lesson `<h1>` badge styling in `docs/assets/style.css` and button flex alignment in `docs/assets/visuals.css`.
- Migrated all UI emojis across `index.html`, all 53 `docs/*.html` lessons, `docs/assets/script.js`, `docs/assets/visuals.js`, and all 9 `docs/assets/*-visuals.js` modules while preserving `<pre><code>` examples, SVG `<text>` labels and plain-text console logs.
- Verified all 54 pages in headless Chrome: 4,259+ rendered `<fa-icon>` instances, 0 broken symbols, 0 console errors, 0 horizontal overflow on desktop (`1280px`) and mobile (`375px`).

## Audit cleanup, dark mode FOUC fix & tooling updates

- **Dark mode FOUC fix:** injected a tiny synchronous `<head>` theme script before `style.css` on `index.html` and all 53 `docs/*.html` pages so `[data-theme="dark"]` applies before first paint.
- **Content & link fixes:**
  - `docs/advanced-javascript.html`: converted raw Markdown backticks (`` `this` ``, `` `let` ``, `` `const` ``, `` `window` ``, `` `clearInterval` ``) to `<code>` tags and added the missing `// 3. Microtask (Microtask Queue)` line to the Event Loop `// OUTPUT ORDER:` comment.
  - `docs/flexbox.html` & `docs/css-grid.html`: added missing `rel="noopener"` to external `target="_blank"` links.
  - Practice projects (`burger-menu`, `dark-mode`, `landing-page`, `memory-game`, `quiz-app`, `snake-game`): added `<link rel="icon" href="../../favicon.ico">`.
  - Removed broken legacy scratch script `test_snippets.js` from repository root.
- **Sandbox hardening (`docs/assets/script.js`):**
  - Extended `instrumentLoops()` to guard braceless `while (...)`, `for (...;...;...)` and `do ... while (...)` loops via condition instrumentation without breaking `do...while` tails, nested loops, `if/else` or ASI (12/12 unit tests + 65 course JS snippets verified).
  - Removed unused `data-code` attribute duplication from Copy buttons in `initCodeEditor()`.
- **Dashboard, README & React 19 sync:**
  - Split `index.html` into all 6 parts (**Part 5: Design Thinking** and **Part 6: Professional Skills**) matching `docs/assets/sidebar.js` 1:1.
  - Upgraded `projects/react-tic-tac-toe` from React `18.3.1` + Vite `5` to **React `19.3.1`** + **Vite `6.4.6`** (`0 vulnerabilities`, verified production build & live gameplay in headless Chrome).
  - Updated `README.md` with the 6-part curriculum, all 7 full-source projects, custom icon library, interactive visuals coverage table + 53-lesson checklist, and updated `CHANGES.md` through the latest release.

## Quick Search Command Palette (`Ctrl+K` / `/`)

- Added `scripts/build-search-index.js` to generate a zero-build, `file://`-compatible client-side index (`docs/assets/search-index.js`) covering all 53 lessons, 973 `h2`/`h3` sections (excluding widget-internal demo headings), inline `<code>` API/concept keywords, interactive visual counts, and all 7 practice projects.
- Added `docs/assets/search.js` and Modern Indigo Command Palette styling in `docs/assets/style.css`:
  - Opens with `Ctrl+K` (`⌘K` on macOS), `/` (outside inputs), the sidebar Search button (`docs/assets/sidebar.js`), the homepage hero search bar (`index.html`), or the floating mobile Search button.
  - Ranked multi-token search with `<mark>` match highlights, category filter chips (`All`, `HTML`, `CSS`, `JS`, `React`, `Design`, `Skills`, `Projects`), an `Animated` toggle for lessons with interactive visuals, full `↑`/`↓`/`Enter`/`Esc` keyboard navigation, and an empty state with recently visited lessons (`localStorage`) + popular topic pills.
- Added deterministic heading anchor assignment (`initHeadingAnchors`) and target highlight flash (`search-target-flash`) in `docs/assets/script.js`, verified in headless Chrome across all 53 lessons (`973 / 973` deep-link anchors resolved, 0 JS errors, 0 horizontal overflow on desktop and mobile).

## Curriculum logical & pedagogical coherence overhaul

- **Curriculum metadata & 20-week syllabus sync (`fix/curriculum-metadata-sync`):**
  - Unified all 53 lesson titles 1:1 across `docs/assets/sidebar.js`, `index.html`, `README.md`, `data-current-title`, and `.page-navigation` Prev/Next buttons (including renaming `Fetch API & AJAX` → `Fetch & Working with APIs` and spelling out `Pseudo-Classes & Pseudo-Elements`).
  - Rebalanced the 20-week schedule across `index.html` and `README.md` (`Weeks 1–2` HTML, `Weeks 3–6` CSS, `Weeks 7–12` JavaScript, `Weeks 13–17` React, `Week 18` Design Thinking, `Weeks 19–20` Professional Skills & Portfolio Showcase) so every lesson appears in exact sidebar sequence with no inversions or omitted lessons.
  - Fixed stale `og:image:alt` metadata on Part 5 (`Design Thinking`) and Part 6 (`Professional Skills`) lessons, removed duplicate unlabeled `.mobile-menu-toggle` buttons on `user-research.html` and `wireframing.html`, and replaced remaining UI prose emojis with `<fa-icon>`.
- **Practice projects code & documentation alignment (`fix/projects-docs-alignment`):**
  - Upgraded `projects/dark-mode` (`index.html`, `style.css`, `script.js`, `README.md`) from `body.dark-mode` to root `<html data-theme="dark">` with synchronous `<head>` zero-flash restore, `aria-pressed` accessibility, and `try/catch` `localStorage` handling.
  - Aligned all 7 `projects/*/README.md` briefs and `index.html#projects` with the actual project implementations: added consistent `Reference solution included.` callouts, removed false SCSS / `questions.js` / `IE 8+` / `IE 11+` claims, replaced inline `onclick` in `quiz-app/README.md` with `addEventListener`, and moved already-implemented features out of `Extension Ideas`.
- **JavaScript & React Context pedagogical refactor (`refactor/js-react-coherence`):**
  - Reframed `docs/modern-javascript.html` as an ES6–ES2024 & ES Modules synthesis bridging Part 3 to React, removing duplicate `Animal`/`Dog` class and Promise combinator sections and adding `structuredClone`, non-mutating array helpers (`toSorted`), logical assignment (`??=`), Common Mistakes, a runnable Practice Exercise, and Summary.
  - Upgraded `docs/advanced-javascript.html` (accurate strict-mode/lexical `this`, TDZ, `Object.create` prototype chain, microtask priority, shallow-copy nested trap, Common Mistakes, runnable `once(fn)` Practice Exercise, Summary) and `docs/javascript-classes.html` (prototype identity proof, detached-method Common Mistakes, runnable `CashbackWallet` Practice Exercise, Summary).
  - Harmonized `docs/react-context.html` and `docs/react-hooks-usecontext.html` on React 19 `<Context value={...}>` syntax, added runnable composition-before-Context and `use(Context)` demos, and added a runnable split-context Practice Exercise to `react-hooks-usecontext.html`.
  - Added `response.ok` error checking and `no-run` guards to Vite snippets in `docs/deployment.html`.
- **Design Thinking capstone framing & Part 2 CSS interactive exercises (`feat/css-design-exercises`):**
  - Added a Week 18 Portfolio Capstone framing callout, Capstone Problem-Statement Practice Exercise, and accurate curriculum links to `docs/design-thinking-intro.html`.
  - Added live, editable HTML+CSS **Practice Exercise** sections (Starter + collapsible Solution) across all 14 Part 2 CSS lessons (`css-basics` through `css-architecture`) and regenerated `docs/assets/search-index.js`.

## Part 0: Computer & IT Foundations (`feat/part0-computer-it-foundations`)

- Added a complete zero-experience introductory module (**5 lessons · 15 interactive widgets**) before `Part 1: HTML`:
  - `docs/computer-hardware-boot.html` — Motherboard X-Ray, Power-On → UEFI/BIOS → POST (with fault simulation) → Bootloader → OS stepper, Miniature CPU Fetch–Decode–Execute simulator, and Memory Hierarchy Speed Race.
  - `docs/binary-data-representation.html` — Transistor Logic Gate Lab (`AND`/`OR`/`XOR`/`NOT`), 8-Bit Byte Switchboard (`0–255`), Live UTF-8 Text Inspector (English, Georgian & missing-`UTF-8` mojibake simulator), and 24-bit RGB Pixel Magnifier.
  - `docs/operating-systems-processes.html` — Mini OS Task Manager & Process Isolation Lab (with runaway infinite-loop tab) and Visual Folder Explorer ↔ Command Line (CLI) Sync Mirror (including hidden `.git`/`.env` dotfiles).
  - `docs/how-code-runs.html` — V8 Code-to-CPU Execution Pipeline (`Source → Tokens → AST → Bytecode/JIT → CPU`), Compiler vs Interpreter vs JIT comparator, and live Call Stack vs Memory Heap / Garbage Collection animator.
  - `docs/it-ecosystem-roles.html` — "One Tap Across the Full IT Stack" Tbilisi checkout walkthrough and Interactive IT Career Map across 8 tech roles.
- Built shared Part 0 visuals module (`docs/assets/foundations-visuals.css` & `docs/assets/foundations-visuals.js`) integrated with `docs/assets/visuals.js`.
- Extended `docs/assets/icons.js` (+7 hardware/IT Soft Flat Color SVG icons: `cpu`, `memory`, `drive`, `binary`, `terminal`, `server`, `power` — now 84 total, exported to `docs/assets/icons/*.svg`) and added `docs/assets/og/foundations.png` (`1200×630`).
- Wired Part 0 into `docs/assets/sidebar.js`, `index.html`, `docs/web-fundamentals.html`, Quick Search (`Foundations` filter tab in `scripts/build-search-index.js` & `docs/assets/search.js` → 58 lessons, 1,035 sections, 7 projects), and `README.md`.

## Part 3 Capstone: Debugging & Algorithmic Thinking (`feat/js-debugging-algorithms`)

- Added `docs/debugging-algorithms.html` as the capstone lesson of Part 3: systematic debugging workflow, error types, DevTools breakpoints & Network tab, Big-O UI performance intuition (`Map`/`Set` `O(n)` vs nested `O(n²)`), and tree recursion (DOM/menus/comments), plus Common Mistakes, runnable `O(n)` Practice Exercise, and Summary.
- Built `docs/assets/debugging-visuals.css` & `docs/assets/debugging-visuals.js` with 4 interactive labs: Simulated DevTools Breakpoint & Scope Inspector, Stack Trace Detective, Big-O Growth Explorer (`N = 10` to `10,000`), and Nested Comment Tree Recursion Visualizer.
- Wired `debugging-algorithms.html` into `sidebar.js`, `canvas-basics.html`, `react-introduction.html`, `index.html`, `README.md`, and regenerated `docs/assets/search-index.js`.

## Part 4: Modern Tooling & TypeScript (`feat/part4-tooling-typescript`)

- Added 5 new lessons bridging vanilla JS to modern production frontend stacks:
  - `docs/terminal-npm-vite.html` — Node.js, npm, interactive `package.json` anatomy, Vite HMR vs `dist/` build, Prettier & ESLint.
  - `docs/typescript-basics.html` — static type annotations, inference, interactive typed function anatomy, `unknown` vs `any`.
  - `docs/typescript-interfaces-unions.html` — `interface` vs `type`, literal unions, Discriminated Unions for UI state, and type narrowing.
  - `docs/typescript-generics-async.html` — generics (`<T>`), `Omit`/`Pick`/`Partial`/`Record`, typed `fetchJson<T>`, and runtime validation (Zod).
  - `docs/typescript-dom-migration.html` — typed DOM queries & events, strict `tsconfig.json`, and gradual JS→TS migration playbook.
- Added `docs/assets/og/ts.png` (`1200×630`), renumbered React (`Part 5`), Design Thinking (`Part 6`), and Professional Skills (`Part 7`) consistently across `sidebar.js`, `index.html`, `README.md`, 19 OG metadata tags, and Quick Search (`TypeScript` filter tab → 64 lessons, 1,078 sections, 7 projects).

## Part 5 Expansion: Production React Ecosystem (`feat/part5-react-ecosystem`)

- Added 5 production React ecosystem lessons inside **Part 5: React**:
  - `docs/react-typescript.html` — typed component props, `React.ReactNode`, typed DOM events (`ChangeEvent`/`FormEvent`), typed `useState`/`useRef`, and reusable generic components (`List<T>`).
  - `docs/react-router.html` — SPA client-side routing (`BrowserRouter`, `Routes`, `Link`/`NavLink`, dynamic `:id` params, `useSearchParams`, nested `<Outlet />` layouts, and protected routes) + interactive **Live SPA Router & URL Inspector** (`routerLab`).
  - `docs/react-data-fetching.html` — UI state vs Server state, TanStack Query (`useQuery`, `queryKey`, `staleTime`, `useMutation`, `invalidateQueries`, optimistic updates) + interactive **Server State Cache & Stale-While-Revalidate Simulator** (`cacheLab`).
  - `docs/react-supabase-auth.html` — full-stack React with Supabase (PostgreSQL tables, auth sessions, Row-Level Security policies, `.env` security boundaries).
  - `docs/nextjs-rendering-overview.html` — CSR vs SSR vs SSG vs React Server Components (`'use client'` boundary) + interactive **Rendering Mode Request Timeline Comparator** (`renderModes`).
- Created `docs/assets/react-ecosystem-visuals.css` & `docs/assets/react-ecosystem-visuals.js` powering the 3 interactive labs (Light & Dark mode, mobile responsive).
- Wired all 5 lessons into `docs/assets/sidebar.js`, `docs/react-hooks-usecontext.html`, `docs/react-styling.html`, `index.html`, `README.md`, and regenerated `docs/assets/search-index.js` (**69 lessons, 1,111 sections, 7 projects**; **20 / 69 animated lessons · 111 interactive widgets**).
