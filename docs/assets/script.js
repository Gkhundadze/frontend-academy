/*
  Frontend Course Documentation - Main JavaScript
  Handles navigation, mobile menu, and interactive features
*/

const FA_ASSETS_BASE = (function () {
  const cur = document.currentScript && document.currentScript.src;
  if (cur) return cur.slice(0, cur.lastIndexOf('/') + 1);
  return document.querySelector('.dashboard') ? 'docs/assets/' : 'assets/';
})();
window.FA_ASSETS_BASE = FA_ASSETS_BASE;

// Wait for the DOM to be fully loaded before running scripts
document.addEventListener('DOMContentLoaded', function() {

  // Initialize dark mode (check saved preference and apply)
  initDarkMode();

  // Assign deterministic anchor IDs to lesson h2/h3 headings (used by Quick Search & deep links)
  initHeadingAnchors();

  // Record current lesson in recent history for Quick Search
  recordRecentLesson();

  // Load Quick Search (Command Palette: Ctrl+K / /)
  initQuickSearch();

  // Mobile menu toggle functionality
  initMobileMenu();

  // Highlight active page in navigation
  highlightActivePage();

  // Add smooth scroll behavior for anchor links
  initSmoothScroll();

  // Transform code blocks into code editor style
  initCodeEditor();

  // Initialize unified editor events (Copy, Run, Clear)
  initEditorEvents();

  // Initialize any demo interactions
  initDemoInteractions();
});

/**
 * Theme handling (Modern Indigo design system)
 * The theme lives on <html data-theme="light|dark">, which switches every
 * semantic color token in style.css. Light is the default; the user's
 * choice is remembered in localStorage.
 * body.dark-mode is kept in sync for older lesson styles that use it.
 */
function getSavedTheme() {
  try {
    const saved = localStorage.getItem('theme');
    return saved === 'dark' ? 'dark' : 'light';
  } catch (e) {
    return 'light';
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (document.body) {
    document.body.classList.toggle('dark-mode', theme === 'dark');
  }
}

// Apply the theme immediately (before DOMContentLoaded) to avoid a flash
applyTheme(getSavedTheme());

/**
 * Initialize dark mode toggle
 * Creates the toggle button and saves the choice to localStorage
 */
function initDarkMode() {
  applyTheme(getSavedTheme());

  const themeToggle = document.createElement('button');
  themeToggle.type = 'button';
  themeToggle.className = 'theme-toggle';
  updateToggleButton(themeToggle);

  themeToggle.addEventListener('click', function() {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem('theme', next);
    } catch (e) { /* storage unavailable: the choice lasts for this page only */ }
    updateToggleButton(themeToggle);
  });

  // Sidebar header on documentation pages, hero section on the dashboard
  const sidebarHeader = document.querySelector('.sidebar-header');
  const heroSection = document.querySelector('.hero-section');
  if (sidebarHeader) {
    sidebarHeader.appendChild(themeToggle);
  } else if (heroSection) {
    heroSection.appendChild(themeToggle);
  }
}

/**
 * Update dark mode toggle button text and state
 * @param {HTMLElement} button - The toggle button element
 */
function updateToggleButton(button) {
  const isDarkMode = document.documentElement.getAttribute('data-theme') === 'dark';
  button.innerHTML = isDarkMode
    ? '<fa-icon name="sun"></fa-icon> Light mode'
    : '<fa-icon name="moon"></fa-icon> Dark mode';
  button.setAttribute('aria-pressed', String(isDarkMode));
  button.setAttribute('aria-label', 'Dark mode');
}

/**
 * Initialize mobile menu toggle
 * Creates hamburger button and handles sidebar visibility on mobile devices
 */
function initMobileMenu() {
  // Check if sidebar exists on the page
  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;

  // Create mobile menu toggle button if it doesn't exist
  let menuToggle = document.querySelector('.mobile-menu-toggle');
  if (!menuToggle) {
    menuToggle = document.createElement('button');
    menuToggle.className = 'mobile-menu-toggle';
    menuToggle.innerHTML = '☰';
    menuToggle.setAttribute('aria-label', 'Toggle menu');
    document.body.prepend(menuToggle);
  }

  // Create mobile search shortcut button next to menu toggle on mobile viewports
  if (!document.querySelector('.mobile-search-toggle')) {
    const mobileSearch = document.createElement('button');
    mobileSearch.type = 'button';
    mobileSearch.className = 'mobile-search-toggle';
    mobileSearch.setAttribute('data-search-open', '');
    mobileSearch.setAttribute('aria-label', 'Search course');
    mobileSearch.innerHTML = '<fa-icon name="search"></fa-icon>';
    document.body.prepend(mobileSearch);
  }

  // Toggle sidebar visibility when button is clicked
  menuToggle.addEventListener('click', function() {
    sidebar.classList.toggle('active');

    // Update button text to show open/close state
    this.innerHTML = sidebar.classList.contains('active') ? '✕' : '☰';
  });

  // Close sidebar when a nav link inside it is clicked (mobile UX)
  sidebar.addEventListener('click', function(event) {
    const link = event.target.closest('a');
    if (link && sidebar.classList.contains('active')) {
      sidebar.classList.remove('active');
      menuToggle.innerHTML = '☰';
    }
  });

  // Close sidebar when clicking outside on mobile — but only when the
  // sidebar is actually open, so we don't run this handler on every
  // desktop click for no reason.
  document.addEventListener('click', function(event) {
    if (!sidebar.classList.contains('active')) return;

    const isClickInsideSidebar = sidebar.contains(event.target);
    const isClickOnToggle = menuToggle.contains(event.target);

    if (!isClickInsideSidebar && !isClickOnToggle) {
      sidebar.classList.remove('active');
      menuToggle.innerHTML = '☰';
    }
  });
}

/**
 * Highlight the active page in the navigation menu
 * Adds 'active' class to the current page's navigation link
 */
function highlightActivePage() {
  const currentPage = window.location.pathname.split('/').pop();
  const navLinks = document.querySelectorAll('.nav-list a');

  navLinks.forEach(link => {
    // Get the link's href filename
    const linkPage = link.getAttribute('href');

    // If the link matches current page, add active class
    if (linkPage === currentPage) {
      link.classList.add('active');
    }
  });
}

/**
 * Deterministic heading slugifier — must stay identical to scripts/build-search-index.js.
 */
function slugifyHeading(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/['"`]/g, '')
    .replace(/[^a-z0-9\u10A0-\u10FF]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'section';
}

function flashTargetHeading(el) {
  if (!el) return;
  el.classList.remove('search-target-flash');
  void el.offsetWidth;
  el.classList.add('search-target-flash');
  setTimeout(function () { el.classList.remove('search-target-flash'); }, 1800);
}

function scrollToHashTarget(smooth) {
  if (!window.location.hash || window.location.hash.length < 2) return;
  let id;
  try {
    id = decodeURIComponent(window.location.hash.slice(1));
  } catch (e) {
    id = window.location.hash.slice(1);
  }
  const el = id ? document.getElementById(id) : null;
  if (!el) return;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: smooth && !reduced ? 'smooth' : 'auto', block: 'start' });
  flashTargetHeading(el);
}

/**
 * Assign deterministic IDs to every lesson h2/h3 inside .main-content so
 * Quick Search deep links and bookmarks always resolve reliably.
 */
function initHeadingAnchors() {
  const main = document.querySelector('.main-content');
  if (!main) return;

  const usedIds = new Set();
  document.querySelectorAll('[id]').forEach(function (el) {
    if (el.id) usedIds.add(el.id);
  });

  main.querySelectorAll('h2, h3').forEach(function (heading) {
    if (heading.closest('.wv, .code-editor, .live-preview-wrapper')) return;
    if (heading.id) return;
    const text = (heading.textContent || '').trim();
    if (!text) return;
    const base = slugifyHeading(text);
    let id = base;
    let n = 2;
    while (usedIds.has(id)) {
      id = base + '-' + (n++);
    }
    heading.id = id;
    usedIds.add(id);
  });

  if (window.location.hash) {
    requestAnimationFrame(function () { scrollToHashTarget(false); });
  }
  window.addEventListener('hashchange', function () { scrollToHashTarget(true); });
}

/**
 * Track recently visited lessons in localStorage for Quick Search empty state.
 */
function recordRecentLesson() {
  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;
  const file = window.location.pathname.split('/').pop();
  if (!file || !file.endsWith('.html')) return;
  const title = sidebar.dataset.currentTitle || document.title;
  const KEY = 'frontend-academy:recent-lessons';
  try {
    const prev = JSON.parse(localStorage.getItem(KEY) || '[]');
    const list = Array.isArray(prev) ? prev.filter(function (x) { return x && x.h !== file; }) : [];
    list.unshift({ h: file, t: title });
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 6)));
  } catch (e) { /* storage disabled */ }
}

/**
 * Load the Command Palette Quick Search module across all course pages.
 */
