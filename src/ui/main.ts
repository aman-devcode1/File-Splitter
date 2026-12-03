import {
    detectFile,
    modesFor,
    parseModeInput,
    splitFile,
    estimateSeconds,
    describeEstimate,
    itemTotal,
    type DetectedFile,
    type ModeDefinition,
    type SplitPart,
    formatClock,
    mediaDuration,
} from '../core';
import type { ByteUnit } from '../core/shared/byte-split';
import { visibleItems, hiddenCount, fallbackMessage, type SolvedData } from '../core/feedback/solved';
import solvedJson from '../data/solved.json';
import { initReportForm } from './reportForm';
import { supportedExtensions, formatCountLabel } from '../core/formats';
import { initMotion } from './motion';
import './motion.css';
import { initHeadingIcons } from './icons';
import { initTheme } from './theme';

import '@fontsource/philosopher/400.css';
import '@fontsource/philosopher/700.css';
import { initNav } from './nav';
import { showModeNote } from './modeNote';
import { initJoinGuide } from './joinGuide';
import { initReportInert } from './reportInert';
import { initFocusTrap } from './focusTrap';
import { needsPanel, pageCount, pageRange, clampPage, shortenName, pageItems, fitRows } from './partsPaging';
import { initJoinReveal } from './joinReveal';

const solvedData = solvedJson as SolvedData;

const $ = <T extends HTMLElement>(id: string): T => {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing element #${id} in index.html`);
    return el as T;
};

