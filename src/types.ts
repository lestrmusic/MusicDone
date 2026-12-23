import type { MidiTrack } from "@ableton-extensions/sdk";

export const EPS = 1e-6;
export const DEFAULT_DRUM_PITCH = 60; // C3
export const DEFAULT_NOTE_DURATION = 0.25;
export const MIN_NOTE_DURATION = 0.02;
export const NOTE_GAP = 0.01;
export const BEATS_PER_BAR = 4 as const;
export const BASE_PATTERN_BARS = 16 as const;

export const DIALOG_WIDTH = 840;
export const DIALOG_HEIGHT = 780;
export const ERROR_DIALOG_WIDTH = 380;
export const ERROR_DIALOG_HEIGHT = 210;

export const SESSION_RAM_TTL_MS = 30 * 60 * 1000; // 30 minutes
export const MAX_REMEMBERED_TRACK_KEYS = 200;

export const CLIP_PALETTE_COLORS = [
  0x9b6dff,
  0x7c5cff,
  0x59b4d9,
  0x6fc98b,
  0xe38b56,
  0xc97ae3,
  0xe3c256,
  0xe36b7f,
  0x56d9b8,
  0x568fe3,
];

export type ModeTab = "DRUMS" | "BASS" | "SUB" | "LEAD" | "CHORDS" | "SONG";
export type TargetView = "arrangement" | "session";
export type TrackMode = "create" | "selected";
export type SwingAmount = "off" | "light" | "heavy";
export type GridMode = "1/16" | "1/32" | "1/12" | "1/32+1/12";
export type SongLengthBars = 32 | 64 | 128 | 256 | 512;

export const SWING_OFFSETS: Record<SwingAmount, number> = {
  off: 0,
  light: 0.025,
  heavy: 0.06,
};

export type DrumGenreId =
  | "DNB"
  | "HOUSE"
  | "OTHER"
  | "POP"
  | "EDM"
  | "ROCK"
  | "RAP"
  | "LIVE"
  | "AFRO";

export const ROLE_NOT_USING = "*NOT USING*" as const;

export const ALL_DRUM_ROLES = [
  "Kick",
  "Snare",
  "Snare Layer",
  "Snare Ghost",
  "Snare Shuffle",
  "Clap",
  "Rim / Clap",
  "Snap / Rim",
  "Rim / Counter-Snare",
  "Sidestick / Rim",
  "Rim / Clave",
  "Hat",
  "Hat Add",
  "Hat Closed",
  "Hat Open",
  "Ride",
  "Ride Bell",
  "China",
  "Crash",
  "Percussion",
  "Perc / Rim",
  "Perc / Cowbell",
  "Shaker",
  "Shaker / Tamb",
  "Bell / Cowbell",
  "Conga High / Timbale",
  "Conga Low / Log Drum",
  "Tom",
  "Tom High",
  "Tom Main",
  "Tom Mid",
  "Tom Low",
  "Tom Floor",
] as const;

export type DrumRole = (typeof ALL_DRUM_ROLES)[number];
export type DrumRoleAssignment = DrumRole | typeof ROLE_NOT_USING;

export interface DrumGenreDefinition {
  id: DrumGenreId;
  label: string;
  chokePriority: boolean;
  sidechainFromSnare: boolean;
  sidechainTargets: readonly DrumRole[];
  styles: readonly string[];
  roles: readonly DrumRole[];
}

