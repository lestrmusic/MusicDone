import * as fs from "node:fs/promises";
import * as path from "node:path";
import {
  ALL_DRUM_ROLES,
  DRUM_GENRE_DEFINITIONS,
  MAX_REMEMBERED_TRACK_KEYS,
  ROLE_NOT_USING,
  SCALE_PRESETS,
  SESSION_RAM_TTL_MS,
  type DrumGenreId,
  type DrumRole,
  type DrumRoleAssignment,
  type ModeTab,
  type MusicDoneConfig,
  type PersistentPrefs,
  type SelectedMidiTrackInfo,
  type SessionRamState,
  type SongLengthBars,
  type SwingAmount,
  type TrackMode,
} from "./types";

const PREFS_FILE_NAME = "prefs.json";

export const DEFAULT_PERSISTENT_PREFS: PersistentPrefs = {
  schemaVersion: 1,
  activeTab: "DRUMS",
  genreId: "DNB",
  style: "STANDARD",
  swing: "off",
  trackMode: "create",
  sidechainFromKick: false,
  sidechainFromSnare: false,
  songBars: 64,
};

let cachedPrefs: PersistentPrefs | null = null;
let ramSessionState: SessionRamState | null = null;

export function resetStorageCacheForTests(): void {
  cachedPrefs = null;
  ramSessionState = null;
}

function clampSongBars(val: unknown): SongLengthBars {
  if (val === 32 || val === 64 || val === 128 || val === 256 || val === 512) {
    return val;
  }
  return 64;
}

export function normalizeModeTab(val: unknown): ModeTab {
  if (
    val === "DRUMS" ||
    val === "BASS" ||
    val === "SUB" ||
    val === "LEAD" ||
    val === "CHORDS" ||
    val === "SONG"
  ) {
    return val;
  }
  return "DRUMS";
}

export function normalizeGenreId(val: unknown): DrumGenreId {
  if (
    val === "DNB" ||
    val === "HOUSE" ||
    val === "OTHER" ||
    val === "POP" ||
    val === "EDM" ||
    val === "ROCK" ||
    val === "RAP" ||
    val === "LIVE" ||
    val === "AFRO"
  ) {
    return val;
  }
  return "DNB";
}

export function normalizeStyleForGenre(genreId: DrumGenreId, style: unknown): string {
  const genre =
    DRUM_GENRE_DEFINITIONS.find((g) => g.id === genreId) ?? DRUM_GENRE_DEFINITIONS[0]!;
  if (typeof style === "string" && genre.styles.includes(style)) {
    return style;
  }
  return genre.styles[0]!;
}

export function normalizeSwing(val: unknown): SwingAmount {
  if (val === "off" || val === "light" || val === "heavy") {
    return val;
  }
  return "off";
}

export function normalizeTrackMode(val: unknown): TrackMode {
  return val === "selected" ? "selected" : "create";
}

export function normalizeDrumRole(val: unknown): DrumRoleAssignment {
  if (val === ROLE_NOT_USING || val === "DON'T USE" || val === "Ignore") {
    return ROLE_NOT_USING;
  }
  if (typeof val === "string" && (ALL_DRUM_ROLES as readonly string[]).includes(val)) {
    return val as DrumRole;
  }
  return ROLE_NOT_USING;
}

function sanitizePrefs(raw: unknown): PersistentPrefs {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_PERSISTENT_PREFS };
  }
  const obj = raw as Record<string, unknown>;
  const genreId = normalizeGenreId(obj.genreId);
  return {
    schemaVersion: 1,
    activeTab: normalizeModeTab(obj.activeTab),
    genreId,
    style: normalizeStyleForGenre(genreId, obj.style),
    swing: normalizeSwing(obj.swing),
    trackMode: normalizeTrackMode(obj.trackMode),
    sidechainFromKick: Boolean(obj.sidechainFromKick),
    sidechainFromSnare: Boolean(obj.sidechainFromSnare),
    songBars: clampSongBars(obj.songBars),
  };
}