/** Scrolls a section to the top of the screen, below the sticky header. */
function scrollToSection(el: HTMLElement): void {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

const els = {
    dropzone: $<HTMLElement>('dropzone'),
    picker: $<HTMLInputElement>('picker'),
    browse: $<HTMLButtonElement>('browse'),
    fileinfo: $<HTMLElement>('fileinfo'),
    fname: $<HTMLElement>('fname'),
    fsize: $<HTMLElement>('fsize'),
    ftype: $<HTMLElement>('ftype'),
    setup: $<HTMLElement>('setup'),
    mode: $<HTMLInputElement>('mode'),
    modeBtn: $<HTMLButtonElement>('modeBtn'),
    modeLabel: $<HTMLElement>('modeLabel'),
    modeList: $<HTMLElement>('modeList'),
    modeHelp: $<HTMLElement>('modeHelp'),
    valueField: $<HTMLElement>('valueField'),
    value: $<HTMLInputElement>('value'),
    valueLabel: $<HTMLElement>('valueLabel'),
    unit: $<HTMLSelectElement>('unit'),
    unitField: $<HTMLElement>('unitField'),
    inputHelp: $<HTMLElement>('inputHelp'),
    presets: $<HTMLElement>('presets'),
    error: $<HTMLElement>('error'),
    split: $<HTMLElement>('split'),
    splitBtn: $<HTMLButtonElement>('splitBtn'),
    estimate: $<HTMLElement>('estimate'),
    progress: $<HTMLElement>('progress'),
    reset: $<HTMLButtonElement>('reset'),
    result: $<HTMLElement>('result'),
    summary: $<HTMLElement>('summary'),
    partRows: $<HTMLElement>('partRows'),
    zipAll: $<HTMLButtonElement>('zipAll'),
    partsOpen: $<HTMLButtonElement>('partsOpen'),
    partsTable: $<HTMLElement>('partsTable'),
    partsBackdrop: $<HTMLElement>('partsBackdrop'),
    partsPanel: $<HTMLElement>('partsPanel'),
    partsTitle: $<HTMLElement>('partsTitle'),
    partsClose: $<HTMLButtonElement>('partsClose'),
    partsZip: $<HTMLButtonElement>('partsZip'),
    panelRange: $<HTMLElement>('panelRange'),
    panelList: $<HTMLElement>('panelList'),
    panelRows: $<HTMLElement>('panelRows'),
    pageNums: $<HTMLElement>('pageNums'),
    pagePrev: $<HTMLButtonElement>('pagePrev'),
    pageNext: $<HTMLButtonElement>('pageNext'),
    valueSuffix: $<HTMLElement>('valueSuffix'),
    durationRow: $<HTMLElement>('fdurationRow'),
    duration: $<HTMLElement>('fduration'),
    codecTip: $<HTMLElement>('codecTip'),
};

interface Preset {
    readonly label: string;
    readonly value: string;
    readonly unit?: ByteUnit;
}

const countLabels: Record<string, string> = {
    'pdf-pages': 'Pages per part',
    'zip-entries': 'Files per part',
    'text-lines': 'Lines per part',
    'docx-paragraphs': 'Paragraphs per part',
    'xlsx-rows': 'Rows per part',
    'image-h-count': 'Number of horizontal parts',
    'image-v-count': 'Number of vertical parts',
    'pptx-slides': 'Slides per part',
    'epub-chapters': 'Chapters per part',
    'odf': 'Items per part',
    'subtitle-cues': 'Cues per part',
    'csv-rows': 'Rows per part',
    'archive-entries': 'Files per part',
};

const countNouns: Record<string, string> = {
    'pdf-pages': 'pages',
    'zip-entries': 'files',
    'text-lines': 'lines',
    'docx-paragraphs': 'paragraphs',
    'xlsx-rows': 'rows',
    'pptx-slides': 'slides',
    'epub-chapters': 'chapters',
    'odf': 'items',
    'subtitle-cues': 'cues',
    'csv-rows': 'rows',
    'archive-entries': 'files',
};

const BYTE_PRESETS: Preset[] = [
    { label: '1 MB', value: '1', unit: 'MB' },
    { label: '10 MB', value: '10', unit: 'MB' },
    { label: '100 MB', value: '100', unit: 'MB' },
    { label: '1 GB', value: '1', unit: 'GB' },
];

const TIME_PRESETS: Preset[] = [
    { label: '30 sec', value: '30' },
    { label: '1 min', value: '60' },
    { label: '5 min', value: '300' },
    { label: '10 min', value: '600' },
];

const CONFIRM_ABOVE_PARTS = 10_000;
const WARN_ABOVE_PARTS = 500;

let file: File | null = null;
let detected: DetectedFile | null = null;
let modes: ModeDefinition[] = [];
let urls: string[] = [];
/** Items in the file for the current count mode. null while loading. */
let total: number | null = null;
/** Changes on every mode or file change, so a late itemTotal result is ignored. */
let modeRun = 0;
/** Changes on every new file, so a late detection result is ignored. */
let runId = 0;
/** The parts of the current result, and the download links shown in the table. */
let currentParts: SplitPart[] = [];
let rowLinks: HTMLAnchorElement[] = [];
/** Indexes of parts downloaded at least once, so the button can say "Download again". */
let downloaded = new Set<number>();
/** The panel's current page, and how many rows fit on one page. */
let panelPage = 0;
let panelPerPage = 10;
/** The button or control that opened the panel, so focus can return to it. */
let panelOpener: HTMLElement | null = null;
/** Rows drawn first when measuring the panel, before the real count is known. */
const PANEL_SAMPLE_ROWS = 10;
/** Above this size, the browser may run out of memory while splitting. */
const LARGE_FILE_BYTES = 500 * 1024 * 1024;
const SPLIT_FAILED = 'The split could not be completed. Try a larger part size, or try again.';
const READ_FAILED = 'The file could not be read. Try again, or choose another file.';

/** Converts a caught error into a short user-facing message. */
function friendlyError(e: unknown): string {
    if (e instanceof Error) {
        const m = e.message;
        if (m.includes('Out of memory') || m.includes('OOM')) return 'Your browser ran out of memory. Close other tabs and try a larger part size.';
        if (m.includes('Failed to fetch') || m.includes('network')) return 'A network error occurred. Check your connection and try again.';
        if (m.includes('Worker') || m.includes('worker')) return 'A background task failed. Please try again.';
        if (m.includes('WASM') || m.includes('wasm')) return 'The archive engine failed to load. Reload the page and try again.';
    }
    return SPLIT_FAILED;
}

function isImageCount(mode: ModeDefinition): boolean {
    return mode.engine === 'image-h-count' || mode.engine === 'image-v-count';
}

function fmt(bytes: number): string {
    if (bytes < 1000) return `${bytes} B`;
    const units = ['KB', 'MB', 'GB', 'TB'];
    let v = bytes;
    let i = -1;
    do { v /= 1000; i++; } while (v >= 1000 && i < units.length - 1);
    return `${v.toFixed(v < 10 ? 2 : 1)} ${units[i]}`;
}

function setError(msg: string): void {
    els.error.textContent = msg;
    els.error.hidden = msg === '';
}

function clearResult(): void {
    for (const u of urls) URL.revokeObjectURL(u);
    urls = [];
    currentParts = [];
    rowLinks = [];
    downloaded = new Set<number>();
    panelPage = 0;
    closeParts();
    els.result.hidden = true;
    els.partRows.innerHTML = '';
    els.partsOpen.hidden = true;
    els.partsTable.hidden = false;
    els.zipAll.hidden = true;
}

function currentMode(): ModeDefinition | undefined {
    return modes.find((m) => m.id === els.mode.value);
}

function labelFor(mode: ModeDefinition): string {
    switch (mode.input) {
        case 'bytes': return 'Part size';
        case 'seconds': return 'Seconds per clip';
        case 'percent': return 'Share of the first part';
        case 'none': return '';
        default: return countLabels[mode.engine] ?? 'Items per part';
    }
}

function hintFor(mode: ModeDefinition): string {
    switch (mode.input) {
        case 'bytes': return 'Part size, for example 10 MB or 2.5 GB.';
        case 'seconds': return 'Length of each clip in seconds, for example 60. Cuts happen at the nearest keyframe.';
        case 'percent': return 'Please type a number between 1 and 99 (for example 40). Decimals and minus signs are not allowed.';
        case 'none': return 'No input needed. This option always makes 2 parts.';
        default: return 'How many items go into each part, for example 10.';
    }
}

function totalHint(mode: ModeDefinition, n: number): string {
    if (isImageCount(mode)) {
        const side = mode.engine === 'image-h-count' ? 'tall' : 'wide';
        return `This image is ${n} pixels ${side}. Enter ${mode.min ?? 1} to ${n}.`;
    }
    return `This file has ${n} ${countNouns[mode.engine] ?? 'items'} in total. Enter 1 to ${n}.`;
}

const report = initReportForm(() => ({
    fileName: file?.name ?? '',
    detected: els.ftype.textContent ?? '',
    size: els.fsize.textContent ?? '',
    mode: modes.length ? (currentMode()?.label ?? '') : '',
    value: els.value.value,
    browser: browserName(),
}));

/** Quick options. Count modes (not images) get options relative to the file total. */
function presetsFor(mode: ModeDefinition): Preset[] {
    if (mode.input === 'bytes') return BYTE_PRESETS;
    if (mode.input === 'seconds') return TIME_PRESETS;
    if (mode.input === 'count' && total !== null && !isImageCount(mode)) {
        const half = Math.max(1, Math.ceil(total / 2));
        const all: Preset[] = [
            { label: '1', value: '1' },
            { label: 'Half', value: String(half) },
            { label: 'All', value: String(total) },
        ];
        return all.filter((p, i, arr) => arr.findIndex((q) => q.value === p.value) === i);
    }
    return [];
}

function renderPresets(mode: ModeDefinition): void {
    els.presets.innerHTML = '';
    for (const p of presetsFor(mode)) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.textContent = p.label;
        b.addEventListener('click', () => {
            els.value.value = p.value;
            if (p.unit) els.unit.value = p.unit;
            checkInput();
        });
        els.presets.appendChild(b);
    }
}

