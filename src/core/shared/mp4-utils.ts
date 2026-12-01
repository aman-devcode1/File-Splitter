import { ascii, fullBox, u32Flat, u64Flat } from '../video/mp4';

/** Creates an mdat box header (8 or 16 bytes depending on size). */
export function mdatHeader(payload: number): Uint8Array {
  const large = payload + 8 > 0xffffffff;
  const out = new Uint8Array(large ? 16 : 8);
  const v = new DataView(out.buffer);
  if (large) {
    v.setUint32(0, 1);
    v.setBigUint64(8, BigInt(payload + 16));
  } else {
    v.setUint32(0, payload + 8);
  }
  out.set(ascii('mdat'), 4);
  return out;
}

/** Run-length encoding: [{count, value}] for a list of numbers. */
export function runs(values: ArrayLike<number>): { count: number; value: number }[] {
  const out: { count: number; value: number }[] = [];
  for (let i = 0; i < values.length; ) {
    let j = i;
    while (j < values.length && values[j] === values[i]) j++;
    out.push({ count: j - i, value: values[i] });
    i = j;
  }
  return out;
}

/** Flat runs: [numRuns, count1, value1, count2, value2, ...] */
export function flatRuns(rs: { count: number; value: number }[]): number[] {
  const out = [rs.length];
  for (const r of rs) out.push(r.count, r.value);
  return out;
}

/** Concatenates Uint8Arrays. */
export function concat(parts: readonly Uint8Array[]): Uint8Array {
  const total = parts.reduce((s, p) => s + p.length, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  for (const p of parts) {
    out.set(p, pos);
    pos += p.length;
  }
  return out;
}

/** Alias for concat for backward compatibility. */
export const concatBytes = concat;
/** Alias for concat for backward compatibility. */
export const concatU8 = concat;