/**
 * While the report panel is open:
 * - the mobile menu closes (it cannot stay open behind the report),
 * - the header, main and footer are inert (no clicks, no Tab into them).
 */
export function initReportInert(): void {
  const panel = document.getElementById('reportForm');
  const header = document.querySelector<HTMLElement>('.site-header');
  const menuBtn = document.getElementById('navToggle');
  if (!panel || !header) return;

  const behind = Array.from(document.querySelectorAll<HTMLElement>('.site-header, main, footer'));

  const sync = (): void => {
    const reportOpen = panel.classList.contains('is-open');
    if (reportOpen && header.classList.contains('is-menu-open') && menuBtn) {
      menuBtn.click(); // uses the menu's own close logic (scroll lock, inert reset)
    }
    const menuOpen = header.classList.contains('is-menu-open');
    for (const el of behind) {
      if (reportOpen) el.setAttribute('inert', '');
      else if (!menuOpen) el.removeAttribute('inert');
    }
  };

  new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ['class'] });
  sync();
}