function renderModes(): void {
    els.modeList.innerHTML = '';
    modes.forEach((m, i) => {
        const li = document.createElement('li');
        li.setAttribute('role', 'option');
        li.dataset.id = m.id;
        li.textContent = m.label;
        li.tabIndex = 0;
        li.addEventListener('click', () => pickMode(m.id));
        li.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickMode(m.id); }
        });
        els.modeList.appendChild(li);
        if (i === 0) els.mode.value = m.id;
    });
    els.modeLabel.textContent = modes[0]?.label ?? 'Choose';
    markSelected();
    void onModeChanged();
    showModeNote(detected, modes);
}

function markSelected(): void {
    for (const li of Array.from(els.modeList.children) as HTMLElement[]) {
        li.setAttribute('aria-selected', String(li.dataset.id === els.mode.value));
    }
}

function setListOpen(open: boolean): void {
    els.modeList.hidden = !open;
    els.modeBtn.setAttribute('aria-expanded', String(open));
}

function pickMode(id: string): void {
    els.mode.value = id;
    els.modeLabel.textContent = modes.find((m) => m.id === id)?.label ?? '';
    markSelected();
    setListOpen(false);
    void onModeChanged();
}

/** Loads the total for a count mode, then redraws the input. Late results are ignored. */
async function onModeChanged(): Promise<void> {
    const run = ++modeRun;
    total = null;
    const mode = currentMode();
    if (mode && file && mode.input === 'count') {
        const f = file;
        let t: number | null = null;
        try {
            t = await itemTotal(mode, file, detected!);
        } catch {
            t = null;
        }
        if (run !== modeRun || f !== file) return;
        total = t;
    }
    renderInput();
}

