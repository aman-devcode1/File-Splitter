/**
 * Keeps keyboard focus inside the open report panel or the open mobile menu.
 * When it closes, focus goes back to the control that opened it.
 */
const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]';

function focusables(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => {
    if ((el as HTMLInputElement).disabled) return false;
    if (el.tabIndex < 0) return false; // tabindex="-1" (honeypot, skip links): not in Tab order
    if (el.getAttribute('type') === 'hidden') return false;
    return el.getClientRects().length > 0; // works for position: fixed too
  });
}

export function initFocusTrap(): void {
  const report = document.getElementById('reportForm');
  const header = document.querySelector<HTMLElement>('.site-header');
  if (!report || !header) return;

  let active: HTMLElement | null = null;
  let opener: HTMLElement | null = null;

  const onKey = (e: KeyboardEvent): void => {
    if (e.key !== 'Tab' || !active) return;
    const items = focusables(active);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const cur = document.activeElement as HTMLElement | null;
    const outside = !cur || !active.contains(cur);

    if (e.shiftKey && (cur === first || outside)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (cur === last || outside)) {
      e.preventDefault();
      first.focus();
    }
  };

  const sync = (): void => {
    const reportOpen = report.classList.contains('is-open');
    const menuOpen = header.classList.contains('is-menu-open');
    const next: HTMLElement | null = reportOpen ? report : menuOpen ? header : null;
    if (next === active) return;

    if (next && !active) opener = document.activeElement as HTMLElement | null;
    active = next;

    // requestAnimationFrame: wait until the inert attribute is removed from the page behind
    if (next) {
      requestAnimationFrame(() => focusables(next)[0]?.focus());
    } else if (opener) {
      const target = opener;
      opener = null;
      requestAnimationFrame(() => {
        if (target.isConnected) target.focus();
      });
    }
  };

  new MutationObserver(sync).observe(report, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(sync).observe(header, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('keydown', onKey);
  sync();
}