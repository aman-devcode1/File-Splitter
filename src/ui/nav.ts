/**
 * Mobile menu: a dot-to-cross toggle opens a panel that slides down from the top.
 * The panel closes on: a link click, a click outside it, the cross button,
 * the Escape key, and the browser back button.
 * While open, the page behind is locked: no scroll and no clicks.
 */

const MOBILE_QUERY = '(max-width: 900px)';

export function initNav(): void {
  const header = document.querySelector<HTMLElement>('.site-header');
  const toggle = document.getElementById('navToggle');
  const panel = document.getElementById('navPanel');
  const backdrop = document.getElementById('navBackdrop');
  if (!header || !toggle || !panel || !backdrop) return;

  const hdr: HTMLElement = header;
  const btn: HTMLElement = toggle;
  const pnl: HTMLElement = panel;
  const dim: HTMLElement = backdrop;

  // Stop the browser from restoring the old scroll position on back navigation.
  // Otherwise it can undo the scroll to the chosen section.
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  // Content behind the menu. Inert means no clicks and no focus while the menu is open.
  const behind = Array.from(document.querySelectorAll<HTMLElement>('main, footer'));
  let open = false;
  // True when this menu pushed a history entry that has not been removed yet.
  let pushed = false;
  // Scroll position saved when the menu opens, restored when it closes.
  let lockY = 0;
  // Seciton hash to write into the address bar after the menu close (mobile)
  let pendingHash: string | null = null;

  /**
   * Locks the page by fixing the <body> at the current scroll position.
   * This works on iOS too, and the sticky header stays at the top.
   */
  const lockPage = (on: boolean): void => {
    const body = document.body;
    if (on) {
      lockY = window.scrollY;
      body.style.position = 'fixed';
      body.style.top = `-${lockY}px`;
      body.style.left = '0';
      body.style.right = '0';
      body.style.width = '100%';
    } else {
      body.style.position = '';
      body.style.top = '';
      body.style.left = '';
      body.style.right = '';
      body.style.width = '';

      // ✅ FIX: Animation ko smooth chalne do, fir scroll karo
      requestAnimationFrame(() => {
        const root = document.documentElement;
        const prev = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';
        window.scrollTo(0, lockY);
        root.style.scrollBehavior = prev;
      });
    }
  };

  const apply = (on: boolean): void => {
    hdr.classList.toggle('is-menu-open', on);
    btn.setAttribute('aria-expanded', String(on));
    btn.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
    dim.classList.toggle('is-open', on);
    lockPage(on);
    for (const el of behind) {
      if (on) el.setAttribute('inert', '');
      else el.removeAttribute('inert');
    }
  };

  const show = (): void => {
    if (open) return;
    open = true;
    // A history entry lets the phone's back button close the menu instead of leaving the page.
    history.pushState({ fsMenu: true }, '');
    pushed = true;
    apply(true);
  };

  /** fromHistory is true when the browser back button already removed our entry. */
  const hide = (fromHistory: boolean): void => {
    if (!open) return;
    open = false;
    apply(false);
    if (!fromHistory && pushed) history.back();
    pushed = false;
  };

  /** Smooth scroll to a section. */
  const goTo = (target: HTMLElement | null): void => {
    if (!target) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  btn.addEventListener('click', () => {
    if (open) hide(false);
    else show();
  });

  // Clicking the dimmed area outside the panel closes it
  dim.addEventListener('click', () => hide(false));
  // Block scrolling gestures on the dimmed area
  dim.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
  dim.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

    // A link goes to its section and the address bar gets #section (e.g. /#features)
  pnl.querySelectorAll<HTMLAnchorElement>('a').forEach((link) => {
    link.addEventListener('click', (e) => {
      const hash = link.getAttribute('href') ?? '';
      const target = document.querySelector<HTMLElement>(hash);
      // Menu closed (desktop): normal anchor behaviour already sets the hash and scrolls
      if (!open) return;
      // Menu open (mobile): close it first, then set the hash and scroll
      e.preventDefault();
      pendingHash = hash;
      hide(false);
      requestAnimationFrame(() => goTo(target));
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) hide(false);
  });

    // Physical or browser back button (also runs after the menu closes from a link)
  window.addEventListener('popstate', () => {
    if (open) hide(true);
    if (pendingHash) {
      // Write the hash on the page entry that is now current (not on the removed menu entry)
      history.replaceState(null, '', pendingHash);
      pendingHash = null;
    }
  });

  // If the screen becomes wide while the menu is open, close it
  const mobile = window.matchMedia(MOBILE_QUERY);
  mobile.addEventListener('change', (e) => {
    if (!e.matches && open) hide(false);
  });

  // Logo: go to the top and keep the address bar clean (no #main in the URL)
  const brand = document.querySelector<HTMLAnchorElement>('.brand');
  brand?.addEventListener('click', (e) => {
    e.preventDefault();
    if (open) hide(false); // the logo sits above the dimmed area, so it can close the menu too
    history.replaceState(null, '', window.location.pathname + window.location.search);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
}