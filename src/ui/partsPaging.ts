/** Parts up to this count are listed on the page. More than this opens the parts panel. */
export const INLINE_MAX_PARTS = 10;
const MIN_ROWS = 1;

export function needsPanel(count: number): boolean {
  return count > INLINE_MAX_PARTS;
}

/**
 * How many table rows fit in the list area of the panel, given the measured
 * height of the list, its header row, and one body row. 2px is for the borders.
 */
export function fitRows(listPx: number, headPx: number, rowPx: number): number {
  const fit = Math.floor((listPx - headPx - 2) / rowPx);
  return Math.max(MIN_ROWS, fit);
}

export function pageCount(total: number, perPage: number): number {
  return Math.max(1, Math.ceil(total / perPage));
}

export function clampPage(page: number, perPage: number, total: number): number {
  return Math.min(Math.max(0, page), pageCount(total, perPage) - 1);
}

export function pageRange(page: number, perPage: number, total: number): { start: number; end: number } {
  const start = clampPage(page, perPage, total) * perPage;
  return { start, end: Math.min(start + perPage, total) };
}

/** Page numbers to show, with 'gap' where pages are skipped. compact is for phones. */
export function pageItems(current: number, total: number, compact = false): Array<number | 'gap'> {
  if (compact) {
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    if (current <= 3) return [1, 2, 3, 'gap', total];
    if (current >= total - 2) return [1, 'gap', total - 2, total - 1, total];
    return [1, 'gap', current, 'gap', total];
  }
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, 'gap', total];
  if (current >= total - 3) return [1, 'gap', total - 4, total - 3, total - 2, total - 1, total];
  return [1, 'gap', current - 1, current, current + 1, 'gap', total];
}

/**
 * Shortens a file name from the middle, keeping the PART number and the extension.
 * `fits` tells whether a candidate string fits the available width.
 * Example: test.txt_PART001.txt -> te...PART001.txt
 */
export function shortenName(name: string, fits: (text: string) => boolean): string {
  if (fits(name)) return name;
  const tailMatch = /PART\d+.*$/i.exec(name);
  const tail = tailMatch ? tailMatch[0] : name.slice(-8);
  let head = name.slice(0, name.length - tail.length);
  while (head.length > 0 && !fits(`${head}...${tail}`)) head = head.slice(0, -1);
  return `${head}...${tail}`;
}