function renderInput(): void {
    const mode = currentMode();
    if (!mode) return;

    els.modeHelp.textContent = mode.help;
    els.unitField.hidden = mode.input !== 'bytes';
    els.valueField.hidden = mode.input === 'none';
    if (mode.input === 'bytes' && mode.defaultUnit) els.unit.value = mode.defaultUnit;
    els.valueLabel.textContent = labelFor(mode);
    els.valueSuffix.hidden = mode.input !== 'percent' && mode.input !== 'seconds';
    els.valueSuffix.textContent = mode.input === 'seconds' ? 'sec' : '%';

    if (mode.input === 'count' && total !== null) {
        els.value.value = String(mode.min ?? 1);
        els.inputHelp.textContent = totalHint(mode, total);
    } else {
        els.value.value = mode.input === 'none' ? '' : mode.defaultValue;
        els.inputHelp.textContent = hintFor(mode);
    }

    renderPresets(mode);
    checkInput();
}

function validate(): { ok: true; value: number } | { ok: false; error: string } {
    const mode = currentMode();
    if (!mode) return { ok: false, error: 'Choose a split mode.' };
    if (mode.input === 'none') return { ok: true, value: 0 };
    const r = parseModeInput(mode, els.value.value, els.unit.value as ByteUnit, total ?? undefined);
    return r.ok ? { ok: true, value: r.value } : { ok: false, error: r.error };
}

/** Shows the validation error live while the user types, then updates the estimate. */
function checkInput(): void {
    const v = validate();
    setError(v.ok ? '' : v.error);
    updateEstimate();
}

/** How many parts a valid value creates, or null if it cannot be known yet. */
function partCountFor(mode: ModeDefinition, value: number): number | null {
    if (!file) return null;
    switch (mode.input) {
        case 'bytes': return Math.ceil(file.size / value);
        case 'none':
        case 'percent': return 2;
        case 'count':
            if (isImageCount(mode)) return value;
            return total === null ? null : Math.ceil(total / value);
        default: return null;
    }
}

function updateEstimate(): void {
    const mode = currentMode();
    if (!file || !mode) {
        els.estimate.textContent = '';
        return;
    }
    if (file.size === 0) {
        els.estimate.textContent = 'This file is empty, so there is nothing to split.';
        return;
    }

    const time = describeEstimate(estimateSeconds(mode.engine, file.size));
    let partsText = '';
    const v = validate();
    if (v.ok) {
        const n = partCountFor(mode, v.value);
        if (n !== null) {
            partsText = `This will create ${n} ${n === 1 ? 'part' : 'parts'}. `;
            if (n > WARN_ABOVE_PARTS) partsText += 'That is a lot of files, so consider a larger value. ';
        }
    }
    els.estimate.textContent = `${partsText}Estimated time: ${time} (depends on your device).`;
}

const UNSUPPORTED_MESSAGE = 'This file format is not supported for splitting.';

function setUnsupported(on: boolean): void {
    $<HTMLButtonElement>('modeBtn').disabled = on;
    $<HTMLInputElement>('value').disabled = on;
    $<HTMLButtonElement>('splitBtn').disabled = on;
    $<HTMLElement>('presets').hidden = on;
    $<HTMLElement>('estimate').hidden = on;
    $<HTMLElement>('reportOpen').hidden = !on;
    $<HTMLElement>('modeLabel').textContent = on ? 'Not available for this format' : 'Choose';
    const err = $<HTMLElement>('splitError');
    err.hidden = !on;
    err.textContent = on ? UNSUPPORTED_MESSAGE : '';
    if (on) $<HTMLElement>('error').hidden = true;
}

