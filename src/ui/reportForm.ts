import { EMAILJS, EMAILJS_READY } from '../config/emailjs';

export type ReportKind = 'unsupported-format' | 'split-failed' | 'wrong-result' | 'other';

export interface ReportValues {
  kind: ReportKind;      // 'unsupported-format' | 'split-failed' | 'wrong-result' | 'other'
  extension: string; // normalized, jaise '.abc'
  details: string;
  email: string;
  withName: boolean; // "Include file name" checkbox
}

export interface ReportContext {
  fileName: string;
  detected: string;
  size: string;
  mode: string;
  value: string;
  browser: string;
}

export interface ValidationErrors {
  extension?: string;
  details?: string;
  email?: string;
}

export const KIND_LABELS: Record<ReportKind, string> = {
  'unsupported-format': 'Unsupported format',
  'split-failed': 'Split failed',
  'wrong-result': 'Wrong result',
  other: 'Other',
};

const KIND_ORDER: ReportKind[] = ['unsupported-format', 'split-failed', 'wrong-result', 'other'];

const EXT_RE = /^\.[a-z0-9]{1,10}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Anti-spam limits, checked in the browser. */
const COOLDOWN_MS = 60_000;
const DAILY_LIMIT = 5;
const LAST_KEY = 'fs-report-last';
const DAY_KEY = 'fs-report-day';

/** Makes sure the extension starts with exactly one dot. "abc" and ".abc" both become ".abc". */
export function normalizeExtension(raw: string): string {
  const body = raw.trim().replace(/^\.+/, '').toLowerCase();
  return body ? `.${body}` : '';
}

/** Only the active field is validated. The disabled field is ignored. */
export function validateReport(v: ReportValues): ValidationErrors {
  const errors: ValidationErrors = {};
  if (v.kind === 'unsupported-format') {
    if (!EXT_RE.test(normalizeExtension(v.extension))) {
      errors.extension = 'Enter a valid extension, for example .abc';
    }
  } else if (!v.details.trim()) {
    errors.details = 'Please describe the problem.';
  }
  if (!EMAIL_RE.test(v.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  return errors;
}

export function isValid(errors: ValidationErrors): boolean {
  return Object.keys(errors).length === 0;
}

/** Sends only the active field. The disabled field is never included. */
export function buildEmailParams(v: ReportValues, c: ReportContext): Record<string, string> {
  const unsupported = v.kind === 'unsupported-format';
  return {
    problem_type: KIND_LABELS[v.kind] ?? v.kind,
    extension: unsupported ? v.extension || '-' : '-',
    details: unsupported ? '-' : v.details.trim() || '-',
    reporter_email: v.email.trim(),
    file_name: v.withName ? c.fileName || '-' : 'Not shared',
    detected_type: c.detected || '-',
    file_size: c.size || '-',
    split_mode: c.mode && c.mode !== 'Choose' ? c.mode : '-',
    split_value: c.value || '-',
    browser: c.browser || '-',
    sent_at: new Date().toLocaleString('en-IN'),
  };
}

function readStore(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStore(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage blocked (private mode, settings). Limits are skipped in that case.
  }
}

function dayKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Returns a message if the user must wait or has used today's reports, otherwise null. */
export function checkLimits(now: number): string | null {
  const last = Number(readStore(LAST_KEY) ?? 0);
  const waitMs = COOLDOWN_MS - (now - last);
  if (waitMs > 0) {
    return `Please wait ${Math.ceil(waitMs / 1000)} seconds before sending another report.`;
  }
  const [day, count] = (readStore(DAY_KEY) ?? '').split('|');
  const sentToday = day === dayKey(new Date(now)) ? Number(count) || 0 : 0;
  if (sentToday >= DAILY_LIMIT) {
    return "You have reached today's limit for reports. Please try again tomorrow.";
  }
  return null;
}

/** Call only after a report was sent successfully. */
export function recordSend(now: number): void {
  writeStore(LAST_KEY, String(now));
  const today = dayKey(new Date(now));
  const [day, count] = (readStore(DAY_KEY) ?? '').split('|');
  const n = day === today ? (Number(count) || 0) + 1 : 1;
  writeStore(DAY_KEY, `${today}|${n}`);
}

export async function sendReport(params: Record<string, string>): Promise<void> {
  if (!EMAILJS_READY) throw new Error('EmailJS is not configured yet.');
//   console.log('EMailJS params', params);
  const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: EMAILJS.serviceId,
      template_id: EMAILJS.templateId,
      user_id: EMAILJS.publicKey,
      template_params: params,
    }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`EmailJS ${res.status}: ${detail}`);
  }
}

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

function setError(id: string, message: string | undefined): void {
  const el = byId<HTMLElement>(id);
  el.textContent = message ?? '';
  el.hidden = !message;
}

