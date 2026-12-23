import type { NoteDescription } from "@ableton-extensions/sdk";
import { createSeededPrng, getRoleMaxDuration } from "./musicCore";
import { clampVel } from "./patterns/shared";
import {
  BASE_PATTERN_BARS,
  BEATS_PER_BAR,
  DEFAULT_DRUM_PITCH,
  EPS,
  MIN_NOTE_DURATION,
  NOTE_GAP,
  SWING_OFFSETS,
  type BarHitsFn,
  type DrumGenreDefinition,
  type DrumRole,
  type DrumStyleDef,
  type NoteHit,
  type SwingAmount,
} from "./types";

interface RawHit {
  gridStartTime: number;
  startTime: number;
  velocity: number;
  velocityDeviation?: number;
  probability?: number;
}

export interface GenerateDrumMidiOptions {
  clipDurationBeats: number;
  swing: SwingAmount;
  variationSeed: number;
  activeRoles?: readonly DrumRole[];
}

function isWeak16th(inBar: number): boolean {
  return Math.abs((inBar % 0.5) - 0.25) < 1e-4;
}

function isWeak8th(inBar: number): boolean {
  return Math.abs((inBar % 1.0) - 0.5) < 1e-4;
}

function isSub16thNote(inBar: number): boolean {
  const scaled16 = inBar * 4;
  return Math.abs(scaled16 - Math.round(scaled16)) > 1e-4;
}

function hasAdjacentSub16th(sub16Times: number[], targetInBar: number): boolean {
  for (const t of sub16Times) {
    if (Math.abs(t - targetInBar) > 1e-4 && Math.abs(t - targetInBar) <= 0.125 + 1e-4) {
      return true;
    }
  }
  return false;
}

function isGhostRole(role: DrumRole): boolean {
  return role === "Snare Ghost" || role === "Snare Shuffle";
}

function isAnchorRole(role: DrumRole): boolean {
  return role === "Kick" || role === "Snare" || role === "Clap";
}

function getMicroTimingSpread(role: DrumRole): number {
  if (role === "Kick") return 0;
  if (role === "Snare" || role === "Clap" || role.startsWith("Rim") || role.startsWith("Sidestick") || role.startsWith("Snap")) {
    return 0.005;
  }
  if (isGhostRole(role)) return 0.008;
  return 0.008;
}

function getVelocityDeviationForRole(role: DrumRole): number {
  if (isAnchorRole(role)) return 2;
  if (isGhostRole(role)) return 6;
  return 4;
}

function isSecondHalfOnlyGroove(grooveFn: BarHitsFn): boolean {
  for (let b = 0; b < 8; b++) {
    if (grooveFn(b, b % 4).length > 0) return false;
  }
  for (let b = 8; b < BASE_PATTERN_BARS; b++) {
    if (grooveFn(b, b % 4).length > 0) return true;
  }
  return false;
}

function hasAnyGrooveHits(grooveFn: BarHitsFn | undefined): boolean {
  if (!grooveFn) return false;
  for (let b = 0; b < BASE_PATTERN_BARS; b++) {
    if (grooveFn(b, b % 4).length > 0) return true;
  }
  return false;
}

