/** Elements in the Join section that animate in when they scroll into view. */
const TARGETS = [
  '#join .join-lead',
  '#join .join-sub',
  '#join .join-sub > h3',
  '#join .join-sub > p',
  '#join .join-sub > details.os-item',
  '#join .join-sub > ol > li',
  '#join .join-sub > ul > li',
].join(', ');

/** Each element animates once, the first time it enters the screen. */
export function initJoinReveal(): void {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const targets = Array.from(document.querySelectorAll<HTMLElement>(TARGETS));
  if (targets.length === 0) return;

  // Items inside the same parent appear one after another.
  const order = new Map<HTMLElement, number>();
  const seen = new Map<Element, number>();
  for (const el of targets) {
    const parent = el.parentElement;
    const n = parent ? (seen.get(parent) ?? 0) : 0;
    order.set(el, n);
    if (parent) seen.set(parent, n + 1);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        el.style.transitionDelay = `${Math.min(order.get(el) ?? 0, 4) * 0.08}s`;
        el.classList.add('jr-in');
        observer.unobserve(el);
      }
    },
    { threshold: 0.05, rootMargin: '0px 0px -5% 0px' },
  );

  for (const el of targets) {
    el.classList.add('jr-target');
    observer.observe(el);
  }
  // Only now do the hidden styles apply. If the script fails, the content stays visible.
  document.documentElement.classList.add('jr-ready');
}