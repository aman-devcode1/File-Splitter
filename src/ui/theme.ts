const KEY = 'fs-theme';
type Theme = 'light' | 'dark';

const root = document.documentElement;
const toggle = document.getElementById('themeToggle') as HTMLButtonElement | null;
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function readSaved(): Theme | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null; // storage blocked
  }
}

function save(theme: Theme): void {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* storage blocked: the theme still changes for this visit */
  }
}

function current(): Theme {
  return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function apply(theme: Theme): void {
  root.setAttribute('data-theme', theme);
  toggle?.setAttribute('aria-pressed', String(theme === 'dark'));
}

export function initTheme(): void {
  // Saved choice first, then the device setting
  apply(readSaved() ?? (systemDark.matches ? 'dark' : 'light'));

  // Bulb click: switch and remember the choice
  toggle?.addEventListener('click', () => {
    const next: Theme = current() === 'dark' ? 'light' : 'dark';
    apply(next);
    save(next);
  });

  // Device setting changes while the page is open: follow it only if the user has not chosen
  systemDark.addEventListener('change', (event) => {
    if (readSaved() === null) apply(event.matches ? 'dark' : 'light');
  });
}