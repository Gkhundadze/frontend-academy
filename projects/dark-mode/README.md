# Dark Mode Toggle Project

A practical demonstration of implementing accessible dark mode with root `data-theme` tokens and zero-flash `localStorage` persistence.

> **Reference solution included.** Open `index.html` in a browser to try the finished implementation (`index.html`, `style.css`, `script.js`). Try building your own version from the guide below first, then compare.

## Learning Objectives

This project teaches:
- **CSS Custom Properties**: Defining semantic light and dark color tokens
- **Root Attribute Theming**: Switching themes via `<html data-theme="dark">` (`document.documentElement`)
- **Zero-Flash Initialization (FOUC Prevention)**: Restoring the saved theme in `<head>` before first paint
- **Event Handling & Accessibility**: Updating `aria-pressed` alongside visual toggle state
- **Safe `localStorage` Usage**: Persisting preferences with `try/catch` resilience
- **Smooth Transitions**: Animating theme changes cleanly in CSS

## Features

- Toggle between light and dark themes
- Zero white flash on page reload (synchronous `<head>` theme restore)
- Accessible toggle button (`type="button"`, `aria-label`, live `aria-pressed`)
- Persistent theme preference across browser sessions
- Animated sun/moon icon rotation
- Responsive layout

## How It Works

### 1. Semantic CSS Custom Properties

Define default (light) tokens on `:root` and override only the colors when `[data-theme="dark"]` is set on `<html>`:

```css
:root {
  --bg-primary: #ffffff;
  --text-primary: #2c3e50;
  /* ... */
}

:root[data-theme="dark"] {
  color-scheme: dark;
  --bg-primary: #1a1a1a;
  --text-primary: #e8e8e8;
  /* ... */
}
```

### 2. Zero-Flash `<head>` Restore

Applying `data-theme="dark"` on `document.documentElement` (`<html>`) inside `<head>` ensures the browser paints dark colors on the very first frame:

```html
<script>
  (function () {
    try {
      if (localStorage.getItem('theme') === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
      }
    } catch (e) {}
  })();
</script>
```

### 3. Accessible JavaScript Toggle

```javascript
const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');

themeToggle.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  themeToggle.setAttribute('aria-pressed', String(next === 'dark'));

  try {
    localStorage.setItem('theme', next);
  } catch (e) {}
});
```

## Code Structure

```
dark-mode/
├── index.html    # HTML structure + zero-flash <head> theme script
├── style.css     # Semantic CSS custom properties for light & dark themes
├── script.js     # Accessible toggle logic & localStorage persistence
└── README.md     # Project brief and explanation
```

## Running the Project

1. Open `index.html` in your browser
2. Click the toggle button in the header
3. Refresh the page — your theme persists immediately with zero white flash!

No build tools or server required.

## Extension Ideas

Want to practice more? Try adding:

1. **System Preference Fallback**: Default to `window.matchMedia('(prefers-color-scheme: dark)').matches` when `localStorage.getItem('theme')` is `null`, and listen for OS changes
2. **Three-Way Selector**: Support `Light`, `Dark`, and `System` modes
3. **Multiple Color Palettes**: Add extra `data-theme` values such as `"sepia"` or `"midnight"`
4. **Cross-Tab Sync**: Listen to `window.addEventListener('storage', ...)` so toggling dark mode in one tab updates other open tabs live
5. **Reduced Motion Respect**: Disable icon rotation under `@media (prefers-reduced-motion: reduce)`

## Common Mistakes to Avoid

- **Setting inline styles in JavaScript** (`document.body.style.backgroundColor = '#000'`): misses cards/borders and fights the CSS cascade. Change `data-theme` on `<html>` and let CSS variables do the work.
- **Waiting for `DOMContentLoaded` to restore the theme**: causes a bright white flash on reload for dark-mode users.
- **Forgetting `aria-pressed`**: screen reader users won't know whether dark mode is currently active or inactive.

## Browser Support

- CSS Custom Properties, `color-scheme`, and `localStorage`: supported in all modern browsers (Chrome, Edge, Firefox, Safari). *(Note: retired Internet Explorer did not support CSS Custom Properties.)*

## Resources

- [MDN: Using CSS Custom Properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
- [MDN: Window.localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- [MDN: color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme)
- [web.dev: prefers-color-scheme](https://web.dev/articles/prefers-color-scheme)
