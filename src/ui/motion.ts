/**
 * Scroll motion for the whole page:
 * - sections and cards reveal as they enter the screen (staggered inside grids)
 * - heading underline and the h2 icon drawing on scroll
 * - the format count counts up
 * - feature and type cards tilt on hover (mouse devices only)
 * - hero text and boxes move with a light parallax
 * - the header nav link for the section in view gets highlighted
 *
 * Heading icon hover animation is pure CSS (styles.css), so it stops as soon as the pointer leaves.
 * Nothing motion-related runs for users who ask for reduced motion.
 * CSS for this lives in motion.css, and everything is gated by the html.js-motion class.
 */

const SECTIONS = 'main > section:not(.hero):not(#reportForm)';
const STAGGER_GROUPS = [
  '.feature-grid > .feature-item',
  '.type-grid > .type-card',
  '#faq details',
  '#solvedList > li',
];
const TILT = '.feature-item, .type-card';
const STAGGER_MS = 90;
const MAX_STAGGER_STEPS = 6;

/** Counts from 0 up to the number in the element, keeping any "+" at the end. */
function countUp(el: HTMLElement): void {
  const match = /^(\d+)(\+?)$/.exec(el.textContent?.trim() ?? '');
  if (!match) return;
  const target = Number(match[1]);
  const suffix = match[2];
  const duration = 1200;
  const start = performance.now();
  el.textContent = `0${suffix}`;

  const step = (now: number): void => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = `${Math.round(target * eased)}${suffix}`;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Tilts a card toward the pointer. The lift itself is in motion.css. */
function attachTilt(el: HTMLElement): void {
  el.classList.add('tilt');
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--tilt-y', `${(x * 8).toFixed(2)}deg`);
    el.style.setProperty('--tilt-x', `${(-y * 6).toFixed(2)}deg`);
  });
  el.addEventListener('pointerleave', () => {
    el.style.removeProperty('--tilt-x');
    el.style.removeProperty('--tilt-y');
  });
}

/** Highlights the header link of the section that is in the middle of the screen. */
export function initScrollSpy(): void {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.site-header nav a[href^="#"]'));
  const pairs = links
    .map((link) => {
      const el = document.getElementById(link.getAttribute('href')!.slice(1));
      return el ? { link, el } : null;
    })
    .filter((p): p is { link: HTMLAnchorElement; el: HTMLElement } => p !== null);
  if (pairs.length === 0) return;

  // Keys that really scroll the page. Enter and Space on a link are not in this list.
  const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

  // The link the user clicked stays active until a real scroll gesture.
  let forced: HTMLAnchorElement | null = null;
  let ticking = false;

  const mark = (current: HTMLAnchorElement | null): void => {
    for (const { link } of pairs) {
      link.classList.toggle('is-active', link === current);
    }
  };

  const update = (): void => {
    ticking = false;
    // While the mobile menu locks the page, do not change the highlight.
    if (document.body.style.position === 'fixed') return;
    if (forced) {
      mark(forced);
      return;
    }
    // Reading line: 40% from the top of the screen
    const line = window.innerHeight * 0.4;
    let current: HTMLAnchorElement | null = null;
    for (const { link, el } of pairs) {
      if (el.getBoundingClientRect().top <= line) current = link;
    }
    // At the very bottom of the page, the last section is active
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) current = pairs[pairs.length - 1].link;
    mark(current);
  };

  const request = (): void => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  // Click on a nav link (desktop or mobile panel): keep that link active
  for (const { link } of pairs) {
    link.addEventListener('click', () => {
      forced = link;
      mark(link);
    });
  }

  // Only a real scroll gesture releases the clicked link.
  // Touchstart and Enter are not used, because a tap or Enter fires them just before the click.
  const release = (): void => {
    if (!forced) return;
    forced = null;
    request();
  };
  window.addEventListener('wheel', release, { passive: true });
  window.addEventListener('touchmove', release, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (SCROLL_KEYS.has(e.key)) release();
  });

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  update();
}

export function initMotion(): void {
  initScrollSpy();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('js-motion');

  const sections = Array.from(document.querySelectorAll<HTMLElement>(SECTIONS));
  const headings = sections.flatMap((s) => Array.from(s.querySelectorAll<HTMLElement>('h2')));
  const count = document.getElementById('formatCountValue');

  // Elements that fade and slide in
  const targets: HTMLElement[] = [...sections];
  document.querySelectorAll<HTMLElement>('.site-footer p').forEach((el) => targets.push(el));
  for (const sel of STAGGER_GROUPS) {
    document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
      const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
      const index = siblings.indexOf(el);
      el.style.setProperty('--delay', `${Math.min(index, MAX_STAGGER_STEPS) * STAGGER_MS}ms`);
      targets.push(el);
    });
  }
  for (const el of targets) el.setAttribute('data-reveal', '');

  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll<HTMLElement>(TILT).forEach(attachTilt);
  }

  const observed: Element[] = [...targets, ...headings];
  if (count) observed.push(count);

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        el.classList.add('is-visible');
        if (el === count) countUp(el);
        io.unobserve(el);
      }
    },
    { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
  );
  observed.forEach((el) => io.observe(el));

  // Parallax: each element moves by a share of how far its parent is from the screen centre.
  // The parent is used because its position does not change when the child moves.
  const parallax = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'));
  let queued = false;
  const moveParallax = (): void => {
    queued = false;
    const mid = window.innerHeight / 2;
    for (const el of parallax) {
      const frame = el.parentElement?.getBoundingClientRect();
      if (!frame) continue;
      const speed = Number(el.dataset.parallax) || 0;
      const offset = (mid - (frame.top + frame.height / 2)) * speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    }
  };
  const queueParallax = (): void => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(moveParallax);
  };
  window.addEventListener('scroll', queueParallax, { passive: true });
  window.addEventListener('resize', queueParallax);
  moveParallax();
}