export const DRUM_GENRE_DEFINITIONS: readonly DrumGenreDefinition[] = [
  {
    id: "DNB",
    label: "D&B",
    chokePriority: false,
    sidechainFromSnare: true,
    sidechainTargets: ["Hat", "Hat Add", "Ride"],
    styles: [
      "STANDARD",
      "STRAIGHT",
      "ROLLING",
      "MINIMAL",
      "STEPPER",
      "NEURO",
      "TECHSTEP",
      "FUNKY",
      "JUNGLE",
      "HALFTIME",
    ],
    roles: [
      "Kick",
      "Snare",
      "Snare Layer",
      "Snare Ghost",
      "Hat",
      "Hat Add",
      "Ride",
      "Crash",
      "Tom Low",
      "Tom High",
    ],
  },
  {
    id: "HOUSE",
    label: "HOUSE",
    chokePriority: true,
    sidechainFromSnare: false,
    sidechainTargets: ["Hat Closed", "Hat Open", "Percussion"],
    styles: [
      "DEEP",
      "TECH",
      "UK",
      "UKG",
      "AFRO",
      "WONKY",
      "BASS",
      "TRANCY",
      "FRENCH",
      "HARDGROOVE",
    ],
    roles: [
      "Kick",
      "Snare",
      "Clap",
      "Snare Shuffle",
      "Hat Closed",
      "Hat Open",
      "Percussion",
      "Crash",
      "Tom Main",
      "Tom High",
      "Tom Low",
    ],
  },
  {
    id: "OTHER",
    label: "OTHER",
    chokePriority: true,
    sidechainFromSnare: true,
    sidechainTargets: ["Hat Closed", "Hat Open", "Percussion"],
    styles: [
      "2STEP",
      "GARAGE",
      "140",
      "STOMPER",
      "BREAKBEATS",
      "RAVEBREAK",
      "BROKEN",
      "GLITCHY",
      "ELECTRO",
      "JERSEY",
    ],
    roles: [
      "Kick",
      "Snare",
      "Rim / Clap",
      "Snare Ghost",
      "Hat Closed",
      "Hat Open",
      "Percussion",
      "Crash",
      "Tom Main",
      "Tom High",
      "Tom Low",
    ],
  },
  {
    id: "POP",
    label: "POP",
    chokePriority: true,
    sidechainFromSnare: true,
    sidechainTargets: ["Hat Closed", "Hat Open", "Shaker / Tamb"],
    styles: [
      "MODERN",
      "HYPERPOP",
      "SYNTHPOP",
      "DISCO",
      "ELECTROPOP",
      "ALTDARK",
      "RNB",
      "INDIE",
      "KPOP",
      "BALLAD",
    ],
    roles: [
      "Kick",
      "Snare",
      "Clap",
      "Snap / Rim",
      "Hat Closed",
      "Hat Open",
      "Shaker / Tamb",
      "Crash",
      "Tom High",
      "Tom Low",
    ],
  },
  {
    id: "EDM",
    label: "EDM",
    chokePriority: true,
    sidechainFromSnare: true,
    sidechainTargets: ["Hat Closed", "Hat Open", "Ride", "Perc / Rim"],
    styles: [
      "MAINSTAGE",
      "MELODIC",
      "HARDTECH",
      "DUBSTEP",
      "RIDDIM",
      "FUTUREBASS",
      "HARDSTYLE",
      "PSYTRANCE",
      "MIDTEMPO",
      "FESTTRAP",
    ],
    roles: [
      "Kick",
      "Snare",
      "Clap",
      "Hat Closed",
      "Hat Open",
      "Ride",
      "Perc / Rim",
      "Crash",
      "Tom",
    ],
  },
  {
    id: "ROCK",
    label: "ROCK / METAL",
    chokePriority: true,
    sidechainFromSnare: true,
    sidechainTargets: ["Hat Closed", "Hat Open", "Ride", "China"],
    styles: [
      "CLASSIC",
      "PUNK",
      "POSTPUNK",
      "GRUNGE",
      "STONER",
      "NUMETAL",
      "THRASH",
      "METALCORE",
      "DJENT",
      "BLASTBEAT",
    ],
    roles: [
      "Kick",
      "Snare",
      "Snare Ghost",
      "Sidestick / Rim",
      "Hat Closed",
      "Hat Open",
      "Ride",
      "Ride Bell",
      "China",
      "Crash",
      "Tom High",
      "Tom Mid",
      "Tom Floor",
    ],
  },
  {
    id: "RAP",
    label: "RAP / TRAP",
    chokePriority: true,
    sidechainFromSnare: true,
    sidechainTargets: ["Hat Closed", "Hat Open", "Perc / Cowbell"],
    styles: [
      "BOOMBAP",
      "TRAP",
      "DRILL",
      "RAGE",
      "JERK",
      "SEXYDRILL",
      "PHONK",
      "WESTCOAST",
      "DETROIT",
      "PLUGGNB",
    ],
    roles: [
      "Kick",
      "Snare",
      "Clap",
      "Rim / Counter-Snare",
      "Snare Ghost",
      "Hat Closed",
      "Hat Open",
      "Perc / Cowbell",
      "Crash",
    ],
  },
  {
    id: "LIVE",
    label: "LIVE / ACOUSTIC",
    chokePriority: true,
    sidechainFromSnare: true,
    sidechainTargets: ["Hat Closed", "Hat Open", "Ride", "Shaker / Tamb"],
    styles: [
      "FUNK",
      "NEOSOUL",
      "JAZZ",
      "SHUFFLE",
      "MOTOWN",
      "BOSSA",
      "REGGAE",
      "AFROBEAT",
      "SAMBA",
      "GOSPEL",
    ],
    roles: [
      "Kick",
      "Snare",
      "Sidestick / Rim",
      "Snare Ghost",
      "Hat Closed",
      "Hat Open",
      "Ride",
      "Shaker / Tamb",
      "Crash",
      "Tom High",
      "Tom Mid",
      "Tom Floor",
    ],
  },
  {
    id: "AFRO",
    label: "AFRO / LATIN",
    chokePriority: true,
    sidechainFromSnare: true,
    sidechainTargets: ["Hat Closed", "Hat Open", "Shaker", "Bell / Cowbell"],
    styles: [
      "AFROBEATS",
      "AMAPIANO",
      "REGGAETON",
      "DEMBOW",
      "BAILE",
      "DANCEHALL",
      "SHATTA",
      "MOOMBAHTON",
      "KUDURO",
      "CUMBIA",
    ],
    roles: [
      "Kick",
      "Snare",
      "Rim / Clave",
      "Snare Ghost",
      "Hat Closed",
      "Hat Open",
      "Shaker",
      "Conga High / Timbale",
      "Conga Low / Log Drum",
      "Bell / Cowbell",
      "Crash",
    ],
  },
];

