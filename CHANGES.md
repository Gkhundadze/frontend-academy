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