export async function loadPersistentPrefs(
  storageDirectory?: string,
): Promise<PersistentPrefs> {
  if (cachedPrefs) return { ...cachedPrefs };

  if (storageDirectory) {
    try {
      const rawText = await fs.readFile(path.join(storageDirectory, PREFS_FILE_NAME), "utf8");
      cachedPrefs = sanitizePrefs(JSON.parse(rawText));
      return { ...cachedPrefs };
    } catch {
      // Missing or corrupted file: silently fall back to defaults
    }
  }

  cachedPrefs = { ...DEFAULT_PERSISTENT_PREFS };
  return { ...cachedPrefs };
}

function prefsEqual(a: PersistentPrefs, b: PersistentPrefs): boolean {
  return (
    a.activeTab === b.activeTab &&
    a.genreId === b.genreId &&
    a.style === b.style &&
    a.swing === b.swing &&
    a.trackMode === b.trackMode &&
    a.sidechainFromKick === b.sidechainFromKick &&
    a.sidechainFromSnare === b.sidechainFromSnare &&
    a.songBars === b.songBars
  );
}

export async function savePersistentPrefs(
  prefs: PersistentPrefs,
  storageDirectory?: string,
): Promise<void> {
  const sanitized = sanitizePrefs(prefs);
  const prev = cachedPrefs;

  if (!storageDirectory) {
    cachedPrefs = sanitized;
    return;
  }

  if (prev && prefsEqual(prev, sanitized)) {
    return;
  }

  const targetPath = path.join(storageDirectory, PREFS_FILE_NAME);
  const tmpPath = path.join(storageDirectory, `${PREFS_FILE_NAME}.${process.pid}.tmp`);
  try {
    await fs.mkdir(storageDirectory, { recursive: true });
    await fs.writeFile(tmpPath, JSON.stringify(sanitized, null, 2), "utf8");
    try {
      await fs.rename(tmpPath, targetPath);
    } catch (renameErr) {
      const code = (renameErr as NodeJS.ErrnoException)?.code;
      if (code === "EPERM" || code === "EACCES") {
        await fs.copyFile(tmpPath, targetPath);
        await fs.unlink(tmpPath).catch(() => undefined);
      } else {
        throw renameErr;
      }
    }
    cachedPrefs = sanitized;
  } catch (e) {
    console.warn("MusicDone: failed to save prefs:", e);
    await fs.unlink(tmpPath).catch(() => undefined);
  }
}

function cloneRamSessionState(state: SessionRamState): SessionRamState {
  const disabledRolesByGenre: SessionRamState["disabledRolesByGenre"] = {};
  for (const [k, v] of Object.entries(state.disabledRolesByGenre)) {
    if (v) {
      disabledRolesByGenre[k as DrumGenreId] = [...v];
    }
  }
  const sidechainDisabledByGenre: SessionRamState["sidechainDisabledByGenre"] = {};
  for (const [k, v] of Object.entries(state.sidechainDisabledByGenre)) {
    if (v) {
      sidechainDisabledByGenre[k as DrumGenreId] = [...v];
    }
  }
  const roleByTrackKey = Object.create(null) as SessionRamState["roleByTrackKey"];
  for (const [k, v] of Object.entries(state.roleByTrackKey)) {
    if (v) {
      roleByTrackKey[k] = { ...v };
    }
  }
  return {
    ...state,
    disabledRolesByGenre,
    sidechainDisabledByGenre,
    roleByTrackKey,
  };
}

export function loadRamSession(): SessionRamState {
  const now = Date.now();
  if (!ramSessionState || now - ramSessionState.updatedAt > SESSION_RAM_TTL_MS) {
    ramSessionState = {
      updatedAt: now,
      variationSeed: 0,
      disabledRolesByGenre: {},
      sidechainDisabledByGenre: {},
      useLiveScale: true,
      manualRootNote: 0,
      manualScaleName: SCALE_PRESETS[0],
      roleByTrackKey: Object.create(null) as SessionRamState["roleByTrackKey"],
    };
  }
  return cloneRamSessionState(ramSessionState);
}