async function loadFile(f: File): Promise<void> {
    const id = ++runId;
    modeRun++;
    setUnsupported(false);
    file = f;
    detected = null;
    modes = [];
    total = null;
    clearResult();
    setError('');
    els.fname.textContent = f.name;
    els.fsize.textContent = `${fmt(f.size)} (${f.size.toLocaleString('en-US')} bytes)`;
    els.ftype.textContent = 'Detecting...';
    els.fileinfo.hidden = false;
    updateLargeFileNote(f);
    els.setup.hidden = false;
    els.split.hidden = false;
    els.durationRow.hidden = true;
    els.codecTip.hidden = true;

    let d: DetectedFile;
    try {
        d = await detectFile(f);
    } catch (e) {
        if (id === runId) {
            els.ftype.textContent = 'Unknown (could not be read)';
            console.error(e);
            setError(friendlyError(e));
        }
        return;
    }
    if (id !== runId) return;

    detected = d;
    modes = modesFor(d);
    setUnsupported(modes.length === 0);
    els.ftype.textContent = `${d.kind.label} (${d.method === 'signature' ? 'checked from content' : 'from extension'})`;
    renderModes();
    scrollToSection(els.setup);

    const isVideoOrAudio = d.kind.category === 'video' || d.kind.category === 'audio';
    if (isVideoOrAudio) {
        try {
            const secs = await mediaDuration(f, d.kind.id);
            if (id === runId && secs !== null) {
                els.durationRow.hidden = false;
                els.duration.textContent = `${formatClock(secs)} (${Math.round(secs).toLocaleString('en-US')} sec)`;
            }
        } catch {
            // duration is optional, so a failure here must not block splitting
        }
    }

    if (d.kind.id === 'ogg' && id === runId) {
        try {
            const { oggCodec } = await import('../core/audio/ogg-split');
            const codec = await oggCodec(f);
            els.codecTip.hidden = codec !== 'vorbis';
            els.codecTip.textContent =
                'This is an Ogg Vorbis file. If there is a delay when jumping to a specific point, try the Opus version of the same audio, which often offers better seeking and quality.';
        } catch {
            els.codecTip.hidden = true;
        }
    }
}

async function doSplit(): Promise<void> {
    if (!file || !detected) return;
    const mode = currentMode();
    const v = validate();
    if (!mode || !v.ok) {
        setError(v.ok ? 'Choose a split mode.' : v.error);
        return;
    }

    const n = partCountFor(mode, v.value);
    if (n !== null && n > CONFIRM_ABOVE_PARTS) {
        const ok = window.confirm(
            `This will create ${n.toLocaleString('en-US')} parts. That can take a long time and fill your disk. Continue?`,
        );
        if (!ok) return;
    }

    const id = runId;
    els.splitBtn.disabled = true;
    els.progress.textContent = `Splitting... ${describeEstimate(estimateSeconds(mode.engine, file.size))} expected.`;
    setError('');

    try {
        const parts = await splitFile(file, detected, mode.id, v.value);
        if (id !== runId) return;
        renderParts(parts);
        els.progress.textContent = '';
    } catch (e) {
        if (id === runId) {
            console.error(e);
            setError(friendlyError(e));
            els.progress.textContent = '';
        }
    } finally {
        els.splitBtn.disabled = false;
    }
}

function markDownloaded(i: number): void {
    downloaded.add(i);
    const link = rowLinks[i];
    if (link) {
        setLinkLabel(link, 'Download again', currentParts[i].name);
        link.dataset.again = 'true';
    }
}

const nameCtx = document.createElement('canvas').getContext('2d');

/** Shortens each file name cell to the width it has, keeping the PART number visible. */
function fitNameCells(root: ParentNode): void {
    if (!nameCtx) return;
    root.querySelectorAll<HTMLElement>('td.name[data-full]').forEach((td) => {
        const full = td.dataset.full ?? '';
        const cs = getComputedStyle(td);
        const room = td.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        nameCtx.font = cs.font;
        td.textContent = shortenName(full, (s) => nameCtx.measureText(s).width <= room);
    });
}

function downloadIcon(): Element {
    const tpl = document.createElement('template');
    tpl.innerHTML =
        '<svg class="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 19h16"/></svg>';
    return tpl.content.firstElementChild as Element;
}

/** Sets a download link's text. The text is hidden on phones, where only the icon shows. */
function setLinkLabel(a: HTMLAnchorElement, label: string, name: string): void {
    const text = document.createElement('span');
    text.className = 'btn-text';
    text.textContent = label;
    a.replaceChildren(text, downloadIcon());
    a.setAttribute('aria-label', `${label} ${name}`);
}