export const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;

export const SCALE_PRESETS = [
  "Minor",
  "Major",
  "Dorian",
  "Phrygian",
  "Harmonic Minor",
  "Melodic Minor",
  "Pentatonic Minor",
  "Pentatonic Major",
] as const;

export interface NoteHit {
  offset: number;
  velocity: number;
}

export type BarHitsFn = (b: number, m: number) => readonly NoteHit[];

export interface DrumBarFillSpec {
  cutOffset: number | null;
  vacuumCuts?: readonly number[];
  roles: Partial<Record<DrumRole, readonly NoteHit[]>>;
}

export interface DrumStyleDef {
  bpm: number;
  defaultSwing: SwingAmount;
  swingSubdivision?: "16th" | "8th";
  grid: GridMode;
  chokePriority: boolean;
  noSwingRoles?: readonly DrumRole[];
  crashOffset?: number;
  crashVelocity?: number;
  groove: Partial<Record<DrumRole, BarHitsFn>>;
  bar8: DrumBarFillSpec;
  bar16: DrumBarFillSpec;
}

export interface SelectedMidiTrackInfo {
  index: number;
  track: MidiTrack<"1.0.0">;
  trackName: string;
  hasDevices: boolean;
  suggestedRole: DrumRoleAssignment;
}

export interface SelectionContextInfo {
  tempo: number;
  liveScaleMode: boolean;
  liveRootNote: number;
  liveScaleName: string;
  targetView: TargetView;
  sessionSceneIndex: number;
  timeSignatureNumerator: number;
  timeSignatureDenominator: number;
  hasExplicitTimeSelection: boolean;
  startBeat: number;
  endBeat: number;
  durationBeats: number;
  startBar: number;
  endBar: number;
  barCount: number;
  selectedTracks: SelectedMidiTrackInfo[];
  suggestedAssignmentsByGenre: Record<DrumGenreId, DrumRoleAssignment[]>;
}

export interface PersistentPrefs {
  schemaVersion: 1;
  activeTab: ModeTab;
  genreId: DrumGenreId;
  style: string;
  swing: SwingAmount;
  trackMode: TrackMode;
  sidechainFromKick: boolean;
  sidechainFromSnare: boolean;
  songBars: SongLengthBars;
}

export interface SessionRamState {
  updatedAt: number;
  variationSeed: number;
  disabledRolesByGenre: Partial<Record<DrumGenreId, DrumRole[]>>;
  sidechainDisabledByGenre: Partial<Record<DrumGenreId, DrumRole[]>>;
  useLiveScale: boolean;
  manualRootNote: number;
  manualScaleName: string;
  roleByTrackKey: Record<string, { role: DrumRoleAssignment; updatedAt: number }>;
}

export interface MusicDoneConfig {
  activeTab: ModeTab;
  genreId: DrumGenreId;
  style: string;
  swing: SwingAmount;
  trackMode: TrackMode;
  sidechainFromKick: boolean;
  sidechainFromSnare: boolean;
  sidechainTargets: DrumRole[];
  sidechainDisabledForGenre?: DrumRole[];
  songBars: SongLengthBars;
  variationSeed: number;
  useLiveScale: boolean;
  manualRootNote: number;
  manualScaleName: string;
  enabledRoles: DrumRole[];
  disabledRolesForGenre?: DrumRole[];
  selectedAssignments: DrumRoleAssignment[];
}