function initQuickSearch() {
  if (document.querySelector('script[data-fa-search]')) return;
  // Early click capture in case user clicks search trigger before search.js loads
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-search-open]') && !window.FaSearch) {
      window.FA_SEARCH_PENDING = true;
    }
  });
  const s = document.createElement('script');
  s.src = FA_ASSETS_BASE + 'search.js';
  s.defer = true;
  s.setAttribute('data-fa-search', '1');
  document.body.appendChild(s);
}

/**
 * Initialize smooth scrolling for anchor links
 * Provides smooth scroll behavior when clicking internal page anchors
 */
function initSmoothScroll() {
  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      const hash = this.getAttribute('href');
      const targetId = decodeURIComponent(hash.substring(1));
      const targetElement = targetId ? document.getElementById(targetId) : null;

      // Only take over when there is a real target; otherwise let the
      // browser handle the link normally (e.g. demo links like "#lvha").
      if (!targetElement) return;

      e.preventDefault();
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });

      // Keep the URL in sync so the section can be bookmarked/shared
      if (history.pushState) {
        history.pushState(null, '', hash);
      }
    });
  });
}

/**
 * Initialize code editor style for all code blocks
 * Transforms simple <pre><code> blocks into styled code editor with line numbers
 */
function initCodeEditor() {
  const codeBlocks = document.querySelectorAll("pre code");

  codeBlocks.forEach((codeBlock) => {
    const pre = codeBlock.parentElement;

    // Skip if already transformed or no parent
    if (!pre || pre.closest(".code-editor")) return;

    // Skip code blocks inside demo sections (they have special formatting)
    if (pre.closest(".demo-section")) return;

    // Get code content
    const codeText = codeBlock.textContent;

    // Skip empty code blocks
    if (!codeText || codeText.trim().length === 0) return;

    // Detect language from class name (e.g., language-javascript)
    const languageClass = codeBlock.className.match(/language-(\w+)/);
    const language = languageClass
      ? languageClass[1]
      : detectLanguage(codeText);
    // class="no-run" hides the Run button for fragments that can't run alone
    const runnable = !codeBlock.classList.contains("no-run") && isRunnable(language, codeText);

    // Get line count
    const lines = codeText.trim().split("\n");
    const lineCount = lines.length;

    // Create code editor wrapper
    const editorWrapper = document.createElement("div");
    editorWrapper.className = "code-editor";
    editorWrapper.dataset.language = language;

    // Create header with filename and controls
    const header = document.createElement("div");
    header.className = "code-editor-header";

    // Left side: dots and filename
    const headerLeft = document.createElement("div");
    headerLeft.style.display = "flex";
    headerLeft.style.alignItems = "center";
    headerLeft.style.gap = "1rem";

    // macOS-style dots
    const dots = document.createElement("div");
    dots.className = "code-editor-dots";
    dots.innerHTML = `
      <span class="code-editor-dot red"></span>
      <span class="code-editor-dot yellow"></span>
      <span class="code-editor-dot green"></span>
    `;

    // File title
    const title = document.createElement("div");
    title.className = "code-editor-title";
    title.innerHTML = `<fa-icon name="file"></fa-icon> <span>${getFileName(language)}</span>`;

    headerLeft.appendChild(dots);
    headerLeft.appendChild(title);

    // Right side: copy button
    const actions = document.createElement("div");
    actions.className = "code-editor-actions";

    const copyBtn = document.createElement("button");
    copyBtn.className = "code-copy-btn";
    copyBtn.innerHTML = '<fa-icon name="copy"></fa-icon> Copy';

    const runCode = document.createElement("button");
    runCode.className = "run-code-btn";
    runCode.innerHTML = '<fa-icon name="play"></fa-icon> Run';
    if (!runnable) {
      runCode.style.display = "none";
    }

    actions.appendChild(copyBtn);
    actions.appendChild(runCode);

    header.appendChild(headerLeft);
    header.appendChild(actions);

    // Create body with line numbers and code
    const body = document.createElement("div");
    body.className = "code-editor-body";

    const codeWithLines = document.createElement("div");
    codeWithLines.className = "code-with-lines";

    // Create line numbers container
    const lineNumbers = document.createElement("div");
    lineNumbers.className = "line-numbers";
    
    // Function to reliably update line numbers
    const updateLineNumbers = (text) => {
      const count = (text.match(/\n/g) || []).length + 1;
      lineNumbers.innerHTML = "";
      for (let i = 1; i <= count; i++) {
        const lineNum = document.createElement("span");
        lineNum.textContent = i;
        lineNumbers.appendChild(lineNum);
      }
    };
    updateLineNumbers(codeText);

    // Visual Engine: Textarea Overlay
    const editorContainer = document.createElement("div");
    editorContainer.style.position = "relative";
    editorContainer.style.flexGrow = "1";
    editorContainer.style.display = "flex";

    const textarea = document.createElement("textarea");
    textarea.className = "code-editor-textarea";
    textarea.value = codeText;
    textarea.spellcheck = false;
    textarea.setAttribute("autocapitalize", "off");
    textarea.setAttribute("autocomplete", "off");
    textarea.setAttribute("aria-label", `Editable ${language} code`);
    // Font, line-height, padding and tab-size live in style.css
    // (.code-editor-textarea / .code-editor-pre) so the textarea, the
    // highlighted <pre> and the line numbers share ONE set of metrics.

    const newPre = document.createElement("pre");
    newPre.className = `language-${language} code-editor-pre`;

    const newCode = document.createElement("code");
    newCode.className = `language-${language}`;

    // Apply keydown override for Tab
    textarea.addEventListener('keydown', function(e) {
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = this.selectionStart;
        const end = this.selectionEnd;
        this.value = this.value.substring(0, start) + "  " + this.value.substring(end);
        this.selectionStart = this.selectionEnd = start + 2;
        this.dispatchEvent(new Event('input'));
      }
    });

    // Sync input to code block
    textarea.addEventListener('input', function() {
      newCode.textContent = this.value;
      highlight(newCode);
      updateLineNumbers(this.value);
    });

    // Sync scroll
    textarea.addEventListener('scroll', function() {
      newPre.scrollTop = this.scrollTop;
      newPre.scrollLeft = this.scrollLeft;
    });

    // Initial highlight deployment
    newCode.textContent = codeText;
    highlight(newCode);

    newPre.appendChild(newCode);
    editorContainer.appendChild(newPre);
    editorContainer.appendChild(textarea);

    codeWithLines.appendChild(lineNumbers);
    codeWithLines.appendChild(editorContainer);

    body.appendChild(codeWithLines);

    // Create inline console
    const consoleDiv = document.createElement("div");
    consoleDiv.className = "inline-console";
    consoleDiv.style.display = "none";
    
    const consoleHeader = document.createElement("div");
    consoleHeader.className = "inline-console-header";
    const outputLabel = (language === "html" || language === "markup")
      ? '<fa-icon name="monitor"></fa-icon> HTML Preview'
      : '<fa-icon name="monitor"></fa-icon> Console Output';
    consoleHeader.innerHTML = `
      <span class="console-output-label">${outputLabel}</span>
      <button class="clear-console-btn" title="Clear Output">⊘ Clear</button>
    `;
    
    const consoleBody = document.createElement("div");
    consoleBody.className = "inline-console-body";
    
    const previewBody = document.createElement("div");
    previewBody.className = "inline-preview-body";
    previewBody.style.display = "none";
    
    consoleDiv.appendChild(consoleHeader);
    consoleDiv.appendChild(previewBody);
    consoleDiv.appendChild(consoleBody);

    // Assemble unified blocks
    editorWrapper.appendChild(header);
    editorWrapper.appendChild(body);
    editorWrapper.appendChild(consoleDiv);

    // Replace original layout injection
    const parent = pre.parentNode;
    if (parent) {
      parent.replaceChild(editorWrapper, pre);
    }
  });
}

/**
 * Consolidated Event Delegation for Editor Buttons (Copy, Run, Clear)
 */
