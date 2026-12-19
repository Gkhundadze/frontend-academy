/*
  DARK MODE TOGGLE - JAVASCRIPT

  This script demonstrates:
  - DOM selection (getElementById & document.documentElement)
  - Root data-attribute theming (<html data-theme="light|dark">)
  - Accessible toggle state (aria-pressed)
  - Safe localStorage persistence (try/catch for restricted storage modes)

  Why <html data-theme="dark"> instead of body.classList?
  1. <html> (document.documentElement) already exists while <head> is parsing,
     so an inline script in <head> can apply the saved theme before first paint
     (preventing a white flash on page reload).
  2. Data attributes cleanly model multi-theme states ('light', 'dark', 'sepia')
     without juggling mutually exclusive class names.
*/

// ===================================
// STEP 1: SELECT ELEMENTS
// ===================================

const root = document.documentElement; // The <html> element
const themeToggle = document.getElementById('themeToggle');

// ===================================
// STEP 2: READ & APPLY SAVED THEME
// ===================================

function getSavedTheme() {
  try {
    return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
  } catch (e) {
    // Storage may be blocked in private/sandboxed contexts
    return 'light';
  }
}

function applyTheme(theme) {
  const isDark = theme === 'dark';

  // Set data-theme on <html> so CSS :root[data-theme="dark"] tokens take effect
  root.setAttribute('data-theme', isDark ? 'dark' : 'light');

  // aria-pressed tells screen readers whether the toggle button is currently "on"
  themeToggle.setAttribute('aria-pressed', String(isDark));
}

// Sync initial button aria-pressed state with the theme loaded in <head>
applyTheme(getSavedTheme());

// ===================================
// STEP 3: HANDLE TOGGLE CLICKS
// ===================================

themeToggle.addEventListener('click', function () {
  const currentTheme = root.getAttribute('data-theme');
  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

  // 1. Update UI and accessible state
  applyTheme(nextTheme);

  // 2. Persist preference across reloads
  try {
    localStorage.setItem('theme', nextTheme);
  } catch (e) {
    // Choice still works for the current session even if storage is unavailable
  }
});

// ===================================
// COMMON MISTAKES TO AVOID
// ===================================

/*
  ❌ WRONG: Mutating inline styles directly in JS
     document.body.style.backgroundColor = '#000';
     Result: Hard to maintain, misses child cards/borders, overrides CSS cascade.

  ❌ WRONG: Waiting for DOMContentLoaded before applying the saved theme
     Result: Returning dark-mode visitors see a bright white flash on every reload.
     Fix: Restore data-theme synchronously in <head> before style.css paints.

  ❌ WRONG: Calling localStorage without try/catch
     Result: Uncaught SecurityError in strict privacy modes or sandboxed iframes
     can crash the rest of your script.

  ✅ CORRECT: Toggle [data-theme] on document.documentElement, sync aria-pressed,
     persist safely in localStorage, and let CSS custom properties handle colors.
*/