function getRawBarHits(
  def: DrumStyleDef,
  role: DrumRole,
  bar: number,
  _totalBars: number,
  variationSeed: number,
  useSecondHalfShift: boolean,
  roleHasGrooveHits: boolean,
): { barHits: NoteHit[]; isFillBar: boolean } {
  const cycleBar = bar % BASE_PATTERN_BARS;
  const grooveBar = useSecondHalfShift ? cycleBar + 8 : cycleBar;
  const grooveM = grooveBar % 4;
  const m = cycleBar % 4;
  const useBar16Fill = cycleBar === BASE_PATTERN_BARS - 1;
  const useBar8Fill = cycleBar === 7;

  let barHits: NoteHit[] = [];

  const grooveFn = def.groove[role];
  if (role === "Crash") {
    if (grooveFn) {
      barHits = grooveFn(grooveBar, grooveM).map((h) => ({ ...h }));
    } else if (cycleBar === 0 || cycleBar === 8) {
      barHits.push({
        offset: def.crashOffset ?? 0.0,
        velocity: def.crashVelocity ?? 114,
      });
    }
  } else if (grooveFn) {
    barHits = grooveFn(grooveBar, grooveM).map((h) => ({ ...h }));
  }

  if (useBar8Fill) {
    const canCutCrash =
      def.groove.Crash !== undefined || Boolean(def.bar8.roles.Crash);
    if (def.bar8.cutOffset !== null && (role !== "Crash" || canCutCrash)) {
      barHits = barHits.filter((h) => h.offset < def.bar8.cutOffset! - EPS);
    }
    const fillHits = def.bar8.roles[role];
    if (fillHits) {
      for (const fh of fillHits) {
        barHits.push({ ...fh });
      }
    }
  } else if (useBar16Fill) {
    const canCutCrash =
      def.groove.Crash !== undefined || Boolean(def.bar16.roles.Crash);
    if (def.bar16.cutOffset !== null && (role !== "Crash" || canCutCrash)) {
      barHits = barHits.filter((h) => h.offset < def.bar16.cutOffset! - EPS);
    }
    const fillHits = def.bar16.roles[role];
    if (fillHits) {
      for (const fh of fillHits) {
        barHits.push({ ...fh });
      }
    }
    if (def.bar16.vacuumCuts && def.bar16.vacuumCuts.length > 0) {
      const vacSet = def.bar16.vacuumCuts;
      barHits = barHits.filter((h) => !vacSet.some((v) => Math.abs(h.offset - v) < 1e-4));
    }
  }

  // Deterministic rhythmic variation on m === 1 || m === 3 when variationSeed > 0
  if (variationSeed > 0 && !useBar8Fill && !useBar16Fill && (m === 1 || m === 3)) {
    const varPrng = createSeededPrng(variationSeed, `rhythm:${bar}:${role}`);
    if (isGhostRole(role)) {
      if (barHits.length > 0 && varPrng() < 0.35) {
        // Shift one ornamental ghost hit by +/- 0.25 or drop on m === 1
        const idx = Math.floor(varPrng() * barHits.length);
        const candidate = barHits[idx]!;
        if (m === 1 && barHits.length > 1 && varPrng() < 0.5) {
          barHits.splice(idx, 1);
        } else {
          const altOff = candidate.offset + (varPrng() < 0.5 ? 0.25 : -0.25);
          if (altOff >= 0 && altOff < BEATS_PER_BAR - 0.125) {
            candidate.offset = altOff;
          }
        }
      } else if (barHits.length === 0 && roleHasGrooveHits && varPrng() < 0.45 && def.grid === "1/16") {
        const extraOffsets = [1.75, 2.25, 3.75];
        const chosen = extraOffsets[Math.floor(varPrng() * extraOffsets.length)]!;
        barHits.push({ offset: chosen, velocity: 42 });
      }
    } else if (role === "Kick" && m === 3 && varPrng() < 0.35 && barHits.length >= 2) {
      const pickup = varPrng() < 0.5 ? 3.5 : 3.75;
      const hasNearby = barHits.some((h) => Math.abs(h.offset - pickup) < 0.125);
      if (!hasNearby) {
        barHits.push({
          offset: pickup,
          velocity: clampVel(barHits[0]!.velocity - 12),
        });
      } else {
        const nonZeroIdx = barHits.findIndex((h) => h.offset >= 0.5);
        if (nonZeroIdx !== -1) {
          const cand = barHits[nonZeroIdx]!;
          const shifted = cand.offset - 0.25;
          if (shifted >= 0.25 && !barHits.some((h, j) => j !== nonZeroIdx && Math.abs(h.offset - shifted) < 0.125)) {
            cand.offset = shifted;
          }
        }
      }
    } else if (role.startsWith("Tom") && m === 3 && varPrng() < 0.4 && barHits.length > 0) {
      const idx = Math.floor(varPrng() * barHits.length);
      const cand = barHits[idx]!;
      const dbl = cand.offset + 0.25;
      if (dbl < BEATS_PER_BAR - 0.125 && !barHits.some((h) => Math.abs(h.offset - dbl) < 0.125)) {
        barHits.push({ offset: dbl, velocity: clampVel(cand.velocity - 10) });
      } else if (cand.offset >= 0.25) {
        const alt = cand.offset + (varPrng() < 0.5 ? 0.25 : -0.25);
        if (alt >= 0 && alt < BEATS_PER_BAR - 0.125) {
          cand.offset = alt;
        }
      }
    } else if (
      (role === "Hat Closed" ||
        role === "Hat" ||
        role === "Percussion" ||
        role === "Shaker" ||
        role === "Shaker / Tamb" ||
        role === "Hat Add") &&
      barHits.length >= 4 &&
      varPrng() < 0.3
    ) {
      // Subtle syncopation drop/accent on weak slot in bar 2/4
      const idx = 1 + Math.floor(varPrng() * (barHits.length - 1));
      if (varPrng() < 0.4 && barHits.length > 4) {
        barHits.splice(idx, 1);
      } else {
        barHits[idx]!.velocity = clampVel(barHits[idx]!.velocity - 12);
      }
    }
  }

  barHits.sort((a, b) => a.offset - b.offset);
  const deduped: NoteHit[] = [];
  for (const h of barHits) {
    const prev = deduped[deduped.length - 1];
    if (prev && Math.abs(prev.offset - h.offset) < 1e-4) {
      prev.velocity = Math.max(prev.velocity, h.velocity);
    } else {
      deduped.push(h);
    }
  }

  return { barHits: deduped, isFillBar: useBar8Fill || useBar16Fill };
}

