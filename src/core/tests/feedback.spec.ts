import { describe, expect, it } from 'vitest';
import { activeItems, visibleItems, hiddenCount, fallbackMessage, FALLBACK_MESSAGES } from '../feedback/solved';
import { buildReport, reportFileName, sizeBucket } from '../feedback/report';

const DAY = 86_400_000;
const now = new Date('2026-11-22T10:00:00Z');
const daysAgo = (d: number) => new Date(now.getTime() - d * DAY).toISOString().slice(0, 10);

describe('solved list', () => {
  it('hides entries older than 30 days', () => {
    const data = { solvedAllTime: 2, items: [
      { date: daysAgo(31), category: 'A', summary: 'old' },
      { date: daysAgo(2), category: 'B', summary: 'new' },
    ] };
    expect(activeItems(data, now).map((i) => i.summary)).toEqual(['new']);
  });

  it('shows the latest 3 and counts the rest', () => {
    const items = [1, 2, 3, 4, 5].map((d) => ({ date: daysAgo(d), category: 'X', summary: `s${d}` }));
    const data = { solvedAllTime: 9, items };
    expect(visibleItems(data, now).map((i) => i.summary)).toEqual(['s1', 's2', 's3']);
    expect(hiddenCount(data, now)).toBe(6);
  });

  it('shows no fallback message when something was solved recently', () => {
    const data = { solvedAllTime: 1, items: [{ date: daysAgo(3), category: 'X', summary: 's' }] };
    expect(fallbackMessage(data, now)).toBeNull();
  });

  it('shows a fallback after 7 quiet days, the same message on the same day', () => {
    const data = { solvedAllTime: 1, items: [{ date: daysAgo(10), category: 'X', summary: 's' }] };
    const m1 = fallbackMessage(data, now);
    expect(FALLBACK_MESSAGES).toContain(m1);
    expect(fallbackMessage(data, now)).toBe(m1);
  });

  it('changes the fallback message after the rotation period', () => {
    const data = { solvedAllTime: 0, items: [] };
    const later = new Date(now.getTime() + 3 * DAY);
    expect(fallbackMessage(data, later)).not.toBe(fallbackMessage(data, now));
  });
});

describe('report', () => {
  const base = {
    kind: 'split-failed' as const,
    version: '0.1.0',
    now,
    extension: '.xlsx',
    detectedLabel: 'Excel spreadsheet',
    detectionMethod: 'signature',
    sizeBytes: 5_000_000,
    modeId: 'xlsx-rows',
    value: '11',
    errorText: 'boom\nline two',
    browser: 'Chrome',
    description: 'table bada hai',
    requestedFormat: null,
    includeFileName: false,
    fileName: 'secret-name.xlsx',
  };

  it('never includes the file name by default', () => {
    expect(buildReport(base)).not.toContain('secret-name.xlsx');
  });

  it('includes the fixed fields and cleans the error text', () => {
    const md = buildReport(base);
    expect(md).toContain('mode: xlsx-rows');
    expect(md).toContain('size: 1 MB to 10 MB');
    expect(md).toContain('error: boom line two');
    expect(md).toContain('## Problem\ntable bada hai');
  });

  it('adds the file name only when asked', () => {
    expect(buildReport({ ...base, includeFileName: true })).toContain('file: secret-name.xlsx');
  });

  it('builds the file name from local time', () => {
    expect(reportFileName(new Date(2026, 10, 22, 9, 5))).toBe('file-splitter-report-20261122-0905.md');
  });

  it('buckets sizes', () => {
    expect(sizeBucket(500_000)).toBe('under 1 MB');
    expect(sizeBucket(200_000_000)).toBe('over 100 MB');
  });
});