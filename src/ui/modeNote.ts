import type { DetectedFile } from '../core/types';
import type { ModeDefinition } from '../core/registry';

/**
 * Shows a short note under the mode help when the chosen format needs a warning.
 * The modes themselves are not changed here. This only explains them.
 * HEIC is no longer here: it is now cut as a picture like JPG and PNG.
 */

/** Notes for text-structured formats where only Byte split is offered. */
const NOTES: Record<string, string> = {
  json:
    'JSON is text with a strict structure. A byte part is not valid JSON on its own, so it cannot be opened or parsed. ' +
    'Join all parts to get the identical original file.',
  xml:
    'XML is text with a strict structure. A byte part is not valid XML on its own, so it cannot be opened or parsed. ' +
    'Join all parts to get the identical original file.',
  html:
    'HTML is a web page. A byte part will not load as a page on its own. ' +
    'Join all parts to get the identical original file.',
  code:
    'Source code is text with a strict structure. A byte part will not run or compile on its own. ' +
    'Join all parts to get the identical original file.',
};

/** Used for any other format where only Byte split is offered. */
const ONLY_BYTES =
  'Parts will not open on their own. Join all parts to get the identical original file.';

/**
 * Shows or hides the note. Pass null for both arguments to hide it (for example on Reset).
 * The note element is <p id="modeNote"> in index.html.
 */
export function showModeNote(detected: DetectedFile | null, modes: readonly ModeDefinition[]): void {
  const el = document.getElementById('modeNote');
  if (!el) return;

  let text: string | null = null;
  if (detected) {
    const id = detected.kind.id;
    if (NOTES[id]) {
      text = NOTES[id];
    } else if (modes.length === 1 && modes[0].id === 'bytes') {
      text = ONLY_BYTES;
    }
  }

  el.textContent = text ?? '';
  el.hidden = text === null;
}