export function saveRamSession(
  config: MusicDoneConfig,
  tracks: SelectedMidiTrackInfo[],
  genreRoles: readonly DrumRole[],
): void {
  const now = Date.now();
  const prev = loadRamSession();
  const nextByKey = Object.create(null) as SessionRamState["roleByTrackKey"];

  for (const key of Object.keys(prev.roleByTrackKey)) {
    const entry = prev.roleByTrackKey[key];
    if (entry && now - entry.updatedAt <= SESSION_RAM_TTL_MS) {
      nextByKey[key] = entry;
    }
  }

  if (config.trackMode === "selected") {
    for (let i = 0; i < tracks.length; i++) {
      const tr = tracks[i]!;
      const role = config.selectedAssignments[i];
      if (role) {
        nextByKey[tr.trackName.trim().toLowerCase()] = { role, updatedAt: now };
      }
    }
  }

  const entries = Object.entries(nextByKey)
    .sort((a, b) => b[1].updatedAt - a[1].updatedAt)
    .slice(0, MAX_REMEMBERED_TRACK_KEYS);
  const pruned = Object.create(null) as SessionRamState["roleByTrackKey"];
  for (const [k, v] of entries) {
    pruned[k] = v;
  }

  const disabledForGenre = config.disabledRolesForGenre
    ? Array.from(new Set(config.disabledRolesForGenre.filter((r) => genreRoles.includes(r))))
    : genreRoles.filter((r) => !new Set(config.enabledRoles).has(r));
  const nextDisabledByGenre: SessionRamState["disabledRolesByGenre"] = {
    ...prev.disabledRolesByGenre,
    [config.genreId]: disabledForGenre,
  };

  const genreDef = DRUM_GENRE_DEFINITIONS.find((g) => g.id === config.genreId);
  const validTargets = genreDef ? genreDef.sidechainTargets : genreRoles;
  const scDisabledForGenre = config.sidechainDisabledForGenre
    ? Array.from(new Set(config.sidechainDisabledForGenre.filter((r) => validTargets.includes(r))))
    : validTargets.filter((r) => !config.sidechainTargets.includes(r));
  const nextScDisabledByGenre: SessionRamState["sidechainDisabledByGenre"] = {
    ...prev.sidechainDisabledByGenre,
    [config.genreId]: scDisabledForGenre,
  };

  ramSessionState = {
    updatedAt: now,
    variationSeed: config.variationSeed,
    disabledRolesByGenre: nextDisabledByGenre,
    sidechainDisabledByGenre: nextScDisabledByGenre,
    useLiveScale: config.useLiveScale,
    manualRootNote: config.manualRootNote,
    manualScaleName: config.manualScaleName,
    roleByTrackKey: pruned,
  };
}

export function lookupRememberedTrackRole(
  ram: SessionRamState,
  trackName: string,
  genreRoles: readonly DrumRole[],
): DrumRoleAssignment | null {
  const key = trackName.trim().toLowerCase();
  const entry = ram.roleByTrackKey[key];
  if (!entry || Date.now() - entry.updatedAt > SESSION_RAM_TTL_MS) {
    return null;
  }
  if (entry.role === ROLE_NOT_USING) return ROLE_NOT_USING;
  return genreRoles.includes(entry.role) ? entry.role : null;
}

