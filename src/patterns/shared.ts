import type { BarHitsFn, NoteHit } from "../types";

export const T1 = 1 / 3;
export const T2 = 2 / 3;

export function tri(beat: number, third: 1 | 2): number {
  return beat + (third === 1 ? T1 : T2);
}

export const EMPTY: readonly NoteHit[] = [];

export const QUARTER_BEATS = [0.0, 1.0, 2.0, 3.0] as const;
export const OFFBEAT_BEATS = [0.5, 1.5, 2.5, 3.5] as const;
export const EIGHTH_BEATS = [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5] as const;
export const WEAK_16_BEATS = [0.25, 0.75, 1.25, 1.75, 2.25, 2.75, 3.25, 3.75] as const;
export const ALL_16_BEATS = [
  0.0, 0.25, 0.5, 0.75,
  1.0, 1.25, 1.5, 1.75,
  2.0, 2.25, 2.5, 2.75,
  3.0, 3.25, 3.5, 3.75,
] as const;
export const TRIPLET_SHUFFLE_BEATS = [
  0.0, T2,
  1.0, 1 + T2,
  2.0, 2 + T2,
  3.0, 3 + T2,
] as const;

export function clampVel(v: number): number {
  return v < 1 ? 1 : v > 127 ? 127 : Math.round(v);
}

/** Uniform velocity for a list of beat offsets */
export function n(offsets: readonly number[], velocity: number): readonly NoteHit[] {
  const vel = clampVel(velocity);
  return offsets.map((offset) => ({ offset, velocity: vel }));
}

/** Cyclic velocity wave across a list of beat offsets */
export function wave(offsets: readonly number[], velocities: readonly number[]): readonly NoteHit[] {
  return offsets.map((offset, idx) => ({
    offset,
    velocity: clampVel(velocities[idx % velocities.length] ?? 100),
  }));
}

/** Exact per-note [offset, velocity] pairs */
export function hits(pairs: ReadonlyArray<readonly [number, number]>): readonly NoteHit[] {
  return pairs.map(([offset, velocity]) => ({ offset, velocity: clampVel(velocity) }));
}

/** Combine multiple NoteHit arrays (sorted by offset) */
export function merge(...lists: ReadonlyArray<readonly NoteHit[]>): readonly NoteHit[] {
  const out: NoteHit[] = [];
  for (const list of lists) {
    for (const item of list) {
      out.push(item);
    }
  }
  out.sort((a, b) => a.offset - b.offset);
  return out;
}

/** Helper for roles that start at bar 9 (b = 8..15) */
export function secondHalf(fn: BarHitsFn): BarHitsFn {
  return (b, m) => (b >= 8 ? fn(b, m) : EMPTY);
}

/** Helper for roles that play only on bars 1-8 (b = 0..7) */
export function firstHalf(fn: BarHitsFn): BarHitsFn {
  return (b, m) => (b < 8 ? fn(b, m) : EMPTY);
}

/** Constant hits every bar */
export function always(list: readonly NoteHit[]): BarHitsFn {
  return () => list;
}

/** Constant hits on bars 9-16 only */
export function half2(list: readonly NoteHit[]): BarHitsFn {
  return (b) => (b >= 8 ? list : EMPTY);
}
