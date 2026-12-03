import { describe, it, expect } from 'vitest';
import {
    needsPanel,
    fitRows,
    pageCount,
    clampPage,
    pageRange,
    pageItems,
    shortenName,
} from './partsPaging';

describe('parts paging', () => {
    it('uses the panel only above 10 parts', () => {
        expect(needsPanel(10)).toBe(false);
        expect(needsPanel(11)).toBe(true);
    });

    it('fits rows into the measured list height', () => {
        expect(fitRows(500, 40, 50)).toBe(9);
        expect(fitRows(100, 40, 50)).toBe(1);
    });

    it('counts pages and clamps the page', () => {
        expect(pageCount(0, 10)).toBe(1);
        expect(pageCount(137, 20)).toBe(7);
        expect(clampPage(99, 20, 137)).toBe(6);
        expect(pageRange(6, 20, 137)).toEqual({ start: 120, end: 137 });
    });

    it('shows page numbers with gaps', () => {
        expect(pageItems(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
        expect(pageItems(1, 20)).toEqual([1, 2, 3, 4, 5, 'gap', 20]);
        expect(pageItems(10, 20)).toEqual([1, 'gap', 9, 10, 11, 'gap', 20]);
        expect(pageItems(18, 20)).toEqual([1, 'gap', 16, 17, 18, 19, 20]);
        expect(pageItems(16, 31, true)).toEqual([1, 'gap', 16, 'gap', 31]);
    });

    it('shows compact page numbers with gaps', () => {
        expect(pageItems(1, 5, true)).toEqual([1, 2, 3, 4, 5]);
        expect(pageItems(1, 7, true)).toEqual([1, 2, 3, 'gap', 7]);
        expect(pageItems(1, 20, true)).toEqual([1, 2, 3, 'gap', 20]);
        expect(pageItems(10, 20, true)).toEqual([1, 'gap', 10, 'gap', 20]);
        expect(pageItems(16, 31, true)).toEqual([1, 'gap', 16, 'gap', 31]);
        expect(pageItems(31, 31, true)).toEqual([1, 'gap', 29, 30, 31]);
    });

    it('shortens long names from the middle and keeps PART number', () => {
        expect(shortenName('test.txt_PART001.txt', (s) => s.length <= 16)).toBe('te...PART001.txt');
        expect(shortenName('short.txt', () => true)).toBe('short.txt');
    });
});