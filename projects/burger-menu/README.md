# Burger Menu Project

A responsive hamburger menu that toggles mobile navigation with smooth animations.

> **Reference solution included.** Open `index.html` in a browser and make the window narrower than 768px to see a finished example. Try building your own version from the steps below first, then compare.

## Learning Objectives

- DOM manipulation
- Event listeners (click events)
- CSS transitions and animations
- classList API (toggle, add, remove)
- Mobile-first responsive design
- CSS transforms

## Features

- Hamburger icon (3 bars) that animates smoothly into an X when opened
- Slide-in/slide-out mobile navigation drawer with backdrop overlay
- Body scroll lock while the mobile menu is open
- Closes automatically on overlay click, menu link selection, `Escape` key, or resizing to desktop (`matchMedia`)
- Full keyboard accessibility (`aria-expanded`, dynamic `aria-label`, `Tab`/`Shift+Tab` focus trap, focus restoration)

## Project Structure

```
burger-menu/
├── index.html    # HTML structure
├── style.css     # Styles and animations
├── script.js     # Menu toggle logic
└── README.md     # This file
```

## Implementation Steps

1. **HTML Structure**
   - Create hamburger button (3 lines)
   - Create navigation menu
   - Add overlay for click-outside detection

2. **CSS Styling**
   - Hide menu off-screen by default
   - Style hamburger icon
   - Add transitions for smooth animations
   - Animate hamburger to X transformation

3. **JavaScript Logic**
   - Toggle menu on button click
   - Animate hamburger icon
   - Close menu when clicking outside
   - Close menu on ESC key press

## Key Concepts

### CSS Classes Approach

```javascript
// Good: Use classes for state
menuButton.addEventListener('click', () => {
  nav.classList.toggle('active');
  button.classList.toggle('active');
});
```

### Smooth Transitions

```css
.nav {
  transform: translateX(-100%);
  transition: transform 0.3s ease;
}

.nav.active {
  transform: translateX(0);
}
```

### Hamburger Animation

```css
/* Transform hamburger lines to X */
.line1.active {
  transform: rotate(45deg) translateY(10px);
}

.line2.active {
  opacity: 0;
}

.line3.active {
  transform: rotate(-45deg) translateY(-10px);
}
```

## Extension Ideas

- Add nested sub-menus / dropdowns with `ArrowDown` and `ArrowUp` keyboard navigation
- Animate menu items with a staggered entrance transition
- Implement a touch swipe-to-dismiss gesture on mobile
- Add a subtle backdrop blur effect (respecting `prefers-reduced-motion`)
- Rebuild the drawer with the native HTML `popover` API or `<dialog>` to compare how much focus/dismiss logic the browser handles for you

## Resources

- [MDN: classList](https://developer.mozilla.org/en-US/docs/Web/API/Element/classList)
- [MDN: CSS Transitions](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Transitions)
- [MDN: CSS Transforms](https://developer.mozilla.org/en-US/docs/Web/CSS/transform)
