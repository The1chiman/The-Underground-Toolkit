/*
 * Mobile menu, shared by every page in both versions of the site.
 * Wired up here rather than with onclick="" so the Content Security Policy can forbid inline scripts.
 * Also sets progress bar widths from data-progress, so no inline style attributes are needed.
 */
function toggleMenu() {
  const nav = document.querySelector('.top nav');
  const hamburger = document.querySelector('.hamburger');
  if (!nav || !hamburger) return;
  nav.classList.toggle('active');
  hamburger.classList.toggle('active');
  const open = nav.classList.contains('active');
  hamburger.setAttribute('aria-expanded', String(open));
  hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

document.addEventListener('DOMContentLoaded', () => {
  const hamburger = document.querySelector('.hamburger');
  if (hamburger) hamburger.addEventListener('click', toggleMenu);
  document.querySelectorAll('[data-progress]').forEach((bar) => {
    bar.style.width = bar.getAttribute('data-progress') + '%';
  });
});
