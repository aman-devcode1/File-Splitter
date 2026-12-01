/**
 * Heading icons. Every heading icon has two drawings:
 *   A = normal state (always visible)
 *   B = hover state. On hover the icon grows and swaps from A to B, all at once.
 *       When the hover ends, it shrinks back to A.
 * The swap runs once per hover. It does not loop.
 *
 * Icons are matched by the heading text (lowercase), so index.html does not change.
 * A heading that is not in the list keeps its old icon.
 */

type Pair = readonly [normal: string, hover: string];

const ICONS: Record<string, Pair> = {
  // Choose Your File: file, then file with an upload arrow
  'choose your file': [
    '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M12 17v-6m0 0l-2.5 2.5M12 11l2.5 2.5"/>',
  ],
  // Set The Split: slider knobs swap sides
  'set the split': [
    '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
    '<path d="M4 7h16M4 17h16"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  ],
  // Split: connected chain, then the chain breaks apart with spark marks
  split: [
    '<rect x="2" y="12" width="14" height="6" rx="3" transform="rotate(-45 9 15)"/><rect x="8" y="6" width="14" height="6" rx="3" transform="rotate(-45 15 9)"/>',
    '<rect x="2" y="12" width="14" height="6" rx="3" transform="translate(-2 2) rotate(-45 9 15)"/><rect x="8" y="6" width="14" height="6" rx="3" transform="translate(2 -2) rotate(-45 15 9)"/><path d="M8 3l.8 1.8M4.5 4.5L3 3.2M3 9.5H1.5M16 21l-.8-1.8M19.5 19.5L21 20.8M21 14.5h1.5"/>',
  ],
  // Report a problem: flag, then the flag waves
  'report a problem': [
    '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    '<path d="M5 21V4"/><path d="M5 4c3 2 5 2 8 0s4 0 6 0l-2 4 2 4c-2 0-3 0-6 0s-5 0-8 0"/>',
  ],
  // Result: lines, then a check mark
  result: [
    '<path d="M4 6h16M4 12h16M4 18h10"/>',
    '<path d="M4 6h16M4 12h16"/><path d="M4 18l2.5 2.5L11 16"/>',
  ],
  // What You Can Do: sparkle, then sparkle with a spark
  'what you can do': [
    '<path d="M12 3l2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5z"/>',
    '<path d="M12 3l2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5z"/><path d="M19 2v3M17.5 3.5h3"/>',
  ],
  // Smart Split: stacked layers, then the layers separate
  'smart split (playable parts)': [
    '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    '<path d="M12 1l9 5-9 4-9-4z"/><path d="M3 15l9 5 9-5"/>',
  ],
  // Byte Split: one bar, then it breaks into two blocks
  'byte split (any file)': [
    '<rect x="3" y="8" width="18" height="8" rx="2"/><path d="M8 8v8M13 8v8"/>',
    '<rect x="2" y="8" width="8" height="8" rx="2"/><rect x="14" y="8" width="8" height="8" rx="2"/>',
  ],
  // 100% Private: closed lock, then the lock opens
  '100% private': [
    '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8-1"/>',
  ],
  // Clear Units: ruler, then the ticks change
  'clear units (kb vs kib)': [
    '<path d="M3 16L16 3l5 5L8 21z"/><path d="M7 12l2 2M10 9l2 2M13 6l2 2"/>',
    '<path d="M3 16L16 3l5 5L8 21z"/><path d="M5 14l2 2M11 8l2 2M14 5l2 2M8 11l1.5 1.5"/>',
  ],
  // Supported File Types: grid, then one tile turns
  'supported file types': [
    '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5" transform="rotate(45 17.5 17.5)"/>',
  ],
  // Parts stay readable: open book, then text lines appear
  'parts stay readable on their own': [
    '<path d="M3 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H3z"/><path d="M21 5h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7z"/>',
    '<path d="M3 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H3z"/><path d="M21 5h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7z"/><path d="M6 9h3M15 9h3"/>',
  ],
  // Text & Notes: page, then more lines
  'text & notes': [
    '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M9 13h6M9 17h4"/>',
    '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M9 9h2M9 13h6M9 17h4"/>',
  ],
  // Data: database, then one more ring
  data: [
    '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 9c0 1.7 3.6 3 8 3s8-1.3 8-3"/><path d="M4 15c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  ],
  // Code: brackets, then they spread apart
  code: [
    '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    '<path d="M5 8l-4 4 4 4M19 8l4 4-4 4M14 5l-4 14"/>',
  ],
  // Join all parts first: separate blocks, then one joined block
  'join all parts first, then open': [
    '<rect x="2" y="8" width="7" height="8" rx="2"/><rect x="15" y="8" width="7" height="8" rx="2"/>',
    '<rect x="2" y="8" width="20" height="8" rx="2"/><path d="M12 8v8"/>',
  ],
  // Images: frame with a mountain, then a sun appears
  images: [
    '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
    '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="16" cy="9" r="1.5"/><path d="M21 16l-6-4-7 7"/>',
  ],
  // Video: camera, then a play symbol
  video: [
    '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
    '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M8 10l4 2-4 2z"/>',
  ],
  // Audio: note, then sound waves
  audio: [
    '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="M22 10v2M2 9v4"/>',
  ],
  // Archives: box with a lid, then the lid lifts
  archives: [
    '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
    '<rect x="3" y="2" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
  ],
  // Office: briefcase, then the clasp opens
  office: [
    '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18M11 12h2v2h-2z"/>',
  ],
  // Anything else: plus, then an asterisk
  'anything else': [
    '<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>',
    '<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M6.3 17.7l2.8-2.8M14.9 9.1l2.8-2.8"/>',
  ],
  // Privacy: cloud with a slash (nothing is uploaded), then a laptop (the file stays on your device)
  privacy: [
    '<path d="M7.5 18h9.2a3.8 3.8 0 0 0 .4-7.6A5.5 5.5 0 0 0 6.9 9.4 3.2 3.2 0 0 0 7.5 18z"/><path d="M4 4l16 16"/>',
    '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/>',
  ],
  // Solved Queries: puzzle with a check circle, then the check mark appears
  'solved queries': [
    '<path d="M3 3H10A2 2 0 0 1 14 3H21V10A2 2 0 0 1 21 14V21H14A2 2 0 0 1 10 21H3V14A2 2 0 0 1 3 10Z"/><circle cx="12" cy="12" r="4.5" style="fill:var(--surface)"/>',
    '<path d="M3 3H10A2 2 0 0 1 14 3H21V10A2 2 0 0 1 21 14V21H14A2 2 0 0 1 10 21H3V14A2 2 0 0 1 3 10Z"/><circle cx="12" cy="12" r="4.5" style="fill:var(--surface)"/><path d="M9.8 12.2l1.6 1.6 3-3.2"/>',
  ],
  // FAQ: question mark, then an exclamation mark
  'frequently asked questions': [
    '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6"/><path d="M12 17h.01"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><path d="M12 16h.01"/>',
  ],
    'join split parts': [
    '<rect x="2" y="3" width="6" height="5" rx="1.5"/><rect x="2" y="9.5" width="6" height="5" rx="1.5"/><rect x="2" y="16" width="6" height="5" rx="1.5"/><path d="M8 5.5h2a4 4 0 0 1 4 4v1.5M8 12h6M8 18.5h2a4 4 0 0 0 4-4v-1.5"/><rect x="14" y="8.5" width="8" height="7" rx="1.5"/>',
    '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M8 12.2l2.6 2.6L16 9.4"/>',
  ],
  'how to guide': [
    '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 5v16M9 8h6"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><circle cx="12" cy="17.5" r=".6"/>',
  ],
  '4 easy steps': [
    '<path d="M4 6h2M4 12h2M4 18h2"/><path d="M9 6h11M9 12h11M9 18h11"/>',
    '<path d="M5 4v16"/><path d="M5 5h11l-2 3.5 2 3.5H5"/>',
  ],
  'windows, mac, linux & other devices': [
    '<rect x="2" y="4" width="13" height="10" rx="2"/><path d="M6 19h5M8.5 14v5"/><rect x="17" y="8" width="5" height="10" rx="1.5"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  ],
  'windows': [
    '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18M3 12h18"/>',
    '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18M3 12h18"/><rect x="12.5" y="3.5" width="8" height="8" fill="currentColor" stroke="none" opacity=".35"/>',
  ],
  'mac': [
    '<rect x="4" y="5" width="16" height="11" rx="1.8"/><path d="M2 19h20"/>',
    '<rect x="4" y="5" width="16" height="11" rx="1.8"/><path d="M2 19h20M19 2.5v3M17.5 4h3"/>',
  ],
  'linux': [
    '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>',
    '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3"/><path d="M13 15h4" stroke-width="2.8"/>',
  ],
  'other devices': [
    '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2M12 8.5v6M9.5 12l2.5 2.5 2.5-2.5"/>',
  ],
  'did it work?': [
    '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 9.5"/>',
    '<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>',
  ],
  'something went wrong?': [
    '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.5"/>',
    '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5a2.1 2.1 0 0 0 3 3l5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.5-.5-2.4z"/>',
  ],
  'coming soon': [
    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    '<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>',
  ],
};

/** Visible text of a heading. Skips child elements such as the step number and the icon. */
function headingKey(heading: Element): string {
  return Array.from(heading.childNodes)
    .filter((node) => node.nodeType === Node.TEXT_NODE)
    .map((node) => node.textContent ?? '')
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** Replaces the heading icons with the two-state drawings above. Call once at startup. */
export function initHeadingIcons(): void {
  document.querySelectorAll<SVGSVGElement>('h2 > .sec-icon, h3 > .sec-icon, h4 > .sec-icon').forEach((svg) => {
    const heading = svg.parentElement;
    if (!heading) return;
    const pair = ICONS[headingKey(heading)];
    if (!pair) return;
    svg.innerHTML = `<g class="ic-a">${pair[0]}</g><g class="ic-b">${pair[1]}</g>`;
  });
}