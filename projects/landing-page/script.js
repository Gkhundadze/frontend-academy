/*
  Landing Page - JavaScript
  The page works without JavaScript. This file only adds:
  1. The mobile menu toggle
  2. Email form validation with accessible error messages
  3. The current year in the footer
*/

// ===========================================
// 1. Mobile menu
// ===========================================

const menuToggle = document.getElementById('menuToggle');
const siteNav = document.getElementById('siteNav');

function setMenu(open) {
  siteNav.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  setMenu(!isOpen);
});

// Close the menu after choosing a link (the page scrolls to the section)
siteNav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});

// Esc closes the menu and returns focus to the toggle
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && siteNav.classList.contains('open')) {
    setMenu(false);
    menuToggle.focus();
  }
});

// ===========================================
// 2. Sign-up form validation
// ===========================================

const form = document.getElementById('signupForm');
const emailInput = document.getElementById('email');
const message = document.getElementById('formMessage');

// Simple check: something@something.something
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function showError(text) {
  emailInput.setAttribute('aria-invalid', 'true');
  message.textContent = `⚠ ${text}`;
  emailInput.focus();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();  // no real server in this practice project

  const email = emailInput.value.trim();

  if (email === '') {
    showError('Please enter your email address.');
    return;
  }

  if (!EMAIL_PATTERN.test(email)) {
    showError('That doesn\'t look like a valid email, e.g. name@example.com.');
    return;
  }

  emailInput.removeAttribute('aria-invalid');
  message.textContent = `✔ Thanks! We'll send your invite to ${email}.`;
  form.reset();
});

// Clear the error as soon as the user starts fixing it
emailInput.addEventListener('input', () => {
  if (emailInput.getAttribute('aria-invalid') === 'true') {
    emailInput.removeAttribute('aria-invalid');
    message.textContent = '';
  }
});

// ===========================================
// 3. Footer year
// ===========================================

document.getElementById('year').textContent = new Date().getFullYear();
