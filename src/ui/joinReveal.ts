/** Small pieces of the Join section. Each one fades up once, when it enters the screen. */
const TARGETS = [
  '#join .join-lead',
  '#join .join-sub > h3',
  '#join .join-sub > p',
  '#join .join-sub > details.os-item',
  '#join .join-sub > ol > li',
  '#join .join-sub > ul > li',
].join(', ');

export function initJoinReveal(): void {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const targets = Array.from(document.querySelectorAll<HTMLElement>(TARGETS));
  if (targets.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      // Pieces that enter in the same frame appear one after another, top to bottom.
      const entering = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

      entering.forEach((entry, i) => {
        const el = entry.target as HTMLElement;
        el.style.transitionDelay = `${Math.min(i, 4) * 0.07}s`;
        el.classList.add('jr-in');
        observer.unobserve(el); // once revealed, it stays visible
      });
    },
    // Reveal when a piece is about to enter the lower part of the screen.
    { threshold: 0, rootMargin: '0px 0px -12% 0px' },
  );

  for (const el of targets) {
    el.classList.add('jr-target');
    observer.observe(el);
  }

  // Hidden styles apply only now. If the script never runs, all content stays visible.
  document.documentElement.classList.add('jr-ready');
}