function finalizeTrackNotes(
  role: DrumRole,
  hits: RawHit[],
  clipDurationBeats: number,
  chokeCutTimes?: number[],
): NoteDescription[] {
  if (hits.length === 0 || clipDurationBeats <= MIN_NOTE_DURATION) return [];

  const filtered = hits.filter(
    (h) => h.startTime >= -EPS && h.startTime < clipDurationBeats - MIN_NOTE_DURATION,
  );
  if (filtered.length === 0) return [];

  const maxRoleDur = getRoleMaxDuration(role);
  const notes: NoteDescription[] = [];
  let chokeIdx = 0;

  for (let i = 0; i < filtered.length; i++) {
    const cur = filtered[i]!;
    const startTime = Math.max(0, cur.startTime);
    let maxEnd = clipDurationBeats;

    if (i + 1 < filtered.length) {
      const spacing = filtered[i + 1]!.startTime - startTime;
      const gap = Math.min(NOTE_GAP, Math.max(0.002, spacing * 0.15));
      maxEnd = Math.min(maxEnd, filtered[i + 1]!.startTime - gap);
    }

    if (chokeCutTimes && chokeCutTimes.length > 0) {
      while (chokeIdx < chokeCutTimes.length && chokeCutTimes[chokeIdx]! <= startTime + 1e-4) {
        chokeIdx++;
      }
      if (chokeIdx < chokeCutTimes.length) {
        maxEnd = Math.min(maxEnd, chokeCutTimes[chokeIdx]! - NOTE_GAP);
      }
    }

    const rawDuration = Math.min(maxRoleDur, maxEnd - startTime);
    if (rawDuration < MIN_NOTE_DURATION) continue;

    const duration = Math.min(rawDuration, clipDurationBeats - startTime);
    if (duration < MIN_NOTE_DURATION) continue;

    const note: NoteDescription = {
      pitch: DEFAULT_DRUM_PITCH,
      startTime,
      duration,
      velocity: cur.velocity,
    };
    if (cur.velocityDeviation !== undefined) {
      note.velocityDeviation = cur.velocityDeviation;
    }
    if (cur.probability !== undefined) {
      note.probability = cur.probability;
    }
    notes.push(note);
  }

  return notes;
}

