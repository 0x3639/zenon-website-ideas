/**
 * Option 4 shared chrome: Dark/Light theme toggle, mobile menu,
 * live mainnet height pulse, and gallery concept-switcher pill.
 */
import { hydrateFrontierElements, initConceptBadge } from '../assets/shared.js';

const THEME_KEY = 'znn_opt4_theme';

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    btn.setAttribute('title', theme === 'light' ? 'Dark theme' : 'Light theme');
    const sun = btn.querySelector('.icon-sun');
    const moon = btn.querySelector('.icon-moon');
    if (sun && moon) {
      sun.style.display = theme === 'dark' ? 'block' : 'none';
      moon.style.display = theme === 'light' ? 'block' : 'none';
    }
  });
}

export function initOption4Page(rootToRepo = '../') {
  // Restore theme preference
  let saved = 'dark';
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === 'light' || t === 'dark') saved = t;
  } catch {}
  applyTheme(saved);

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch {}
      window.dispatchEvent(new CustomEvent('znn-theme-change', { detail: { theme: next } }));
    });
  });

  // Mobile nav drawer
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  hydrateFrontierElements('[data-frontier-height]');
  initConceptBadge(4, rootToRepo);
}
