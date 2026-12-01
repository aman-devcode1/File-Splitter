export type ReportKind = 'split-failed' | 'wrong-result' | 'unsupported-format' | 'other';

export interface ReportInput {
  readonly kind: ReportKind;
  readonly version: string;
  readonly now: Date;
  readonly extension: string;
  readonly detectedLabel: string;
  readonly detectionMethod: string;
  readonly sizeBytes: number;
  readonly modeId: string | null;
  readonly value: string | null;
  readonly errorText: string | null;
  readonly browser: string;
  readonly description: string;
  readonly requestedFormat: string | null;
  readonly includeFileName: boolean;
  readonly fileName: string;
}

const MAX_TEXT = 500;

export function sizeBucket(bytes: number): string {
  if (bytes < 1_000_000) return 'under 1 MB';
  if (bytes < 10_000_000) return '1 MB to 10 MB';
  if (bytes < 100_000_000) return '10 MB to 100 MB';
  return 'over 100 MB';
}

export function buildReport(input: ReportInput): string {
  const lines = [
    '---',
    'app: File Splitter',
    `version: ${input.version}`,
    `date: ${input.now.toISOString()}`,
    '---',
    '',
    `kind: ${input.kind}`,
    `extension: ${input.extension || 'none'}`,
    `detected: ${input.detectedLabel}`,
    `detection: ${input.detectionMethod}`,
    `size: ${sizeBucket(input.sizeBytes)}`,
    `mode: ${input.modeId ?? 'none'}`,
    `value: ${input.value ?? 'none'}`,
    `browser: ${input.browser}`,
  ];
  if (input.includeFileName) lines.push(`file: ${input.fileName}`);
  if (input.requestedFormat) lines.push(`requested-format: ${input.requestedFormat.slice(0, 40)}`);
  if (input.errorText) {
    lines.push(`error: ${input.errorText.replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT)}`);
  }
  const problem = input.description.replace(/\r/g, '').trim().slice(0, MAX_TEXT);
  lines.push('', '## Problem', problem || 'none', '');
  return lines.join('\n');
}

export function reportFileName(now: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  const day = `${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}`;
  return `file-splitter-report-${day}-${p(now.getHours())}${p(now.getMinutes())}.md`;
}