function buildRow(i: number): HTMLTableRowElement {
    const p = currentParts[i];
    const tr = document.createElement('tr');
    const tdName = document.createElement('td');
    tdName.className = 'name';
    tdName.dataset.full = p.name;
    tdName.title = p.name;
    tdName.textContent = p.name;
    const tdSize = document.createElement('td');
    tdSize.textContent = fmt(p.blob.size);
    const tdBtn = document.createElement('td');
    tdBtn.className = 'action';
    tdBtn.appendChild(rowLinks[i]);
    tr.append(tdName, tdSize, tdBtn);
    return tr;
}

function renderParts(parts: SplitPart[]): void {
    clearResult();
    currentParts = parts;
    els.result.hidden = false;

    const totalBytes = parts.reduce((s, p) => s + p.blob.size, 0);
    const word = parts.length === 1 ? 'part' : 'parts';
    els.summary.textContent = `${parts.length} ${word}, ${fmt(totalBytes)} in total. Nothing was uploaded.`;

    // Top right of the result card: ZIP for a short list, "View all parts" for a long one.
    const panelMode = needsPanel(parts.length);
    els.zipAll.hidden = panelMode || parts.length < 2;
    els.partsOpen.hidden = !panelMode;
    els.partsTable.hidden = panelMode;

    // Links are created now (they are not in the page yet).
    parts.forEach((p, i) => {
        const url = URL.createObjectURL(p.blob);
        urls.push(url);
        const a = document.createElement('a');
        a.href = url;
        a.download = p.name;
        a.className = 'btn btn-small';
        a.dataset.ico = 'download';
        setLinkLabel(a, 'Download', p.name);
        a.addEventListener('click', () => markDownloaded(i));
        rowLinks.push(a);
    });

    if (panelMode) {
        openParts();
    } else {
        els.partRows.replaceChildren(...parts.map((_, i) => buildRow(i)));
        fitNameCells(els.partsTable);
        scrollToSection(els.result);
    }
}

function openParts(): void {
    if (!needsPanel(currentParts.length)) return;
    panelOpener = document.activeElement as HTMLElement | null;
    els.partsBackdrop.hidden = false;
    els.partsPanel.hidden = false;
    els.partsPanel.classList.remove('is-closing');
    document.documentElement.classList.add('parts-open');
    setPageInert(true);
    panelPage = 0;
    sizePanel();
    // Force a layout first, so the browser sees the closed state and then animates to open.
    void els.partsPanel.offsetWidth;
    els.partsBackdrop.classList.add('is-open');
    els.partsPanel.classList.add('is-open');
    els.partsTitle.focus({ preventScroll: true });
}

function closeParts(): void {
    if (els.partsPanel.hidden || els.partsPanel.classList.contains('is-closing')) return;
    els.partsPanel.classList.remove('is-open');
    els.partsBackdrop.classList.remove('is-open');
    els.partsPanel.classList.add('is-closing');

    const finish = (): void => {
        // If the panel was opened again during the animation, leave it open.
        if (!els.partsPanel.classList.contains('is-closing')) return;
        els.partsPanel.hidden = true;
        els.partsBackdrop.hidden = true;
        els.partsPanel.classList.remove('is-closing');
        els.panelRows.replaceChildren();
        document.documentElement.classList.remove('parts-open');
        setPageInert(false);
        panelOpener?.focus();
        panelOpener = null;
    };

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) finish();
    else window.setTimeout(finish, 400);
}

/** Makes the page behind the panel inert, so Tab and screen readers stay in the panel. */
function setPageInert(on: boolean): void {
    for (const child of Array.from(document.body.children) as HTMLElement[]) {
        if (child === els.partsPanel || child === els.partsBackdrop) continue;
        child.inert = on;
    }
}

/** Measures the panel and picks the rows per page, so the list fits without scrolling. */
function sizePanel(): void {
    panelPerPage = PANEL_SAMPLE_ROWS;
    renderPanelPage();
    const rowPx = els.panelRows.querySelector('tr')?.getBoundingClientRect().height ?? 56;
    const headPx = els.panelList.querySelector('thead')?.getBoundingClientRect().height ?? 40;
    panelPerPage = fitRows(els.panelList.clientHeight, headPx, rowPx);
    renderPanelPage();
}

function renderPanelPage(): void {
    const count = currentParts.length;
    panelPage = clampPage(panelPage, panelPerPage, count);
    const { start, end } = pageRange(panelPage, panelPerPage, count);

    const frag = document.createDocumentFragment();
    for (let i = start; i < end; i++) frag.appendChild(buildRow(i));
    els.panelRows.replaceChildren(frag);
    fitNameCells(els.panelList);
    els.panelList.scrollTop = 0;

    const pages = pageCount(count, panelPerPage);
    els.panelRange.textContent = `Parts ${start + 1} to ${end} of ${count}`;
    els.pagePrev.disabled = panelPage === 0;
    els.pageNext.disabled = panelPage >= pages - 1;
    renderPageNumbers(pages);
}