function initEditorEvents() {
  if (document._editorEventsInitialized) return;
  document._editorEventsInitialized = true;

  document.addEventListener("click", function (e) {
    // 1. Copy Button
    const copyBtn = e.target.closest(".code-copy-btn");
    if (copyBtn) {
      const editor = copyBtn.closest(".code-editor");
      if (!editor) return;
      const codeElement = editor.querySelector("code");
      if (!codeElement) return;

      const code = codeElement.textContent; // Fetch raw plain text string directly

      const showCopied = () => {
        copyBtn.innerHTML = '<fa-icon name="check"></fa-icon> Copied!';
        copyBtn.classList.add("copied");
        setTimeout(() => {
          copyBtn.innerHTML = '<fa-icon name="copy"></fa-icon> Copy';
          copyBtn.classList.remove("copied");
        }, 2000);
      };

      const showFailed = () => {
        copyBtn.innerHTML = '<fa-icon name="warn"></fa-icon> Failed';
        setTimeout(() => { copyBtn.innerHTML = '<fa-icon name="copy"></fa-icon> Copy'; }, 2000);
      };

      // Prefer modern Clipboard API, but it requires a secure context
      // (HTTPS or localhost). On file:// or http://, fall back to a
      // textarea + execCommand('copy') trick.
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(code).then(showCopied).catch(() => {
          fallbackCopy(code) ? showCopied() : showFailed();
        });
      } else {
        fallbackCopy(code) ? showCopied() : showFailed();
      }
      return;
    }

    // 2. Run Button
    const runBtn = e.target.closest(".run-code-btn");
    if (runBtn) {
      const wrapper = runBtn.closest(".code-editor");
      if (!wrapper) return;
      
      const codeElement = wrapper.querySelector("code");
      const targetConsoleBody = wrapper.querySelector(".inline-console-body");
      const previewBody = wrapper.querySelector(".inline-preview-body");
      const consoleWrapper = wrapper.querySelector(".inline-console");
      const language = wrapper.dataset.language;

      if (consoleWrapper) consoleWrapper.style.display = "block";
      
      // Update output label dynamically based on language when running
      const outputLabelEl = consoleWrapper.querySelector(".console-output-label");

      // The 'Gold' Rule: Exclusively use textarea.value or textContent preventing metadata structural pollution natively
      const textarea = wrapper.querySelector("textarea");
      const rawCode = textarea ? textarea.value : codeElement.textContent; 

      if (language === "jsx") {
        // React: render the component in the preview, keep the console
        // visible too (console.log and React's own warnings show up there)
        if (outputLabelEl) outputLabelEl.innerHTML = '<fa-icon name="atom"></fa-icon> React Preview';
        targetConsoleBody.style.display = "block";
        previewBody.style.display = "block";
        executeCode("", targetConsoleBody, buildReactPreview(rawCode), previewBody, true);
      } else if (language === "html" || language === "markup") {
        if (outputLabelEl) outputLabelEl.innerHTML = '<fa-icon name="monitor"></fa-icon> HTML Preview';
        // Pure markup needs no console; a page with a <script> may log (e.g. on click)
        targetConsoleBody.style.display = /<script\b/i.test(rawCode) ? "block" : "none";
        previewBody.style.display = "block";
        executeCode("", targetConsoleBody, rawCode, previewBody, true);
      } else {
        if (outputLabelEl) outputLabelEl.innerHTML = '<fa-icon name="monitor"></fa-icon> Console Output';
        targetConsoleBody.style.display = "block";

        // Run the user's JS as-is. The iframe sandbox is isolation enough —
        // we must NOT strip "HTML-like" substrings because they are valid JS:
        // JSX, template literals ( `<div>${x}</div>` ), and strings like
        // str.split("<div>") all legitimately contain '<tag>' patterns.
        const cleanCode = rawCode;

        // Scan for DOM interactivity indicators to conditionally render visual iframe preview dynamically
        const needsDOM = /document\.|getElementById|querySelector|addEventListener|window\.|canvas|ctx/i.test(cleanCode);
        
        let htmlContent = "";
        if (needsDOM) {
          // Use the HTML block that belongs to THIS example (same .code-example box,
          // written before the JS). Never borrow markup from an unrelated example
          // further up the page: it made demos act on the wrong elements.
          const box = wrapper.closest(".code-example");
          const boxEditors = box ? Array.from(box.querySelectorAll(".code-editor")) : [];
          const currentIndex = boxEditors.indexOf(wrapper);

          for (let i = currentIndex - 1; i >= 0; i--) {
            const checkLang = boxEditors[i].dataset.language;
            if (checkLang === "html" || checkLang === "markup") {
              const htmlTextarea = boxEditors[i].querySelector("textarea");
              htmlContent = htmlTextarea ? htmlTextarea.value : boxEditors[i].querySelector("code").textContent;
              break;
            }
          }
          if (outputLabelEl) outputLabelEl.innerHTML = '<fa-icon name="monitor"></fa-icon> DOM Preview';
          previewBody.style.display = "block";
        }
        
        executeCode(cleanCode, targetConsoleBody, htmlContent, previewBody, needsDOM);
      }
      return;
    }

    // 3. Clear Console Button
    const clearBtn = e.target.closest(".clear-console-btn");
    if (clearBtn) {
      const wrapper = clearBtn.closest(".code-editor");
      if (!wrapper) return;
      const consoleBody = wrapper.querySelector(".inline-console-body");
      const previewBody = wrapper.querySelector(".inline-preview-body");
      const consoleWrapper = wrapper.querySelector(".inline-console");
      
      if (consoleBody) consoleBody.innerHTML = '';
      if (previewBody) {
        previewBody.innerHTML = '';
        previewBody.style.display = 'none';
      }
      if (consoleWrapper) consoleWrapper.style.display = 'none';
      return;
    }
  });
}

/**
 * Highlight a <code> element with Prism if Prism is available.
 * Pages that forget to load Prism still get a working (plain) editor.
 * @param {HTMLElement} codeElement
 */
function highlight(codeElement) {
  if (window.Prism && typeof window.Prism.highlightElement === "function") {
    window.Prism.highlightElement(codeElement);
  }
}

/**
 * Format any value for the inline console, in the same style the lessons use
 * in their "// output" comments (Node/DevTools style):
 *   { name: 'Alice', age: 25 }   [1, 2, 3, empty × 2]   Map(1) { 'a' => 1 }
 *   <div id="main">Content</div>  User { name: 'Bob' }
 * Works with values created inside the sandbox iframe, so it never relies
 * on `instanceof` (which fails across realms).
 * @param {*} value
 * @param {boolean} pretty - allow multi-line output for large objects
 *                           (used for single-argument logs)
 * @returns {string}
 */
function formatConsoleValue(value, pretty) {
  // Top-level strings print as-is (no quotes), like console.log does
  if (typeof value === "string") return value;
  return inspectValue(value, pretty ? 0 : Infinity, new Set(), 0);
}

const INSPECT_MAX_DEPTH = 4;
const INSPECT_MAX_ITEMS = 100;
const INSPECT_LINE_WIDTH = 72;

function inspectValue(value, indentLevel, seen, depth) {
  const tag = Object.prototype.toString.call(value);

  if (value === null) return "null";
  if (value === undefined) return "undefined";
  if (typeof value === "string") return `'${value.replace(/\n/g, "\\n")}'`;
  if (typeof value === "number") return Object.is(value, -0) ? "-0" : String(value);
  if (typeof value === "bigint") return `${value}n`;
  if (typeof value === "symbol") return value.toString();
  if (typeof value === "boolean") return String(value);
  if (typeof value === "function") {
    const isClass = /^class\b/.test(Function.prototype.toString.call(value));
    return isClass ? `[class ${value.name || "(anonymous)"}]` : `ƒ ${value.name || "anonymous"}()`;
  }

  // DOM nodes: show the markup like DevTools does
  if (typeof value.nodeType === "number" && typeof value.nodeName === "string") {
    if (value.nodeType === 1) {
      const html = value.outerHTML;
      if (html.length <= 120) return html;
      const open = html.slice(0, html.indexOf(">") + 1);
      return `${open}…</${value.nodeName.toLowerCase()}>`;
    }
    if (value.nodeType === 3) return `"${value.textContent}"`;
    return value.nodeName;
  }

  if (tag === "[object Error]") return value.stack && depth === 0 ? `${value.name}: ${value.message}` : `[${value.name}: ${value.message}]`;
  if (tag === "[object Date]") return isNaN(value) ? "Invalid Date" : value.toISOString();
  if (tag === "[object RegExp]") return String(value);
  if (tag === "[object Promise]") return "Promise { <pending> }";

  if (seen.has(value)) return "[Circular]";
  if (depth >= INSPECT_MAX_DEPTH) return tag === "[object Array]" ? "[Array]" : "[Object]";
  seen.add(value);

  const child = (v) => inspectValue(v, indentLevel === Infinity ? Infinity : indentLevel + 1, seen, depth + 1);
  let prefix = "";
  let open = "{";
  let close = "}";
  const parts = [];

  try {
    if (tag === "[object Array]") {
      open = "["; close = "]";
      let holes = 0;
      const flushHoles = () => { if (holes) { parts.push(`empty × ${holes}`); holes = 0; } };
      for (let i = 0; i < value.length && parts.length < INSPECT_MAX_ITEMS; i++) {
        if (!(i in value)) { holes++; continue; }
        flushHoles();
        parts.push(child(value[i]));
      }
      flushHoles();
      if (value.length > INSPECT_MAX_ITEMS) parts.push(`… ${value.length - INSPECT_MAX_ITEMS} more items`);
      if (parts.length === 0) return "[]";
    } else if (tag === "[object Map]") {
      prefix = `Map(${value.size}) `;
      for (const [k, v] of value) parts.push(`${child(k)} => ${child(v)}`);
    } else if (tag === "[object Set]") {
      prefix = `Set(${value.size}) `;
      for (const v of value) parts.push(child(v));
    } else {
      const proto = Object.getPrototypeOf(value);
      const ctorName = proto && proto.constructor && proto.constructor.name;
      if (proto === null) prefix = "[Object: null prototype] ";
      else if (ctorName && ctorName !== "Object") prefix = `${ctorName} `;
      for (const key of Object.keys(value)) {
        const safeKey = /^[A-Za-z_$][\w$]*$/.test(key) ? key : `'${key}'`;
        parts.push(`${safeKey}: ${child(value[key])}`);
      }
    }
  } finally {
    seen.delete(value);
  }

  if (parts.length === 0) return `${prefix}${open}${close}`;

  const singleLine = open === "["
    ? `${prefix}[${parts.join(", ")}]`
    : `${prefix}${open} ${parts.join(", ")} ${close}`;
  if (indentLevel === Infinity || (singleLine.length <= INSPECT_LINE_WIDTH && !singleLine.includes("\n"))) {
    return singleLine;
  }
  const pad = "  ".repeat(indentLevel + 1);
  const endPad = "  ".repeat(indentLevel);

  // Long arrays of short values: pack several per line (like Node does)
  // instead of one value per line.
  if (open === "[" && parts.every((p) => p.length <= 16 && !p.includes("\n"))) {
    const lines = [];
    let current = "";
    for (const p of parts) {
      const piece = current ? `${current}, ${p}` : p;
      if (piece.length + pad.length > INSPECT_LINE_WIDTH && current) {
        lines.push(current);
        current = p;
      } else {
        current = piece;
      }
    }
    if (current) lines.push(current);
    return `${prefix}[\n${lines.map((l) => pad + l).join(",\n")}\n${endPad}]`;
  }

  return `${prefix}${open}\n${parts.map((p) => pad + p).join(",\n")}\n${endPad}${close}`;
}

