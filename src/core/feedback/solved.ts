export interface SolvedItem {
  readonly date: string; // YYYY-MM-DD
  readonly category: string;
  readonly summary: string;
}

export interface SolvedData {
  readonly solvedAllTime: number;
  readonly items: readonly SolvedItem[];
}

const DAY = 86_400_000;
export const RETENTION_DAYS = 30;
export const SHOW_LATEST = 3;
export const QUIET_DAYS = 7;
export const ROTATE_DAYS = 3;

export const FALLBACK_MESSAGES = [
  'The software is working so well that nobody has any issues.',
  'No new problem reports right now. Everything is running smoothly.',
  'Files are splitting smoothly and there is no pending queue.',
] as const;

/** Entries newer than the retention window, newest first. */
export function activeItems(data: SolvedData, now: Date): SolvedItem[] {
  const cutoff = now.getTime() - RETENTION_DAYS * DAY;
  return data.items
    .filter((i) => Date.parse(i.date) >= cutoff)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

export function visibleItems(data: SolvedData, now: Date): SolvedItem[] {
  return activeItems(data, now).slice(0, SHOW_LATEST);
}

/** How many solved queries are not shown in the list. */
export function hiddenCount(data: SolvedData, now: Date): number {
  return Math.max(0, data.solvedAllTime - visibleItems(data, now).length);
}

/** Shown only after QUIET_DAYS without a new solved entry. Changes every ROTATE_DAYS. */
export function fallbackMessage(data: SolvedData, now: Date): string | null {
  const latest = data.items.reduce((max, i) => Math.max(max, Date.parse(i.date)), 0);
  if (now.getTime() - latest < QUIET_DAYS * DAY) return null;
  const slot = Math.floor(now.getTime() / (ROTATE_DAYS * DAY));
  return FALLBACK_MESSAGES[slot % FALLBACK_MESSAGES.length]!;
}