function pageButton(item: number, current: boolean): HTMLButtonElement {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'page-btn';
    b.setAttribute('aria-label', `Page ${item}`);
    if (current) b.setAttribute('aria-current', 'page');

    const tpl = document.createElement('template');
    tpl.innerHTML =
        '<svg class="page-file" viewBox="0 0 32 40" aria-hidden="true" focusable="false"><path d="M4 2.5h16.5L28 10v27.5a2.5 2.5 0 0 1-2.5 2.5h-19A2.5 2.5 0 0 1 4 37.5z"/><path d="M20.5 2.5V10H28"/></svg>';
    const label = document.createElement('span');
    label.textContent = String(item);
    b.append(tpl.content.firstElementChild as Element, label);

        b.addEventListener('click', () => goToPage(item - 1, item - 1 >= panelPage ? 1 : -1));
    return b;
}

function renderPageNumbers(pages: number): void {
    const compact = window.matchMedia('(max-width: 520px)').matches;
    const items = pageItems(panelPage + 1, pages, compact).map((item) => {
        if (item === 'gap') {
            const gap = document.createElement('span');
            gap.className = 'page-gap';
            gap.textContent = '…';
            gap.setAttribute('aria-hidden', 'true');
            return gap;
        }
        return pageButton(item, item === panelPage + 1);
    });
    els.pageNums.replaceChildren(...items);
}

/** Moves to a page. dir is 1 for forward, -1 for back. */
function goToPage(page: number, dir: 1 | -1 = 1): void {
    const fromLeft = currentPageLeft();
    panelPage = page;
    renderPanelPage();
    // Restart the slide animation on the rows.
    els.panelRows.classList.remove('slide-next', 'slide-prev');
    void els.panelRows.offsetWidth;
    els.panelRows.classList.add(dir === 1 ? 'slide-next' : 'slide-prev');
    slideActivePage(fromLeft);
    els.partsTitle.focus({ preventScroll: true });
}

/** Left edge of the current page number icon, or null if there is none. */
function currentPageLeft(): number | null {
    const el = els.pageNums.querySelector<HTMLElement>('.page-btn[aria-current="page"] .page-file');
    return el ? el.getBoundingClientRect().left : null;
}