export function initReportForm(getContext: () => ReportContext): {
  open(fileExtension: string): void;
  close(): void;
} {
  const panel = byId<HTMLElement>('reportForm');
  const backdrop = byId<HTMLElement>('reportBackdrop');
  const kindWrap = byId<HTMLElement>('kindWrap');
  const kindBtn = byId<HTMLButtonElement>('kindBtn');
  const kindLabel = byId<HTMLElement>('kindLabel');
  const kindList = byId<HTMLElement>('kindList');
  const kind = byId<HTMLInputElement>('reportKind');
  const ext = byId<HTMLInputElement>('reportFormat');
  const details = byId<HTMLTextAreaElement>('reportText');
  const email = byId<HTMLInputElement>('reportEmail');
  const withName = byId<HTMLInputElement>('reportWithName');
  const honeypot = byId<HTMLInputElement>('reportWebsite');
  const send = byId<HTMLButtonElement>('reportSend');
  const status = byId<HTMLElement>('reportStatus');
  let sending = false;
  let closeTimer: number | undefined;
  let tickTimer: number | undefined;

  function values(): ReportValues {
    return {
      kind: kind.value as ReportKind,
      extension: ext.value,
      details: details.value,
      email: email.value,
      withName: withName.checked,
    };
  }

  function setStatus(text: string, tone: 'ok' | 'error' | ''): void {
    status.className = tone ? `report-status is-${tone}` : 'report-status';
    status.textContent = text;
  }

  /** Disables the inactive field. Its text is kept, so switching back does not lose it. */
  function refresh(): void {
    const v = values();
    const unsupported = v.kind === 'unsupported-format';
    ext.disabled = !unsupported;
    details.disabled = unsupported;

    const errors = validateReport(v);
    setError('reportFormatError', unsupported && ext.value.length > 1 ? errors.extension : undefined);
    setError('reportTextError', !unsupported && details.value ? errors.details : undefined);
    setError('reportEmailError', email.value ? errors.email : undefined);
    send.disabled = sending || !isValid(errors);
  }

  function markKind(): void {
    for (const li of Array.from(kindList.children) as HTMLElement[]) {
      li.setAttribute('aria-selected', String(li.dataset.id === kind.value));
    }
  }

  function setKindListOpen(open: boolean): void {
    kindList.hidden = !open;
    kindBtn.setAttribute('aria-expanded', String(open));
  }

  function pickKind(k: ReportKind): void {
    kind.value = k;
    kindLabel.textContent = KIND_LABELS[k];
    markKind();
    setKindListOpen(false);
    refresh();
  }

  function buildKindList(): void {
    kindList.innerHTML = '';
    for (const k of KIND_ORDER) {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.dataset.id = k;
      li.textContent = KIND_LABELS[k];
      li.tabIndex = 0;
      li.addEventListener('click', () => pickKind(k));
      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pickKind(k);
        }
      });
      kindList.appendChild(li);
    }
  }

  function stopSuccessTimers(): void {
    if (closeTimer !== undefined) window.clearTimeout(closeTimer);
    if (tickTimer !== undefined) window.clearInterval(tickTimer);
    closeTimer = undefined;
    tickTimer = undefined;
  }

  function open(fileExtension: string): void {
    stopSuccessTimers();
    ext.value = normalizeExtension(fileExtension) || '.';
    pickKind('unsupported-format');
    setStatus('', '');
    backdrop.classList.add('is-open');
    panel.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    ext.focus();
  }

  function close(): void {
    stopSuccessTimers();
    setKindListOpen(false);
    backdrop.classList.remove('is-open');
    panel.classList.remove('is-open');
    document.body.style.overflow = '';
  }

    /** Draws the success box inside the form. */
  function renderSuccess(left: number): void {
    const body = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = 'Report sent successfully!';
    const note = document.createElement('span');
    note.textContent = `Thank you for helping us improve. This form will close in ${left} second${left === 1 ? '' : 's'}.`;
    body.append(title, note);
    status.className = 'report-status is-ok';
    status.replaceChildren(body);
  }

  /** Success box with a countdown, then the form closes after 5 seconds. */
  function showSuccess(): void {
    stopSuccessTimers();
    let left = 5;
    renderSuccess(left);
    tickTimer = window.setInterval(() => {
      left -= 1;
      if (left > 0) renderSuccess(left);
    }, 1000);
    closeTimer = window.setTimeout(close, 5000);
  }

  buildKindList();
  pickKind('unsupported-format');

  kindBtn.addEventListener('click', () => setKindListOpen(!kindList.hidden));
  document.addEventListener('click', (e) => {
    if (!kindWrap.contains(e.target as Node)) setKindListOpen(false);
  });

  // The dot is always kept at the start. Deleting it puts it back.
  ext.addEventListener('input', () => {
    ext.value = `.${ext.value.replace(/^\.+/, '')}`;
    refresh();
  });
  for (const el of [details, email]) el.addEventListener('input', refresh);
  withName.addEventListener('change', refresh);

  byId<HTMLElement>('reportClose').addEventListener('click', close);
  backdrop.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!kindList.hidden) setKindListOpen(false);
    else close();
  });

    send.addEventListener('click', async () => {
    const v = values();
    if (!isValid(validateReport(v))) return;

    // Honeypot: humans never see this field. If a bot filled it, pretend success and send nothing.
    if (honeypot.value.trim() !== '') {
      showSuccess();
      return;
    }

    const now = Date.now();
    const limitMessage = checkLimits(now);
    if (limitMessage) {
      setStatus(limitMessage, 'error');
      return;
    }

    sending = true;
    send.textContent = 'Sending...';
    setStatus('', '');
    refresh();
    try {
      await sendReport(buildEmailParams(v, getContext()));
      recordSend(now);
      details.value = '';
      ext.value = '.';
      email.value = '';
      withName.checked = false;
      pickKind('unsupported-format');
      showSuccess();
    } catch (err) {
      console.error(err);
      const reason = err instanceof Error ? err.message : '';
      setStatus(`Could not send the report. ${reason}`.trim(), 'error');
    } finally {
      sending = false;
      send.textContent = 'Send report';
      refresh();
    }
  });

  return { open, close };
}