/**
 * Lesson snippets often select elements that only exist in the reader's
 * imagination (`document.querySelector('.box')`, `getElementById('myForm')`…).
 * Without them every DOM example fails with "Cannot read properties of null".
 * This finds the simple selectors a snippet uses and creates a matching
 * placeholder element in the sandbox for each one that doesn't exist yet.
 * @param {Document} doc - the sandbox iframe's document
 * @param {string} code - the snippet's source
 */
function ensureReferencedElements(doc, code) {
  const selectors = [];
  for (const m of code.matchAll(/getElementById\(\s*['"]([\w-]+)['"]\s*\)/g)) {
    selectors.push({ selector: `#${m[1]}`, all: false });
  }
  for (const m of code.matchAll(/(\w+)\.querySelector(All)?\(\s*['"]([^'"]+)['"]\s*\)/g)) {
    // `parent.querySelector('.x')` (not `document.`) means .x must live INSIDE
    // another element, e.g. an existing child of a container
    selectors.push({ selector: m[3].trim(), all: Boolean(m[2]), nested: m[1] !== "document" });
  }
  for (const m of code.matchAll(/getElementsByClassName\(\s*['"]([\w-]+)['"]\s*\)/g)) {
    selectors.push({ selector: `.${m[1]}`, all: true });
  }

  const area = doc.createElement("div");
  area.className = "auto-elements";

  const guessTag = (name) => {
    const n = name.toLowerCase();
    if (/form/.test(n)) return "form";
    if (/input|search|field|email|password|username/.test(n)) return "input";
    if (/btn|button/.test(n)) return "button";
    if (/canvas/.test(n)) return "canvas";
    if (/list|todos?$|items$|menu$/.test(n)) return "ul";
    if (/item$|todo-?item|menu-item/.test(n)) return "li";
    if (/img|image|photo/.test(n)) return "img";
    if (/link/.test(n)) return "a";
    return "div";
  };

  const build = (selector) => {
    // Only simple selectors: tag, #id, .class and combinations like div.active
    const m = selector.match(/^([a-zA-Z][\w-]*)?((?:[#.][\w-]+)*)$/);
    if (!m) return null;
    const ids = [...m[2].matchAll(/#([\w-]+)/g)].map((x) => x[1]);
    const classes = [...m[2].matchAll(/\.([\w-]+)/g)].map((x) => x[1]);
    const name = ids[0] || classes[0] || m[1] || "div";
    const tagName = m[1] || guessTag(name);
    const el = doc.createElement(tagName);
    if (ids[0]) el.id = ids[0];
    if (classes.length) el.className = classes.join(" ");

    switch (tagName) {
      case "input":
        el.placeholder = name;
        break;
      case "img":
        el.alt = "Example image";
        el.width = 120;
        el.height = 80;
        el.src = "data:image/svg+xml," + encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80"><rect width="120" height="80" fill="#6366F1"/><text x="60" y="45" font-size="14" text-anchor="middle" fill="#fff">image</text></svg>'
        );
        break;
      case "form": {
        const input = doc.createElement("input");
        input.name = "name";
        input.placeholder = "Type something";
        const submit = doc.createElement("button");
        submit.type = "submit";
        submit.textContent = "Submit";
        el.append(input, " ", submit);
        break;
      }
      case "canvas":
        el.width = 400;
        el.height = 200;
        el.style.border = "1px solid #E2E8F0";
        break;
      case "ul":
      case "ol":
        for (let i = 1; i <= 3; i++) {
          const li = doc.createElement("li");
          li.textContent = `Item ${i}`;
          el.appendChild(li);
        }
        break;
      case "a":
        el.href = "#";
        el.textContent = name;
        break;
      default:
        el.textContent = name;
        if (tagName === "div") {
          el.style.cssText = "padding:8px 12px;margin:6px 0;border:1px dashed #CBD5E1;border-radius:6px;";
        }
    }
    return el;
  };

  for (const { selector, all, nested } of selectors) {
    let found = null;
    try { found = doc.querySelector(selector); } catch (e) { continue; } // invalid selector
    if (found) continue;
    // Nested lookups go inside the first container-like element we created
    const host = (nested && [...area.children].find((c) => c.tagName === "DIV" || c.tagName === "UL")) || area;
    const count = all ? 3 : 1; // querySelectorAll examples need a few matches
    for (let i = 0; i < count; i++) {
      const el = build(selector);
      if (!el) break;
      if (all && el.textContent && !el.children.length) el.textContent += ` ${i + 1}`;
      host.appendChild(el);
    }
  }

  if (area.childNodes.length) doc.body.appendChild(area);
}

/**
 * Rewrite user code so every `for`, `while` and `do` loop calls a guard
 * (`__lp(id)`) on each iteration. If one loop keeps running for longer than
 * the limit, the guard breaks out of it instead of freezing the tab.
 *
 * A timer can't do this: the sandbox iframe shares the page's main thread,
 * so a synchronous `while (true) {}` would block any setTimeout from firing.
 *
 * The scanner skips strings, template literals, comments and regex literals
 * so it never touches loop keywords that appear inside them.
 * @param {string} code
 * @returns {string}
 */
function instrumentLoops(code) {
  const n = code.length;
  let out = "";
  let i = 0;
  let loopId = 0;
  let last = ""; // last significant (non-space) char/token class, for regex detection

  const isIdStart = (c) => /[A-Za-z_$]/.test(c);
  const isIdChar = (c) => /[\w$]/.test(c);
  const skipWs = (k) => {
    while (k < n) {
      if (/\s/.test(code[k])) { k++; continue; }
      if (code[k] === "/" && code[k + 1] === "/") { const e = code.indexOf("\n", k); k = e === -1 ? n : e; continue; }
      if (code[k] === "/" && code[k + 1] === "*") { const e = code.indexOf("*/", k + 2); k = e === -1 ? n : e + 2; continue; }
      break;
    }
    return k;
  };

  // Returns index just past the end of the string/template starting at k
  function skipString(k) {
    const quote = code[k];
    k++;
    while (k < n) {
      const c = code[k];
      if (c === "\\") { k += 2; continue; }
      if (c === quote) return k + 1;
      if (quote === "`" && c === "$" && code[k + 1] === "{") {
        k = skipBalanced(k + 1, "{", "}");
        continue;
      }
      if (quote !== "`" && c === "\n") return k; // unterminated string
      k++;
    }
    return n;
  }

  // Returns index just past the end of the regex literal starting at k
  function skipRegex(k) {
    k++;
    let inClass = false;
    while (k < n) {
      const c = code[k];
      if (c === "\\") { k += 2; continue; }
      if (c === "\n") return k;
      if (c === "[") inClass = true;
      else if (c === "]") inClass = false;
      else if (c === "/" && !inClass) {
        k++;
        while (k < n && /[a-z]/i.test(code[k])) k++;
        return k;
      }
      k++;
    }
    return n;
  }

  // k points at `open`; returns index just past the matching `close` (or -1)
  function skipBalanced(k, open, close) {
    let depth = 0;
    while (k < n) {
      const c = code[k];
      if (c === '"' || c === "'" || c === "`") { k = skipString(k); continue; }
      if (c === "/" && code[k + 1] === "/") { const e = code.indexOf("\n", k); k = e === -1 ? n : e; continue; }
      if (c === "/" && code[k + 1] === "*") { const e = code.indexOf("*/", k + 2); k = e === -1 ? n : e + 2; continue; }
      if (c === open) depth++;
      else if (c === close) {
        depth--;
        if (depth === 0) return k + 1;
      }
      k++;
    }
    return -1;
  }

  // Find top-level ';' positions inside a for(...) header slice [start, end)
  function findForSemis(start, end) {
    const semis = [];
    let k = start;
    let pDepth = 0, bDepth = 0, cDepth = 0;
    let prev = "";
    while (k < end) {
      const ch = code[k];
      if (ch === "/" && code[k + 1] === "/") { const e = code.indexOf("\n", k); k = e === -1 || e > end ? end : e; continue; }
      if (ch === "/" && code[k + 1] === "*") { const e = code.indexOf("*/", k + 2); k = e === -1 || e + 2 > end ? end : e + 2; continue; }
      if (ch === '"' || ch === "'" || ch === "`") { k = skipString(k); prev = "v"; continue; }
      if (ch === "/" && (prev === "" || "(,=:[!&|?{};+-*%<>~^".includes(prev))) { k = skipRegex(k); prev = "v"; continue; }
      if (ch === "(") pDepth++;
      else if (ch === ")") pDepth--;
      else if (ch === "[") bDepth++;
      else if (ch === "]") bDepth--;
      else if (ch === "{") cDepth++;
      else if (ch === "}") cDepth--;
      else if (ch === ";" && pDepth === 0 && bDepth === 0 && cDepth === 0) semis.push(k);
      if (!/\s/.test(ch)) prev = ch;
      k++;
    }
    return semis;
  }

  const guard = () => `if(__lp(${loopId++}))break;`;

  while (i < n) {
    const c = code[i];
    const next = code[i + 1];

    if (c === "/" && next === "/") {
      const e = code.indexOf("\n", i);
      const j = e === -1 ? n : e;
      out += code.slice(i, j); i = j; continue;
    }
    if (c === "/" && next === "*") {
      const e = code.indexOf("*/", i + 2);
      const j = e === -1 ? n : e + 2;
      out += code.slice(i, j); i = j; continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      const j = skipString(i);
      out += code.slice(i, j); i = j; last = "v"; continue;
    }
    if (c === "/" && (last === "" || "(,=:[!&|?{};+-*%<>~^".includes(last))) {
      const j = skipRegex(i);
      out += code.slice(i, j); i = j; last = "v"; continue;
    }

    if (isIdStart(c)) {
      let j = i;
      while (j < n && isIdChar(code[j])) j++;
      const word = code.slice(i, j);
      const isProperty = last === ".";

      if (!isProperty && (word === "for" || word === "while")) {
        let k = skipWs(j);
        if (word === "for" && code.startsWith("await", k)) k = skipWs(k + 5);
        if (code[k] === "(") {
          const afterParen = skipBalanced(k, "(", ")");
          if (afterParen !== -1) {
            const b = skipWs(afterParen);
            if (code[b] === "{") {
              out += code.slice(i, b + 1) + guard();
              i = b + 1; last = "{"; continue;
            }
            // Braceless loops (e.g. `while (true);`, `for (;;) x++;`, `do x++; while (true);`):
            // inject the guard into the loop header condition so single-statement
            // bodies, nested loops, ASI and `do...while` tails all stay valid JS.
            if (word === "while") {
              const cond = code.slice(k + 1, afterParen - 1);
              if (cond.trim()) {
                out += code.slice(i, k + 1) + `!__lp(${loopId++})&&(${cond}))`;
                i = afterParen; last = ")"; continue;
              }
            } else {
              const semis = findForSemis(k + 1, afterParen - 1);
              if (semis.length === 2) {
                const init = code.slice(k + 1, semis[0]);
                const cond = code.slice(semis[0] + 1, semis[1]);
                const step = code.slice(semis[1] + 1, afterParen - 1);
                const guardedCond = cond.trim()
                  ? `!__lp(${loopId++})&&(${cond})`
                  : `!__lp(${loopId++})`;
                out += code.slice(i, k + 1) + init + ";" + guardedCond + ";" + step + ")";
                i = afterParen; last = ")"; continue;
              }
            }
          }
        }
      } else if (!isProperty && word === "do") {
        const b = skipWs(j);
        if (code[b] === "{") {
          out += code.slice(i, b + 1) + guard();
          i = b + 1; last = "{"; continue;
        }
      }

      out += word;
      i = j;
      // After these keywords an expression (possibly a regex) can follow
      last = /^(return|typeof|instanceof|in|of|new|delete|void|throw|case|do|else|yield|await)$/.test(word) ? "(" : "v";
      continue;
    }

    out += c;
    if (!/\s/.test(c)) last = c;
    i++;
  }

  return out;
}

/**
 * Execute code in an isolated iframe and output to a specific inline console
 * @param {string} codeText - The raw JavaScript code to execute
 * @param {HTMLElement} targetConsole - The target container for console output logs
 * @param {string} htmlContent - Optional HTML content to mount inside the iframe preview
 * @param {HTMLElement} previewBody - The target container for HTML preview rendering
 * @param {boolean} showPreview - Dictates whether the iframe sandbox should be visible in the UI
 */
const PREVIEW_MAX_HEIGHT = 640;

function executeCode(codeText, targetConsole, htmlContent = "", previewBody = null, showPreview = false) {
  if (!targetConsole) return;

  // Clear the target console body before running
  targetConsole.innerHTML = "";
  if (previewBody) previewBody.innerHTML = "";

  const appendLine = (text, type) => {
    // Real output replaces the "ran without output" hint (async code can
    // print after the hint appeared, e.g. from a timer or a fetch)
    if (type !== "info") targetConsole.querySelectorAll(".log-hint").forEach((h) => h.remove());
    const line = document.createElement("div");
    line.className = `log-entry log-${type}`;
    line.textContent = "❯ " + text;
    targetConsole.appendChild(line);
    targetConsole.scrollTop = targetConsole.scrollHeight;
  };

  const formatArgs = (args) => {
    if (args.length === 0) return "";
    // printf-style placeholders, as in console.log('%s items', 3).
    // React uses these for its warnings ("…unique "key" prop.%s%s See…").
    if (typeof args[0] === "string" && /%[sdifoOc]/.test(args[0]) && args.length > 1) {
      const rest = args.slice(1);
      const head = args[0].replace(/%([sdifoOc])/g, (match, type) => {
        if (rest.length === 0) return match;
        const value = rest.shift();
        if (type === "c") return ""; // CSS styling: not supported here
        if (type === "d" || type === "i") return String(parseInt(value, 10));
        if (type === "f") return String(parseFloat(value));
        return typeof value === "string" ? value : formatConsoleValue(value, false);
      });
      args = [head, ...rest];
      if (args.length === 1) return head;
    }
    if (args.length === 1) return formatConsoleValue(args[0], true);
    return args.map((a) => formatConsoleValue(a, false)).join(" ");
  };

  const renderTable = (data) => {
    if (data === null || typeof data !== "object") {
      appendLine(formatConsoleValue(data, true), "log");
      return;
    }
    const rows = Object.keys(data);
    const columns = [];
    let hasPrimitiveValues = false;
    rows.forEach((key) => {
      const row = data[key];
      if (row !== null && typeof row === "object") {
        Object.keys(row).forEach((col) => { if (!columns.includes(col)) columns.push(col); });
      } else {
        hasPrimitiveValues = true;
      }
    });

    const table = document.createElement("table");
    table.className = "log-table";
    const headRow = table.insertRow();
    ["(index)", ...columns, ...(hasPrimitiveValues ? ["Value"] : [])].forEach((h) => {
      const th = document.createElement("th");
      th.textContent = h;
      headRow.appendChild(th);
    });
    rows.forEach((key) => {
      const row = data[key];
      const tr = table.insertRow();
      tr.insertCell().textContent = key;
      const isObj = row !== null && typeof row === "object";
      columns.forEach((col) => {
        tr.insertCell().textContent = isObj && col in row ? formatConsoleValue(row[col], false) : "";
      });
      if (hasPrimitiveValues) tr.insertCell().textContent = isObj ? "" : formatConsoleValue(row, false);
    });

    const wrapper = document.createElement("div");
    wrapper.className = "log-entry log-log";
    wrapper.appendChild(table);
    targetConsole.appendChild(wrapper);
  };

  // Bridge object the iframe's console forwards to
  const bridge = {
    log: (args) => appendLine(formatArgs(args), "log"),
    info: (args) => appendLine(formatArgs(args), "log"),
    warn: (args) => appendLine(formatArgs(args), "warn"),
    error: (args) => appendLine(formatArgs(args), "error"),
    table: (data) => renderTable(data),
    clear: () => {
      targetConsole.innerHTML = "";
      appendLine("Console was cleared", "log");
    },
  };

  try {
    if (previewBody) {
      previewBody.style.display = showPreview ? "block" : "none";
    }

    const iframe = document.createElement("iframe");
    iframe.style.width = "100%";
    iframe.style.border = "none";
    iframe.style.background = "#ffffff";
    iframe.style.minHeight = showPreview ? "200px" : "0px";
    iframe.style.display = showPreview ? "block" : "none";
    iframe.title = "Code output preview";
    // NOTE: allow-same-origin is required so this page can write into the
    // iframe and receive its console output. That means the iframe is NOT a
    // security boundary — it only gives each run a fresh global scope.
    // That's fine here because the only code it runs is code the reader
    // typed or chose to run themselves.
    iframe.sandbox = "allow-scripts allow-same-origin allow-modals allow-forms";

    if (previewBody) {
      previewBody.appendChild(iframe);
    } else {
      iframe.style.display = "none";
      document.body.appendChild(iframe);
    }

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(`<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8">
    <style>
      /* Preview defaults live in a cascade layer: ANY style from the example
         (plain CSS, or a framework like Tailwind that uses its own layers)
         overrides them, regardless of specificity. */
      @layer preview-defaults {
      * { box-sizing: border-box; }
      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        padding: 20px;
        margin: 0;
        color: #0F172A;
        line-height: 1.6;
        background: #fff;
      }
      button {
        padding: 8px 16px;
        background: #4F46E5;
        color: #fff;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-size: 14px;
        transition: background 0.2s;
      }
      button:hover { background: #4338CA; }
      input, select, textarea {
        padding: 8px 12px;
        border: 1px solid #CBD5E1;
        border-radius: 6px;
        font-size: 14px;
        font-family: inherit;
      }
      h1,h2,h3,h4 { margin-top: 0; }
      }
    </style>
  </head>
  <body>${htmlContent}</body>
</html>`);
    doc.close();

    // Create placeholder elements for selectors the snippet uses but the
    // preview HTML doesn't contain (so DOM examples don't fail on null).
    // When the example ships its own HTML, that HTML is the truth: a lookup
    // that finds nothing must really return null.
    if (codeText && !htmlContent) ensureReferencedElements(doc, codeText);

    // Canvas lessons write several short snippets that continue the first one
    // and use `canvas` / `ctx` without declaring them: provide both.
    if (codeText && /\b(?:ctx|canvas)\b/.test(codeText) &&
        !/\b(?:const|let|var)\s+ctx\b/.test(codeText)) {
      let c = doc.querySelector("canvas");
      if (!c) {
        c = doc.createElement("canvas");
        c.id = "myCanvas";
        c.width = 600;
        c.height = 400;
        c.style.cssText = "border:1px solid #E2E8F0;max-width:100%;height:auto;";
        doc.body.appendChild(c);
      }
      if (!/\b(?:const|let|var)\s+canvas\b/.test(codeText)) iframe.contentWindow.canvas = c;
      iframe.contentWindow.ctx = c.getContext("2d");
    }

    iframe.contentWindow._parentConsole = bridge;
    const interceptor = doc.createElement("script");
    interceptor.textContent = `
      (function () {
        var bridge = window._parentConsole;
        var slice = Array.prototype.slice;
        var counts = {};
        var timers = {};
        var groupDepth = 0;
        function indent(args) {
          if (!groupDepth) return args;
          return [new Array(groupDepth + 1).join('  ') + (typeof args[0] === 'string' ? args.shift() : '')].concat(args);
        }
        function fwd(type) {
          return function () { bridge[type](indent(slice.call(arguments))); };
        }
        var customConsole = {
          log: fwd('log'),
          info: fwd('info'),
          debug: fwd('log'),
          dir: fwd('log'),
          trace: fwd('log'),
          warn: fwd('warn'),
          error: fwd('error'),
          table: function (data) { bridge.table(data); },
          clear: function () { bridge.clear(); },
          assert: function (condition) {
            if (!condition) {
              var rest = slice.call(arguments, 1);
              bridge.error(['Assertion failed:'].concat(rest.length ? rest : ['console.assert']));
            }
          },
          count: function (label) {
            label = label === undefined ? 'default' : String(label);
            counts[label] = (counts[label] || 0) + 1;
            bridge.log([label + ': ' + counts[label]]);
          },
          countReset: function (label) { counts[label === undefined ? 'default' : String(label)] = 0; },
          time: function (label) { timers[label === undefined ? 'default' : String(label)] = performance.now(); },
          timeLog: function (label) {
            label = label === undefined ? 'default' : String(label);
            if (label in timers) bridge.log([label + ': ' + (performance.now() - timers[label]).toFixed(3) + ' ms']);
          },
          timeEnd: function (label) {
            label = label === undefined ? 'default' : String(label);
            if (label in timers) {
              bridge.log([label + ': ' + (performance.now() - timers[label]).toFixed(3) + ' ms']);
              delete timers[label];
            }
          },
          group: function () { if (arguments.length) bridge.log(indent(['▾ '].concat(slice.call(arguments)))); groupDepth++; },
          groupCollapsed: function () { if (arguments.length) bridge.log(indent(['▸ '].concat(slice.call(arguments)))); groupDepth++; },
          groupEnd: function () { if (groupDepth > 0) groupDepth--; }
        };
        try {
          Object.defineProperty(window, 'console', { value: customConsole, configurable: true, writable: true });
        } catch (e) {
          window.console = customConsole;
        }

        function describeError(err) {
          if (err && typeof err === 'object' && 'message' in err) {
            return (err.name || 'Error') + ': ' + err.message;
          }
          return 'Uncaught ' + String(err);
        }
        window.__reportError = function (err) {
          bridge.error(['❌ ' + describeError(err)]);
        };

        // Synchronous errors (syntax errors, errors thrown in timers/events)
        window.onerror = function (msg, url, line) {
          bridge.error(['❌ ' + msg + (line ? ' (line ' + (line > 1 ? line - 1 : line) + ')' : '')]);
          return true;
        };
        // Errors from promises nobody handled (e.g. fetch().then(...) throwing)
        window.addEventListener('unhandledrejection', function (event) {
          event.preventDefault();
          window.__reportError(event.reason);
        });

        // Loop guard used by instrumented code (see instrumentLoops in script.js)
        var LOOP_LIMIT_MS = 5000;
        var loops = {};
        var loopReported = false;
        window.__lp = function (id) {
          var now = Date.now();
          var state = loops[id];
          if (!state || now - state.last > 100) {
            state = loops[id] = { start: now, last: now };
          }
          state.last = now;
          if (now - state.start > LOOP_LIMIT_MS) {
            delete loops[id];
            if (!loopReported) {
              loopReported = true;
              bridge.error(['⏱ Loop stopped after ' + (LOOP_LIMIT_MS / 1000) + 's — this looks like an infinite loop. Check the loop condition.']);
            }
            return true;
          }
          return false;
        };
      })();

      // Global Mocks for Educational Async/Fetch Snippets
      window.fetchUser = (id, cb) => { const p = new Promise(r => setTimeout(() => r({ id: id || 1, name: 'John Doe', email: 'john@example.com' }), 500)); if(typeof cb === 'function') p.then(cb); return p; };
      window.fetchPosts = (id, cb) => { const p = new Promise(r => setTimeout(() => r([{ id: 101, title: 'Async JS is fun!', content: '...' }, { id: 102, title: 'Learn Fetch', content: '...' }]), 500)); if(typeof cb === 'function') p.then(cb); return p; };
      window.fetchComments = (id, cb) => { const p = new Promise(r => setTimeout(() => r([{ id: 201, text: 'Great post!' }]), 500)); if(typeof cb === 'function') p.then(cb); return p; };
      window.fetchReplies = (id, cb) => { const p = new Promise(r => setTimeout(() => r([{ id: 301, text: 'Thanks!' }]), 500)); if(typeof cb === 'function') p.then(cb); return p; };
      window.fetchUserData = window.fetchUser;
      window.fetchData = () => new Promise((resolve) => setTimeout(() => resolve({ data: 'Successfully fetched!' }), 500));
      window.promise = new Promise(r => setTimeout(() => r('Data fetched successfully!'), 1000));
      window.getUserId = () => Promise.resolve(1);
      window.userId = 1; // Explicit global for snippets relying on it
      window.fetchOrders = () => Promise.resolve(['Order 1', 'Order 2']);
      window.processOrders = (o) => Promise.resolve('Processed ' + o.length + ' orders');
      window.someAsyncOperation = () => new Promise(r => setTimeout(() => r('Operation Success'), 500));
      window.showLoadingSpinner = () => console.log('UI: Loading Spinner SHOW');
      window.hideLoadingSpinner = () => console.log('UI: Loading Spinner HIDE');
      window.showErrorMessage = (msg) => console.error('UI Error Message:', msg);
      window.processData = (d) => d;
      window.processItem = (i) => Promise.resolve(i);
      window.fetchUserStats = () => Promise.resolve({ views: 100, likes: 20 });
      window.fetchNotifications = () => Promise.resolve(['New login']);
      window.fetchMessages = () => Promise.resolve(['Hello']);
      window.fetchFriends = () => Promise.resolve(['Jane', 'Bob']);
      window.fetchSettings = () => Promise.resolve({ theme: 'dark' });
      window.displayUserProfile = (p) => console.log('UI: Displayed User Profile');
      window.renderDashboard = (d) => console.log('UI: Rendered Dashboard');
      window.updateUI = (s) => console.log('UI State Updated:', JSON.stringify(s));
      window.gtag = (...args) => console.log('[analytics] gtag', ...args); // Google Analytics stand-in

      // Mock API for placeholder URLs used in lessons (api.example.com, /api/...).
      // Those hosts don't exist, so without this every such example fails with
      // "Failed to fetch". Real URLs (e.g. jsonplaceholder) still hit the network.
      (function () {
        var realFetch = window.fetch.bind(window);
        var noticeShown = false;
        var users = [
          { id: 1, name: 'Leanne Graham', email: 'leanne@example.com' },
          { id: 2, name: 'Ervin Howell', email: 'ervin@example.com' },
          { id: 3, name: 'Clementine Bauch', email: 'clementine@example.com' }
        ];
        function isPlaceholder(url) {
          if (url.indexOf('/api/') === 0) return true;
          try {
            var host = new URL(url).hostname;
            return host === 'example.com' || host.slice(-12) === '.example.com';
          } catch (e) { return false; }
        }
        function jsonResponse(data, status) {
          return new Response(JSON.stringify(data), {
            status: status || 200,
            headers: { 'Content-Type': 'application/json' }
          });
        }
        function mockResponse(url, init) {
          var method = ((init && init.method) || 'GET').toUpperCase();
          var path = url.indexOf('/api/') === 0 ? url : new URL(url).pathname + new URL(url).search;
          var parts = path.split('?')[0].split('/').filter(Boolean);
          var last = parts[parts.length - 1];
          var body = null;
          try { body = init && init.body ? JSON.parse(init.body) : null; } catch (e) { body = init.body; }

          // Many lesson snippets call response.json() after DELETE, so answer with JSON
          if (method === 'DELETE') return jsonResponse({});
          if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
            if (last === 'login') return jsonResponse({ token: 'demo-token-123', user: users[0] });
            var saved = Object.assign({ id: Number(last) || 101 }, body || {});
            return jsonResponse(saved, method === 'POST' ? 201 : 200);
          }
          if (last === 'text') return new Response('Hello from the mock API!', { headers: { 'Content-Type': 'text/plain' } });
          if (last === 'image') {
            return new Response('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="#6366F1"/></svg>',
              { headers: { 'Content-Type': 'image/svg+xml' } });
          }
          if (last === 'protected') return jsonResponse({ message: 'Secret data for authorised users' });
          var idx = parts.indexOf('users') !== -1 ? parts.indexOf('users') : parts.indexOf('user');
          if (idx !== -1) {
            var params = new URLSearchParams(path.split('?')[1] || '');
            // Paginated list (?page=2&limit=10): answer { users, total, page }
            if (params.get('page')) {
              var page = Number(params.get('page')) || 1;
              var limit = Number(params.get('limit')) || 10;
              var all = [];
              for (var n = 1; n <= 25; n++) all.push({ id: n, name: 'User ' + n, email: 'user' + n + '@example.com' });
              return jsonResponse({ users: all.slice((page - 1) * limit, page * limit), total: all.length, page: page });
            }
            var id = Number(parts[idx + 1]);
            if (id) return jsonResponse(users.find(function (u) { return u.id === id; }) || { id: id, name: 'User ' + id, email: 'user' + id + '@example.com' });
            var q = new URLSearchParams(path.split('?')[1] || '').get('search');
            return jsonResponse(q ? users.filter(function (u) { return u.name.toLowerCase().indexOf(q.toLowerCase()) !== -1; }) : users);
          }
          return jsonResponse({ message: 'Mock data', items: [1, 2, 3] });
        }
        window.fetch = function (input, init) {
          var url = typeof input === 'string' ? input : (input && input.url) || String(input);
          if (!isPlaceholder(url)) return realFetch(input, init);
          if (!noticeShown) {
            noticeShown = true;
            console.info('ℹ️ ' + url.split('?')[0] + ' is a placeholder address — this preview answers with mock data.');
          }
          return new Promise(function (resolve) {
            setTimeout(function () { resolve(mockResponse(url, init)); }, 300);
          });
        };
      })();
    `;
    doc.head.appendChild(interceptor);

    // Run the code inside an async IIFE so top-level `await` works and each
    // run gets its own scope. Because the function is async, a thrown error
    // becomes a rejected promise (window.onerror never sees it), so we catch
    // it explicitly and report it to the inline console.
    if (codeText && codeText.trim().length > 0) {
      // When the snippet has finished (including its awaits), tell the reader
      // if it printed nothing: an empty console otherwise looks like "Run is broken".
      iframe.contentWindow.__runDone = () => {
        setTimeout(() => {
          if (!iframe.isConnected || targetConsole.querySelector(".log-entry")) return;
          appendLine(showPreview
            ? "Code ran without console output. Interact with the preview above, or add console.log(...) to print values."
            : "Code ran without output. Add console.log(...) to print the values you want to see.", "info");
          const hint = targetConsole.lastElementChild;
          if (hint) hint.classList.add("log-hint");
        }, 2500);
      };

      const userScript = doc.createElement("script");
      userScript.textContent =
        `(async () => {\n${instrumentLoops(codeText)}\n})().catch(function (e) { window.__reportError(e); })` +
        `.then(function () { if (window.__runDone) window.__runDone(); });`;
      doc.body.appendChild(userScript);

      // Keyboard demos (games, shortcuts) listen inside the preview, so the
      // preview needs focus; otherwise the keys scroll the lesson page instead.
      if (showPreview && /\bkey(?:down|up|press)\b/.test(codeText)) {
        setTimeout(() => { if (iframe.isConnected) iframe.contentWindow.focus(); }, 150);
        appendLine("⌨️ Keyboard demo: if the keys don't respond, click inside the preview first.", "info");
      }
    }

    // Auto-resize iframe to fit content after render
    const resizeIframe = () => {
      if (doc && doc.body && showPreview && iframe.isConnected) {
        // Measure the body, not <html>: <html> is at least as tall as the
        // iframe itself, so measuring it would grow the preview on every pass.
        // Capped: a taller page scrolls INSIDE the preview, so demos of
        // scrolling (position: fixed / sticky, scroll events) still work.
        const height = Math.min(doc.body.scrollHeight + 20, PREVIEW_MAX_HEIGHT) + "px";
        if (iframe.style.height !== height) iframe.style.height = height;
      }
    };
    setTimeout(resizeIframe, 100);
    setTimeout(resizeIframe, 500); // second pass for dynamic content
    // Content that appears later (React loading from a CDN, state updates,
    // fetched data) keeps resizing the preview as it changes.
    const FrameResizeObserver = iframe.contentWindow && iframe.contentWindow.ResizeObserver;
    if (showPreview && FrameResizeObserver && doc.body) {
      // Resize on the next frame: resizing inside the callback itself would
      // trigger a "ResizeObserver loop" error in the preview's console.
      new FrameResizeObserver(() => requestAnimationFrame(resizeIframe)).observe(doc.body);
    }
  } catch (err) {
    appendLine(err.message, "error");
  }
}

/**
 * Check whether a string is syntactically valid (non-module) JavaScript.
 * Parsing only — the code is never executed.
 * @param {string} code
 * @returns {boolean}
 */
function parsesAsScript(code) {
  try {
    const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
    // eslint-disable-next-line no-new
    new AsyncFunction(code);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * ES module syntax (import/export) can be highlighted but not run inline.
 * @param {string} code
 * @returns {boolean}
 */
function isModuleCode(code) {
  return /^\s*import\s+(?:[\w*{][^;]*\s+from\s+)?['"]/m.test(code) ||
         /^\s*export\s+(?:default|const|let|var|function|class|async|\{|\*)/m.test(code);
}

/**
 * Decide whether a code block gets a "Run" button.
 * @param {string} language
 * @param {string} code
 * @returns {boolean}
 */
function isRunnable(language, code) {
  if (language === "html" || language === "markup") return rendersSomething(code);
  if (language === "jsx") return isRunnableReact(code);
  if (language === "javascript" || language === "js") {
    // Nothing to run if the block is only comments (e.g. DevTools instructions)
    const withoutComments = code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    if (withoutComments.trim() === "") return false;
    return !isModuleCode(code) && parsesAsScript(code);
  }
  return false;
}

/**
 * An HTML snippet gets a Run button only if running it can show something.
 * Fragments that are only <head> content (meta, link, title, script src) or
 * only images from local files that don't exist in the sandbox would render
 * an empty preview, which looks like a broken Run button.
 * @param {string} code
 * @returns {boolean}
 */
function rendersSomething(code) {
  const visible = code
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<head[\s\S]*?<\/head>/gi, "")
    .replace(/<(title|style|script)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<\/?(?:!doctype|html|body|meta|link|base)\b[^>]*>/gi, "");
  const tags = visible.match(/<([a-z][\w-]*)\b[^>]*>/gi) || [];
  const text = visible.replace(/<[^>]*>/g, "").trim();
  if (tags.length === 0 && text === "") return false;
  // Only images/sources whose files are local (photo.jpg): nothing to show
  const onlyImages = tags.length > 0 && text === "" && tags.every((t) => /^<\/?(?:img|picture|source|figure)\b/i.test(t));
  if (onlyImages) {
    const remote = /\s(?:src|srcset)\s*=\s*["'](?:https?:|data:)/i.test(visible);
    return remote;
  }
  return true;
}

/* ===========================
   REACT (JSX) PREVIEW
   =========================== */

// Pinned versions so every lesson example behaves the same way.
// The development builds are used on purpose: they print React's helpful
// warnings (missing keys, invalid hook calls…) to the inline console.
const REACT_VERSION = "19.3.1";
const REACT_IMPORT_MAP = {
  imports: {
    "react": `https://esm.sh/react@${REACT_VERSION}?dev`,
    "react/jsx-runtime": `https://esm.sh/react@${REACT_VERSION}/jsx-runtime?dev`,
    "react-dom": `https://esm.sh/react-dom@${REACT_VERSION}?dev`,
    "react-dom/client": `https://esm.sh/react-dom@${REACT_VERSION}/client?dev`,
  },
};
const BABEL_URL = "https://cdn.jsdelivr.net/npm/@babel/standalone@7/babel.min.js";
const TAILWIND_URL = "https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4";

/**
 * A JSX block gets a Run button only when it is a complete little app:
 * it defines an `App` component or mounts something itself with createRoot.
 * Short fragments (e.g. a single JSX expression) are for reading only, and so
 * are project files that import other local files ('./App.jsx', './index.css'),
 * which don't exist in the sandbox.
 * @param {string} code
 * @returns {boolean}
 */
function isRunnableReact(code) {
  if (/^\s*import\b[^;]*?['"]\.{1,2}\//m.test(code)) return false;
  return /\bcreateRoot\s*\(/.test(code) || /\b(?:function|const|let)\s+App\b/.test(code);
}

/**
 * Build the preview document body for a JSX snippet.
 * Babel (in the browser) turns JSX into plain JavaScript, then the result runs
 * as an ES module so `import { useState } from 'react'` works exactly like in
 * a real Vite project. If the snippet defines `App` but never mounts it, we
 * mount it into #root for the reader.
 * @param {string} code
 * @returns {string} HTML for the iframe body
 */
function buildReactPreview(code) {
  let source = code;
  if (!/\bcreateRoot\s*\(/.test(source) && /\b(?:function|const|let)\s+App\b/.test(source)) {
    source +=
      "\n\nimport { createRoot as __createRoot } from 'react-dom/client';\n" +
      "__createRoot(document.getElementById('root')).render(<App />);\n";
  }

  // "<" is escaped so a "</script>" inside the user's code can't end the tag
  const json = (value) => JSON.stringify(value).replace(/</g, "\\u003c");

  // A snippet that mentions Tailwind gets the Tailwind browser build, which
  // stands in for the `@import "tailwindcss"` a real Vite project would have
  const tailwind = /\btailwind\b/i.test(code) ? `<script src="${TAILWIND_URL}"></script>` : "";

  return `
    ${tailwind}
    <div id="root"></div>
    <script type="importmap">${json(REACT_IMPORT_MAP)}</script>
    <script src="${BABEL_URL}"></script>
    <script type="application/json" id="__jsx-source">${json(source)}</script>
    <script>
      // Deferred so the console bridge is installed before anything runs
      setTimeout(function () {
        if (typeof Babel === 'undefined') {
          window.__reportError(new Error('Could not load the JSX compiler. React examples need an internet connection.'));
          return;
        }
        var src = JSON.parse(document.getElementById('__jsx-source').textContent);
        var compiled;
        try {
          compiled = Babel.transform(src, {
            filename: 'App.jsx',
            presets: [['react', { runtime: 'automatic' }]]
          }).code;
        } catch (e) {
          window.__reportError({ name: 'SyntaxError', message: e.message });
          return;
        }
        var script = document.createElement('script');
        script.type = 'module';
        script.textContent = compiled;
        script.onerror = function () {
          window.__reportError(new Error('Could not load React. React examples need an internet connection.'));
        };
        document.body.appendChild(script);
      }, 0);
    </script>`;
}

/**
 * Auto-detect programming language from code content
 * (used only for code blocks without an explicit `language-*` class)
 * @param {string} code - The code to analyze
 * @returns {string} Detected language
 */
function detectLanguage(code) {
  const firstLine = (code.split("\n").find((l) => l.trim() !== "") || "").trim();

  // HTML: the block starts with a tag or an HTML comment
  if (/^<(?:!--|!doctype|\/?[a-z])/i.test(firstLine)) {
    return "html";
  }

  // JSON: parses as JSON and is an object/array
  if (/^[\[{]/.test(firstLine)) {
    try {
      JSON.parse(code);
      return "json";
    } catch (e) { /* not JSON */ }
  }

  // JavaScript modules (import/export) don't parse as a plain script
  if (isModuleCode(code)) {
    return "javascript";
  }

  // SCSS: variables ($name: value) or Sass at-rules
  if (/^\s*\$[\w-]+\s*:/m.test(code) || /@(?:mixin|include|extend|use|forward|function|each|return)\b/.test(code)) {
    return "scss";
  }

  // Valid JavaScript
  if (parsesAsScript(code)) {
    return "javascript";
  }

  // CSS: rule blocks with declarations, or CSS at-rules
  if (/@(?:media|supports|container|keyframes|font-face|import|layer)\b/.test(code) ||
      /[^{}\n]+\{[^}]*[\w-]+\s*:[^;}]+;?[^}]*\}/.test(code)) {
    // `//` line comments and `&` parent selectors don't exist in plain CSS:
    // that's SCSS (e.g. nesting examples without any $variables)
    if (/^\s*\/\/(?!\/)/m.test(code) || /^\s*&[:.\-\w\s[]/m.test(code)) {
      return "scss";
    }
    return "css";
  }

  // Looks like JS but has a syntax error — highlight it as JS, but
  // isRunnable() will hide the Run button.
  if (/\b(?:const|let|var|function|return|console\.|document\.)\b|=>/.test(code)) {
    return "javascript";
  }

  // Diagrams, prose, file trees, terminal output…
  return "none";
}

/**
 * Get appropriate filename based on language
 * @param {string} language - Programming language
 * @returns {string} Filename
 */
function getFileName(language) {
  const fileNames = {
    javascript: "script.js",
    js: "script.js",
    html: "index.html",
    markup: "index.html",
    css: "style.css",
    scss: "style.scss",
    python: "main.py",
    java: "Main.java",
    cpp: "main.cpp",
    c: "main.c",
    php: "index.php",
    ruby: "script.rb",
    go: "main.go",
    rust: "main.rs",
    typescript: "script.ts",
    jsx: "Component.jsx",
    tsx: "Component.tsx",
    json: "data.json",
    xml: "data.xml",
    sql: "query.sql",
    yaml: "workflow.yml",
    markdown: "README.md",
    bash: "terminal",
    shell: "terminal",
    none: "notes.txt",
    plaintext: "notes.txt",
    text: "notes.txt",
  };

  return fileNames[language] || "code.txt";
}

/**
 * Initialize interactive demo features
 * Handles any interactive elements in demo sections
 */
function initDemoInteractions() {
  // This function can be extended to handle specific demo interactions
  // For now, it ensures demo sections are properly initialized

  const demoSections = document.querySelectorAll('.demo-section');

  demoSections.forEach(demo => {
    // Add interactive class if it contains buttons or interactive elements
    const hasInteractive = demo.querySelector('button, input, select');
    if (hasInteractive) {
      demo.classList.add('interactive-demo');
    }
  });
}

/**
 * Fallback clipboard copy using a temporary textarea + execCommand('copy').
 * Needed for file:// pages and insecure (http://) contexts where
 * navigator.clipboard is unavailable.
 * @param {string} text - Text to copy
 * @returns {boolean} true if copy succeeded
 */
function fallbackCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (e) {
    return false;
  }
}
