import { FILE_KINDS, TEXT_KIND } from './detect/signatures';
import { modesFor } from './registry';
import type { DetectedFile } from './types';

/**
 * Every extension the app can split (at least one mode applies to it).
 * Lowercase, no duplicates, sorted.
 */
export function supportedExtensions(): string[] {
  const set = new Set<string>();
  for (const kind of [...FILE_KINDS, TEXT_KIND]) {
    // modesFor only reads detected.kind, so a partial object is enough here.
    if (modesFor({ kind } as DetectedFile).length === 0) continue;
    for (const ext of kind.extensions) set.add(ext.toLowerCase());
  }
  return [...set].sort();
}

/** Shows one less than the real total, as "N+" (for example 40 extensions shows "39+"). */
export function formatCountLabel(total: number): string {
  return `${Math.max(0, total - 1)}+`;
}