export function detectDrumRoleFromText(
  trackName: string,
  usedRoles: Set<DrumRole>,
  genreRoles: readonly DrumRole[],
): DrumRoleAssignment {
  const lower = trackName.trim().toLowerCase();
  if (!lower) return ROLE_NOT_USING;

  const tryPick = (...candidates: DrumRole[]): DrumRoleAssignment => {
    for (const c of candidates) {
      if (genreRoles.includes(c) && !usedRoles.has(c)) {
        usedRoles.add(c);
        return c;
      }
    }
    return ROLE_NOT_USING;
  };

  const rolesByLengthDesc = [...genreRoles].sort((a, b) => b.length - a.length);
  for (const role of rolesByLengthDesc) {
    const rl = role.toLowerCase();
    if (lower === rl || lower.startsWith(`${rl} `) || lower.startsWith(`${rl}-`)) {
      const picked = tryPick(role);
      if (picked !== ROLE_NOT_USING) return picked;
    }
  }

  if (/\b(kick|kik|bd|bass\s*drum)\b/i.test(lower)) return tryPick("Kick");
  if (/\b(ghost)\b/i.test(lower)) return tryPick("Snare Ghost", "Snare Shuffle");
  if (/\b(shuffle)\b/i.test(lower)) return tryPick("Snare Shuffle", "Snare Ghost");
  if (/\b(snare\s*layer|layer)\b/i.test(lower)) return tryPick("Snare Layer", "Clap", "Snare");
  if (/\b(snap)\b/i.test(lower)) return tryPick("Snap / Rim", "Rim / Clap");
  if (/\b(sidestick)\b/i.test(lower)) return tryPick("Sidestick / Rim", "Rim / Clave");
  if (/\b(clave)\b/i.test(lower)) return tryPick("Rim / Clave", "Sidestick / Rim");
  if (/\b(rim|rimshot|counter)\b/i.test(lower)) {
    return tryPick(
      "Rim / Clap",
      "Snap / Rim",
      "Rim / Counter-Snare",
      "Sidestick / Rim",
      "Rim / Clave",
      "Perc / Rim",
    );
  }
  if (/\b(clap|clp)\b/i.test(lower)) return tryPick("Clap", "Rim / Clap", "Snare Layer");
  if (/\b(snare|snr|sd)\b/i.test(lower)) return tryPick("Snare", "Snare Layer");
  if (/\b(open\s*hat|hat\s*open|oh|hat\s*add)\b/i.test(lower)) return tryPick("Hat Open", "Hat Add");
  if (/\b(closed\s*hat|hat\s*closed|ch|hihat|hi\s*hat|hat|hh)\b/i.test(lower)) {
    return tryPick("Hat Closed", "Hat", "Hat Open", "Hat Add");
  }
  if (/\b(ride\s*bell)\b/i.test(lower)) return tryPick("Ride Bell", "Ride");
  if (/\b(ride)\b/i.test(lower)) return tryPick("Ride");
  if (/\b(china)\b/i.test(lower)) return tryPick("China", "Crash");
  if (/\b(crash|cym|cymbal)\b/i.test(lower)) return tryPick("Crash");
  if (/\b(shaker|tamb|tambourine)\b/i.test(lower)) {
    return tryPick("Shaker / Tamb", "Shaker", "Percussion");
  }
  if (/\b(conga\s*high|timbale)\b/i.test(lower)) return tryPick("Conga High / Timbale", "Percussion");
  if (/\b(conga\s*low|log\s*drum|conga)\b/i.test(lower)) {
    return tryPick("Conga Low / Log Drum", "Conga High / Timbale", "Percussion");
  }
  if (/\b(cowbell|bell)\b/i.test(lower)) {
    return tryPick("Bell / Cowbell", "Perc / Cowbell", "Ride Bell", "Percussion");
  }
  if (/\b(perc|percussion)\b/i.test(lower)) {
    return tryPick("Percussion", "Perc / Rim", "Perc / Cowbell");
  }
  if (/\b(floor\s*tom)\b/i.test(lower)) return tryPick("Tom Floor", "Tom Low", "Tom");
  if (/\b(mid\s*tom|tom\s*mid|tom\s*main)\b/i.test(lower)) {
    return tryPick("Tom Mid", "Tom Main", "Tom Low", "Tom");
  }
  if (/\b(high\s*tom|hi\s*tom|tom\s*high)\b/i.test(lower)) return tryPick("Tom High", "Tom");
  if (/\b(low\s*tom|tom\s*low)\b/i.test(lower)) return tryPick("Tom Low", "Tom Floor", "Tom");
  if (/\b(tom)\b/i.test(lower)) return tryPick("Tom", "Tom Main", "Tom Mid", "Tom Low", "Tom High");

  return ROLE_NOT_USING;
}
