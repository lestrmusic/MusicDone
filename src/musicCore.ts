import type { DrumRole } from "./types";

export function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSeededPrng(seed: number, salt: string): () => number {
  return mulberry32(fnv1a32(`${seed}:${salt}`));
}

export function getRoleMaxDuration(role: DrumRole): number {
  if (role === "Crash" || role === "China") return 4.0;
  if (role === "Hat Open") return 2.0;
  if (role === "Ride" || role === "Ride Bell") return 0.5;
  return 0.25;
}