/** The new current number slides in from where the previous one was. */
function slideActivePage(fromLeft: number | null): void {
    if (fromLeft === null) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = els.pageNums.querySelector<HTMLElement>('.page-btn[aria-current="page"] .page-file');
    if (!el || typeof el.animate !== 'function') return;
    const dx = fromLeft - el.getBoundingClientRect().left;
    el.animate(
        [
            { transform: `translateX(${dx}px) scale(1.3)` },
            { transform: 'translateX(0) scale(1.3)' },
        ],
        { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
}

function setZipBusy(busy: boolean): void {
    els.zipAll.disabled = busy;
    els.partsZip.disabled = busy;
}

/** Packs all parts into one ZIP. Parts are already compressed (images, PDFs), so ZIP stores them as is. */
async function downloadAllZip(): Promise<void> {
    if (!file || currentParts.length === 0) return;
    setZipBusy(true);
    els.progress.textContent = 'Building ZIP...';

    try {
        // Loaded only when the user asks for a ZIP, so the first page load stays small.
        const { default: JSZip } = await import('jszip');
        const zip = new JSZip();
        for (const p of currentParts) zip.file(p.name, p.blob);
        const blob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });

        const base = file.name.replace(/\.[^.]+$/, '');
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${base}_parts.zip`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60_000);

        currentParts.forEach((_, i) => markDownloaded(i));
    } catch (e) {
        console.error(e);
        setError(friendlyError(e));
    } finally {
        setZipBusy(false);
        els.progress.textContent = '';
    }
}

function reset(): void {
    runId++;
    modeRun++;
    setUnsupported(false);
    file = null;
    detected = null;
    modes = [];
    total = null;
    clearResult();
    report.close();
    els.modeList.innerHTML = '';
    els.modeLabel.textContent = 'Choose';
    els.presets.innerHTML = '';
    els.estimate.textContent = '';
    els.progress.textContent = '';
    els.fileinfo.hidden = true;
    updateLargeFileNote(null);
    $<HTMLElement>('reportOpen').hidden = true;
    els.setup.hidden = true;
    els.split.hidden = true;
    setError('');
    els.picker.value = '';
    els.codecTip.hidden = true;
    scrollToSection($<HTMLElement>('choose'));
    showModeNote(null, []);
}

// Events
els.browse.addEventListener('click', () => els.picker.click());
els.picker.addEventListener('change', () => {
    const f = els.picker.files?.[0];
    if (f) void loadFile(f);
});
els.dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    els.dropzone.classList.add('dragging');
});
els.dropzone.addEventListener('dragleave', () => els.dropzone.classList.remove('dragging'));
els.dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    els.dropzone.classList.remove('dragging');
    const f = e.dataTransfer?.files[0];
    if (f) void loadFile(f);
});
els.modeBtn.addEventListener('click', () => setListOpen(Boolean(els.modeList.hidden)));
document.addEventListener('click', (e) => {
    if (!(e.target as HTMLElement).closest('#modeWrap')) setListOpen(false);
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setListOpen(false);
});
els.value.addEventListener('input', checkInput);
els.unit.addEventListener('change', checkInput);
els.splitBtn.addEventListener('click', () => void doSplit());
els.zipAll.addEventListener('click', () => void downloadAllZip());
els.reset.addEventListener('click', reset);
els.partsOpen.addEventListener('click', openParts);
els.partsClose.addEventListener('click', closeParts);
els.partsBackdrop.addEventListener('click', closeParts);
els.partsZip.addEventListener('click', () => void downloadAllZip());
els.pagePrev.addEventListener('click', () => goToPage(panelPage - 1, -1));
els.pageNext.addEventListener('click', () => goToPage(panelPage + 1, 1));
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !els.partsPanel.hidden) closeParts();
});
window.addEventListener('resize', () => {
    if (!els.partsPanel.hidden) {
        // Keep the first visible part in view while the number of rows changes.
        const first = panelPage * panelPerPage;
        sizePanel();
        panelPage = Math.floor(first / panelPerPage);
        renderPanelPage();
    } else if (currentParts.length > 0 && !needsPanel(currentParts.length)) {
        fitNameCells(els.partsTable);
    }
});

function browserName(): string {
    const ua = navigator.userAgent;
    if (ua.includes('Edg/')) return 'Edge';
    if (ua.includes('Firefox/')) return 'Firefox';
    if (ua.includes('Chrome/')) return 'Chrome';
    return 'other';
}

function renderSolved(): void {
    const now = new Date();
    const list = $<HTMLElement>('solvedList');
    list.innerHTML = '';
    for (const i of visibleItems(solvedData, now)) {
        const li = document.createElement('li');
        li.textContent = `${i.category}: ${i.summary}`;
        list.appendChild(li);
    }
    const more = hiddenCount(solvedData, now);
    $<HTMLElement>('solvedMore').textContent = more > 0 ? `And ${more} more queries have been solved.` : '';
    $<HTMLElement>('solvedQuiet').textContent = fallbackMessage(solvedData, now) ?? '';
}

/** Shows a notice under the file details when the file is very large. */
function updateLargeFileNote(f: File | null): void {
    let note: HTMLElement | null = document.getElementById('largeFileNote');
    if (!f || f.size <= LARGE_FILE_BYTES) {
        note?.remove();
        return;
    }
    if (!note) {
        note = document.createElement('p');
        note.id = 'largeFileNote';
        note.className = 'alert alert-info';
        note.setAttribute('role', 'note');
        els.fileinfo.after(note);
    }
    note.textContent =
        'This file is larger than 500 MB. Your browser may run out of memory while splitting. Close other tabs first, and choose a larger part size to make fewer parts.';
}

$<HTMLElement>('reportOpen').addEventListener('click', () => {
    const menuBtn = document.getElementById('navToggle');
    if (menuBtn?.getAttribute('aria-expanded') === 'true') menuBtn.click();

    const name = file?.name ?? '';
    const dot = name.lastIndexOf('.');
    report.open(dot > 0 ? name.slice(dot) : '');
});

renderSolved();

$<HTMLElement>('formatCountValue').textContent = formatCountLabel(supportedExtensions().length);
initHeadingIcons();
initJoinGuide();
initJoinReveal();
initMotion();
initTheme();
initFocusTrap();
initReportInert();
initNav();