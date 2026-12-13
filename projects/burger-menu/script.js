/*
  Burger Menu - JavaScript
  Demonstrates: classList, click/keyboard events, aria-expanded,
  focus management, matchMedia
*/

const burger = document.getElementById('burger');
const nav = document.getElementById('primary-nav');
const overlay = document.getElementById('overlay');
const navLinks = nav.querySelectorAll('.nav-link');

// Same breakpoint as the CSS media query
const desktopQuery = window.matchMedia('(min-width: 768px)');

function isMenuOpen() {
  return burger.getAttribute('aria-expanded') === 'true';
}

function openMenu() {
  burger.classList.add('active');
  nav.classList.add('active');
  overlay.hidden = false;
  document.body.classList.add('menu-open');

  burger.setAttribute('aria-expanded', 'true');
  burger.setAttribute('aria-label', 'Close menu');

  // Move focus into the menu so keyboard users can continue from there
  navLinks[0].focus();
}

/**
 * @param {boolean} returnFocus - put focus back on the burger button
 *   (true when the user closes the menu, false when a link was chosen)
 */
function closeMenu(returnFocus = true) {
  burger.classList.remove('active');
  nav.classList.remove('active');
  overlay.hidden = true;
  document.body.classList.remove('menu-open');

  burger.setAttribute('aria-expanded', 'false');
  burger.setAttribute('aria-label', 'Open menu');

  if (returnFocus) burger.focus();
}

function toggleMenu() {
  if (isMenuOpen()) {
    closeMenu();
  } else {
    openMenu();
  }
}

// 1. Burger button toggles the menu
burger.addEventListener('click', toggleMenu);

// 2. Clicking outside the menu (on the overlay) closes it
overlay.addEventListener('click', () => closeMenu());

// 3. Choosing a link closes the menu and marks the link as current
navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.forEach((other) => other.removeAttribute('aria-current'));
    link.setAttribute('aria-current', 'page');

    if (isMenuOpen()) closeMenu(false);
  });
});

// 4. Keyboard: Esc closes; Tab stays inside the open menu (focus trap)
document.addEventListener('keydown', (event) => {
  if (!isMenuOpen()) return;

  if (event.key === 'Escape') {
    closeMenu();
    return;
  }

  if (event.key === 'Tab') {
    // The burger button (now ✕) and the links form the loop
    const focusable = [burger, ...navLinks];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

// 5. Growing the window to desktop size while the menu is open:
//    reset the mobile state so the page isn't left locked
desktopQuery.addEventListener('change', (event) => {
  if (event.matches && isMenuOpen()) {
    closeMenu(false);
  }
});