export function generateDrumTracksMidi(
  def: DrumStyleDef,
  genreDef: DrumGenreDefinition,
  options: GenerateDrumMidiOptions,
): Partial<Record<DrumRole, NoteDescription[]>> {
  const clipDurationBeats = Math.max(BEATS_PER_BAR, options.clipDurationBeats);
  const totalBars = Math.max(1, Math.ceil((clipDurationBeats - EPS) / BEATS_PER_BAR));
  const targetRoles = options.activeRoles ?? genreDef.roles;
  const isTripletStyle = def.grid === "1/12" || def.grid === "1/32+1/12";
  const baseSwingOffset = isTripletStyle ? 0 : SWING_OFFSETS[options.swing];
  const swingSub = def.swingSubdivision ?? "16th";

  // Precompute bar hits across target roles so cross-role sub-16th protection works accurately
  const perBarByRole = new Map<DrumRole, Array<{ barHits: NoteHit[]; isFillBar: boolean }>>();
  const sub16ByBar: number[][] = Array.from({ length: totalBars }, () => []);

  for (const role of targetRoles) {
    const grooveFn = def.groove[role];
    const roleHasGrooveHits = hasAnyGrooveHits(grooveFn);
    const useSecondHalfShift =
      totalBars <= 8 && grooveFn !== undefined && isSecondHalfOnlyGroove(grooveFn);
    const roleBars: Array<{ barHits: NoteHit[]; isFillBar: boolean }> = [];
    for (let bar = 0; bar < totalBars; bar++) {
      const res = getRawBarHits(
        def,
        role,
        bar,
        totalBars,
        options.variationSeed,
        useSecondHalfShift,
        roleHasGrooveHits,
      );
      roleBars.push(res);
      for (const h of res.barHits) {
        if (isSub16thNote(h.offset)) {
          sub16ByBar[bar]!.push(h.offset);
        }
      }
    }
    perBarByRole.set(role, roleBars);
  }

  const rawByRole = new Map<DrumRole, RawHit[]>();
  for (const role of targetRoles) {
    const roleSwingOffset = def.noSwingRoles?.includes(role) ? 0 : baseSwingOffset;
    const roleBars = perBarByRole.get(role)!;
    const raw: RawHit[] = [];

    for (let bar = 0; bar < totalBars; bar++) {
      const barStart = bar * BEATS_PER_BAR;
      const { barHits, isFillBar } = roleBars[bar]!;
      const sub16Times = sub16ByBar[bar]!;
      const prng =
        options.variationSeed > 0
          ? createSeededPrng(options.variationSeed, `${bar}:${role}`)
          : null;
      const spread = getMicroTimingSpread(role);

      for (const h of barHits) {
        const gridOff = h.offset;
        let finalOff = gridOff;

        if (
          roleSwingOffset > 0 &&
          !isSub16thNote(gridOff) &&
          !hasAdjacentSub16th(sub16Times, gridOff)
        ) {
          if (isWeak16th(gridOff)) {
            finalOff += roleSwingOffset;
          } else if (swingSub === "8th" && isWeak8th(gridOff)) {
            finalOff += roleSwingOffset * 0.75;
          }
        }

        let startTime = barStart + finalOff;
        let vel = h.velocity;
        let velocityDeviation: number | undefined;
        let probability: number | undefined;

        if (prng) {
          if (spread > 0) {
            startTime = Math.max(0, startTime + (prng() - 0.5) * 2 * spread);
          }
          const velDelta = Math.round((prng() - 0.5) * 10);
          vel = clampVel(vel + velDelta);
          velocityDeviation = getVelocityDeviationForRole(role);
          if (isGhostRole(role) && !isFillBar) {
            probability = 0.85 + Math.round(prng() * 10) / 100;
          }
        }

        raw.push({
          gridStartTime: barStart + gridOff,
          startTime,
          velocity: vel,
          velocityDeviation,
          probability,
        });
      }
    }

    raw.sort((a, b) => a.startTime - b.startTime);
    rawByRole.set(role, raw);
  }

  // Choke Priority: Hat Open > Hat Closed matched by pre-swing gridStartTime
  if (def.chokePriority) {
    const hatOpenHits = rawByRole.get("Hat Open") ?? [];
    const hatClosedHits = rawByRole.get("Hat Closed") ?? [];

    if (hatOpenHits.length > 0 && hatClosedHits.length > 0) {
      const openGridTimes = hatOpenHits.map((h) => h.gridStartTime);
      const filteredClosed = hatClosedHits.filter(
        (hc) => !openGridTimes.some((gt) => Math.abs(gt - hc.gridStartTime) < 1e-4),
      );
      rawByRole.set("Hat Closed", filteredClosed);
    }
  }

  const closedChokeTimes = def.chokePriority
    ? (rawByRole.get("Hat Closed") ?? []).map((h) => h.startTime)
    : undefined;

  const out: Partial<Record<DrumRole, NoteDescription[]>> = {};
  for (const role of targetRoles) {
    const hits = rawByRole.get(role) ?? [];
    const choke = role === "Hat Open" ? closedChokeTimes : undefined;
    const notes = finalizeTrackNotes(role, hits, clipDurationBeats, choke);
    if (notes.length > 0) {
      out[role] = notes;
    }
  }

  return out;
}

export function getActiveRolesForStyle(
  def: DrumStyleDef,
  genreDef: DrumGenreDefinition,
): DrumRole[] {
  const generated = generateDrumTracksMidi(def, genreDef, {
    clipDurationBeats: BASE_PATTERN_BARS * BEATS_PER_BAR,
    swing: def.defaultSwing,
    variationSeed: 0,
  });
  return genreDef.roles.filter((r) => (generated[r]?.length ?? 0) > 0);
}
