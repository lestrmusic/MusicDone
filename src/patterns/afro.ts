import type { DrumStyleDef } from "../types";
import {
  ALL_16_BEATS,
  EIGHTH_BEATS,
  EMPTY,
  OFFBEAT_BEATS,
  QUARTER_BEATS,
  always,
  half2,
  hits,
  merge,
  n,
  secondHalf,
  wave,
} from "./shared";

export const AFRO_PATTERNS: Record<string, DrumStyleDef> = {
  AFROBEATS: {
    bpm: 106,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 116], [1.75, 106], [2.5, 114]])
          : m === 3
            ? hits([[0.0, 116], [1.5, 108], [2.0, 112], [3.5, 114]])
            : hits([[0.0, 116], [1.5, 108], [2.5, 114]]),
      Snare: (_b, m) => (m === 1 || m === 3 ? hits([[3.0, 114]]) : EMPTY),
      "Rim / Clave": always(hits([[0.75, 106], [1.5, 110], [2.75, 108], [3.5, 112]])),
      "Snare Ghost": always(hits([[2.25, 42], [3.75, 46]])),
      "Hat Closed": always(wave(EIGHTH_BEATS, [94, 72])),
      "Hat Open": always(hits([[0.5, 94], [2.5, 96]])),
      Shaker: always(wave(ALL_16_BEATS, [92, 58, 78, 54])),
      "Conga High / Timbale": (_b, m) =>
        m === 1 || m === 3
          ? hits([[0.5, 86], [1.75, 90], [3.25, 94]])
          : hits([[1.25, 88], [3.25, 92]]),
      "Conga Low / Log Drum": (b, m) =>
        b >= 8 && (m === 1 || m === 3) ? hits([[2.5, 102], [3.75, 108]]) : EMPTY,
      "Bell / Cowbell": half2(hits([[0.0, 96], [0.75, 92], [1.5, 98], [2.75, 94]])),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        "Conga High / Timbale": hits([[2.5, 92], [3.0, 100]]),
        "Rim / Clave": hits([[2.75, 108]]),
        "Conga Low / Log Drum": hits([[3.25, 106], [3.5, 112], [3.75, 118]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[2.0, 114]]),
        "Conga High / Timbale": hits([[2.25, 94], [2.5, 98], [3.0, 106]]),
        "Rim / Clave": hits([[2.75, 112]]),
        "Conga Low / Log Drum": hits([[3.25, 112]]),
        Snare: hits([[3.5, 120]]),
      },
    },
  },
  AMAPIANO: {
    bpm: 113,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: always(n(QUARTER_BEATS, 110)),
      Snare: (_b, m) => (m === 3 ? hits([[3.5, 108]]) : EMPTY),
      "Rim / Clave": (_b, m) =>
        m === 1 || m === 3
          ? hits([[0.75, 98], [1.75, 100], [3.25, 104]])
          : hits([[0.75, 98], [2.5, 102]]),
      "Snare Ghost": always(hits([[1.5, 40], [3.75, 44]])),
      "Hat Closed": always(n(OFFBEAT_BEATS, 88)),
      "Hat Open": (_b, m) => (m === 1 || m === 3 ? hits([[3.5, 94]]) : EMPTY),
      Shaker: always(wave(ALL_16_BEATS, [96, 62, 82, 58])),
      "Conga High / Timbale": half2(hits([[1.25, 88], [2.75, 92]])),
      "Bell / Cowbell": half2(hits([[0.5, 88], [2.5, 90]])),
      "Conga Low / Log Drum": secondHalf((_b, m) =>
        m === 1
          ? hits([[0.0, 114], [1.25, 108], [2.0, 114], [3.5, 118]])
          : m === 3
            ? hits([[0.0, 114], [0.75, 106], [1.5, 110], [2.25, 112], [2.75, 116], [3.5, 120]])
            : hits([[0.0, 114], [0.75, 106], [1.75, 110], [2.5, 116]]),
      ),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        "Conga Low / Log Drum": hits([[2.5, 108], [2.75, 112], [3.25, 116], [3.5, 122]]),
        "Rim / Clave": hits([[3.0, 106]]),
        "Conga High / Timbale": hits([[3.75, 102]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[0.0, 110], [1.0, 110], [2.0, 110]]),
        Shaker: hits([[0.0, 92], [0.5, 84], [1.0, 92], [1.5, 84]]),
        "Rim / Clave": hits([[0.75, 100], [2.5, 106]]),
        "Conga Low / Log Drum": hits([[1.5, 108], [2.0, 112], [2.25, 114], [3.0, 118], [3.25, 120], [3.5, 126]]),
        "Conga High / Timbale": hits([[1.75, 94], [2.75, 102]]),
      },
    },
  },
  REGGAETON: {
    bpm: 94,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: always(n(QUARTER_BEATS, 120)),
      Snare: always(hits([[0.75, 118], [1.5, 114], [2.75, 118], [3.5, 116]])),
      "Rim / Clave": always(n([0.75, 2.75], 108)),
      "Snare Ghost": (_b, m) => (m === 1 || m === 3 ? hits([[2.25, 44], [3.75, 48]]) : EMPTY),
      "Hat Closed": always(wave(EIGHTH_BEATS, [96, 76])),
      "Hat Open": always(hits([[0.5, 98], [2.5, 100]])),
      Shaker: half2(wave(ALL_16_BEATS, [88, 58, 76, 54])),
      "Conga High / Timbale": (b, m) => (b >= 8 && m === 3 ? hits([[3.25, 96]]) : EMPTY),
      "Conga Low / Log Drum": (b, m) => (b >= 8 && (m === 1 || m === 3) ? hits([[1.75, 98]]) : EMPTY),
      "Bell / Cowbell": half2(hits([[0.0, 96], [1.5, 94], [2.0, 98], [3.5, 96]])),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.0, 118], [3.0, 120]]),
        "Conga High / Timbale": hits([[2.5, 98], [3.0, 104]]),
        Snare: hits([[2.75, 112], [3.25, 114], [3.5, 118], [3.625, 122], [3.75, 126]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[0.0, 120], [1.0, 120], [2.0, 120]]),
        Snare: hits([[0.75, 116], [1.5, 114], [2.5, 104], [2.75, 108], [3.0, 112], [3.125, 116], [3.25, 120], [3.375, 124], [3.5, 127]]),
        "Conga High / Timbale": hits([[2.0, 98], [2.25, 104]]),
      },
    },
  },
  DEMBOW: {
    bpm: 118,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? n([0.0, 1.0, 2.0, 2.5, 3.0], 120)
          : m === 3
            ? n([0.0, 0.5, 1.0, 2.0, 3.0], 122)
            : n(QUARTER_BEATS, 122),
      Snare: (_b, m) => {
        const base = hits([[0.75, 120], [1.5, 118], [2.75, 120], [3.5, 120]]);
        return m === 3 ? merge(base, hits([[3.75, 124]])) : base;
      },
      "Rim / Clave": always(n([0.75, 1.5, 2.75, 3.5], 114)),
      "Snare Ghost": always(hits([[0.25, 46], [2.25, 48]])),
      "Hat Closed": always(n([0.0, 0.5, 2.0, 2.5], 98)),
      "Hat Open": always(hits([[1.5, 104], [3.5, 106]])),
      Shaker: half2(wave(EIGHTH_BEATS, [88, 70])),
      "Conga High / Timbale": (b, m) =>
        b >= 8 && (m === 1 || m === 3) ? hits([[2.25, 98], [3.25, 102]]) : EMPTY,
      "Conga Low / Log Drum": half2(n([0.0, 2.0], 104)),
      "Bell / Cowbell": always(hits([[0.0, 108], [0.75, 102], [1.5, 106], [2.75, 104], [3.5, 110]])),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.0, 120], [3.0, 120]]),
        Snare: hits([[2.0, 112], [2.5, 114], [2.75, 116], [3.0, 118], [3.25, 120], [3.5, 122], [3.625, 124], [3.75, 127]]),
        "Bell / Cowbell": hits([[2.0, 108], [2.75, 112], [3.5, 116]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [1.5, 1.75],
      roles: {
        Kick: hits([[0.0, 122], [1.0, 120], [2.0, 122], [3.0, 122]]),
        "Bell / Cowbell": hits([[0.0, 110], [2.0, 112], [3.0, 116]]),
        Snare: hits([[0.75, 120], [2.25, 114], [2.5, 116], [2.75, 118], [3.25, 120], [3.5, 122], [3.625, 124], [3.75, 127]]),
        "Rim / Clave": hits([[0.75, 114], [2.75, 116], [3.5, 120]]),
        "Conga High / Timbale": hits([[2.0, 104], [3.0, 110]]),
      },
    },
  },
  BAILE: {
    bpm: 130,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 122], [2.0, 120], [3.5, 118]])
          : m === 3
            ? hits([[0.0, 122], [2.0, 120], [2.5, 116], [3.5, 120]])
            : hits([[0.0, 122], [2.0, 120], [2.5, 116]]),
      Snare: (_b, m) =>
        m === 3
          ? hits([[0.75, 118], [1.5, 120], [3.0, 122], [3.75, 124]])
          : hits([[0.75, 118], [1.5, 120], [3.0, 122]]),
      "Rim / Clave": always(hits([[0.75, 112], [1.5, 114]])),
      "Snare Ghost": always(hits([[1.25, 44], [2.25, 46], [3.25, 48]])),
      "Hat Closed": always(wave(EIGHTH_BEATS, [100, 82])),
      "Hat Open": always(hits([[0.5, 102], [2.5, 104]])),
      Shaker: half2(wave(ALL_16_BEATS, [92, 62, 80, 58])),
      "Conga High / Timbale": always(hits([[0.75, 114], [1.5, 116], [3.0, 118]])),
      "Conga Low / Log Drum": half2(hits([[0.0, 114], [2.0, 112]])),
      "Bell / Cowbell": half2(hits([[0.0, 104], [0.75, 100], [1.5, 104], [3.0, 108]])),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.0, 120], [3.0, 120]]),
        Snare: hits([[2.0, 114], [2.5, 116], [3.0, 118], [3.25, 120], [3.5, 122], [3.625, 124], [3.75, 127]]),
        "Conga High / Timbale": hits([[2.25, 104], [2.75, 110]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 122], [2.0, 120], [3.0, 122]]),
        "Bell / Cowbell": hits([[0.0, 104], [0.75, 104], [1.5, 106], [3.0, 114]]),
        Snare: hits([[0.75, 118], [1.5, 120], [2.25, 114], [2.75, 116], [3.25, 120], [3.5, 122], [3.625, 124], [3.75, 127]]),
        "Conga High / Timbale": hits([[1.75, 104], [2.5, 110]]),
        "Conga Low / Log Drum": hits([[2.0, 112]]),
      },
    },
  },
  DANCEHALL: {
    bpm: 100,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 118], [0.75, 108], [2.5, 114]])
          : m === 3
            ? hits([[0.0, 118], [0.75, 108], [1.5, 114], [2.5, 112], [3.5, 116]])
            : hits([[0.0, 118], [0.75, 108], [1.5, 114], [2.75, 112]]),
      Snare: always(hits([[1.5, 118], [3.5, 120]])),
      "Rim / Clave": always(hits([[0.75, 102], [2.75, 104]])),
      "Snare Ghost": always(hits([[2.25, 42], [3.25, 46]])),
      "Hat Closed": always(wave(EIGHTH_BEATS, [96, 74])),
      "Hat Open": always(hits([[0.5, 98], [2.5, 100]])),
      Shaker: half2(wave(ALL_16_BEATS, [88, 58, 74, 54])),
      "Conga High / Timbale": (b, m) =>
        b >= 8 && (m === 1 || m === 3) ? hits([[1.75, 96], [3.75, 102]]) : EMPTY,
      "Conga Low / Log Drum": (b, m) => (b >= 8 && (m === 0 || m === 2) ? hits([[2.0, 104]]) : EMPTY),
      "Bell / Cowbell": half2(hits([[0.0, 98], [1.5, 100], [2.0, 98], [3.5, 102]])),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        "Conga High / Timbale": hits([[2.5, 96], [2.75, 102], [3.0, 108]]),
        Kick: hits([[3.25, 116]]),
        Snare: hits([[3.5, 124]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[2.0, 116]]),
        "Conga High / Timbale": hits([[2.25, 96], [2.5, 102], [2.75, 108]]),
        Snare: hits([[3.0, 118], [3.5, 126]]),
        "Conga Low / Log Drum": hits([[3.25, 114]]),
      },
    },
  },
  SHATTA: {
    bpm: 108,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 122], [0.75, 116], [1.5, 118], [3.25, 118]])
          : m === 3
            ? hits([[0.0, 122], [1.5, 118], [2.25, 116], [3.5, 120]])
            : hits([[0.0, 122], [1.5, 118], [2.75, 118]]),
      Snare: always(hits([[1.0, 120], [3.5, 122]])),
      "Rim / Clave": (_b, m) =>
        m === 1 ? hits([[2.5, 106], [3.75, 110]]) : hits([[0.75, 104], [2.5, 106]]),
      "Snare Ghost": (_b, m) => (m === 3 ? hits([[3.625, 48], [3.75, 58]]) : EMPTY),
      "Hat Closed": (_b, m) => {
        const base = wave(EIGHTH_BEATS, [100, 80]);
        return m === 1 || m === 3
          ? merge(base, hits([[0.625, 84], [0.75, 94], [2.625, 88], [2.75, 96], [2.875, 106]]))
          : merge(base, hits([[1.25, 84], [1.375, 96], [3.125, 88], [3.25, 100]]));
      },
      "Hat Open": always(hits([[0.5, 102], [2.0, 104]])),
      Shaker: half2(wave(EIGHTH_BEATS, [90, 72])),
      "Conga High / Timbale": (b, m) => (b >= 8 && (m === 1 || m === 3) ? hits([[1.75, 98]]) : EMPTY),
      "Conga Low / Log Drum": (b, m) => (b >= 8 && (m === 0 || m === 2) ? hits([[2.0, 106]]) : EMPTY),
      "Bell / Cowbell": half2(hits([[0.0, 100], [1.0, 102], [2.5, 104]])),
    },
    bar8: {
      cutOffset: 2.25,
      roles: {
        "Rim / Clave": hits([[2.25, 100], [2.75, 106]]),
        Kick: hits([[2.5, 118], [3.25, 120]]),
        "Hat Closed": hits([[2.5, 90], [2.625, 94], [2.75, 102], [3.25, 98], [3.375, 108]]),
        Snare: hits([[3.0, 118], [3.5, 124], [3.75, 127]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [1.5, 1.75, 3.75],
      roles: {
        Kick: hits([[0.0, 122], [2.0, 120], [3.25, 122]]),
        "Hat Closed": hits([[0.0, 100], [0.5, 86], [1.0, 100], [2.0, 102], [2.25, 92], [2.375, 104], [3.0, 98], [3.125, 110]]),
        Snare: hits([[1.0, 120], [2.75, 120], [3.5, 127]]),
        "Rim / Clave": hits([[2.25, 104], [2.5, 108]]),
        "Conga High / Timbale": hits([[3.0, 110]]),
      },
    },
  },
  MOOMBAHTON: {
    bpm: 108,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) => (m === 3 ? merge(n(QUARTER_BEATS, 120), hits([[3.5, 118]])) : n(QUARTER_BEATS, 120)),
      Snare: always(hits([[0.75, 118], [1.5, 116], [2.75, 118], [3.5, 118]])),
      "Rim / Clave": always(hits([[1.0, 116], [3.0, 118]])),
      "Snare Ghost": always(hits([[2.25, 46]])),
      "Hat Closed": always(wave(ALL_16_BEATS, [100, 74, 88, 70])),
      "Hat Open": always(n(OFFBEAT_BEATS, 106)),
      Shaker: half2(wave(EIGHTH_BEATS, [92, 74])),
      "Conga High / Timbale": half2(hits([[1.25, 96], [3.25, 100]])),
      "Conga Low / Log Drum": half2(n([0.0, 2.0], 106)),
      "Bell / Cowbell": half2(n(OFFBEAT_BEATS, 100)),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.0, 118], [3.0, 120]]),
        Snare: hits([[2.0, 108], [2.5, 112], [3.0, 116], [3.25, 120], [3.5, 124], [3.75, 127]]),
        "Conga High / Timbale": hits([[2.75, 106]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[0.0, 120], [1.0, 120], [2.0, 120]]),
        Snare: hits([[0.75, 116], [1.5, 114], [2.0, 108], [2.5, 112], [2.75, 116], [3.0, 120], [3.25, 122], [3.5, 127]]),
        "Rim / Clave": hits([[1.0, 116], [3.0, 120], [3.5, 124]]),
        "Conga High / Timbale": hits([[2.25, 104]]),
      },
    },
  },
  KUDURO: {
    bpm: 136,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1 || m === 3
          ? hits([[0.0, 120], [1.0, 116], [2.0, 118], [2.75, 116], [3.5, 118]])
          : hits([[0.0, 120], [0.75, 114], [1.5, 116], [2.0, 118], [2.75, 114], [3.5, 118]]),
      Snare: (_b, m) =>
        m === 1
          ? hits([[1.5, 116], [3.0, 120]])
          : m === 3
            ? hits([[1.0, 118], [2.5, 118], [3.0, 122]])
            : hits([[1.0, 118], [3.0, 120]]),
      "Rim / Clave": always(hits([[0.5, 102], [1.25, 98], [2.5, 104], [3.25, 100]])),
      "Snare Ghost": always(hits([[1.75, 46], [3.75, 50]])),
      "Hat Closed": always(wave(ALL_16_BEATS, [100, 74, 88, 70])),
      "Hat Open": always(n(OFFBEAT_BEATS, 104)),
      Shaker: always(wave(ALL_16_BEATS, [94, 64, 82, 60])),
      "Conga High / Timbale": always(hits([[0.25, 94], [1.25, 98], [2.25, 96], [3.25, 102]])),
      "Conga Low / Log Drum": half2(hits([[0.75, 106], [2.75, 108]])),
      "Bell / Cowbell": half2(wave([0.0, 0.75, 1.5, 2.0, 2.75, 3.5], [106, 94])),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        "Conga High / Timbale": hits([[2.0, 96], [2.25, 100], [2.75, 106], [3.25, 112]]),
        "Bell / Cowbell": hits([[2.0, 104], [2.75, 108], [3.5, 114]]),
        "Conga Low / Log Drum": hits([[2.5, 106], [3.0, 114], [3.5, 120]]),
        Snare: hits([[3.75, 124]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 120], [0.75, 114], [1.5, 116], [2.0, 118], [3.0, 120]]),
        "Bell / Cowbell": hits([[0.0, 104], [0.75, 100], [1.5, 104], [2.0, 108], [2.75, 112], [3.5, 118]]),
        Snare: hits([[1.0, 118], [2.5, 118], [3.5, 124], [3.75, 127]]),
        "Conga High / Timbale": hits([[1.25, 98], [1.75, 102], [2.25, 108], [2.75, 112]]),
        "Conga Low / Log Drum": hits([[2.0, 112], [3.25, 118]]),
      },
    },
  },
  CUMBIA: {
    bpm: 96,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: always(hits([[0.0, 114], [0.75, 100], [1.0, 112], [2.0, 114], [2.75, 100], [3.0, 112]])),
      Snare: (_b, m) => (m === 1 || m === 3 ? hits([[1.0, 110], [3.0, 112]]) : EMPTY),
      "Rim / Clave": always(hits([[0.5, 102], [1.5, 104], [2.5, 102], [3.5, 106]])),
      "Snare Ghost": always(hits([[1.75, 40], [3.75, 44]])),
      "Hat Closed": always(
        wave([0.0, 0.5, 0.75, 1.0, 1.5, 1.75, 2.0, 2.5, 2.75, 3.0, 3.5, 3.75], [96, 78, 68]),
      ),
      "Hat Open": always(hits([[0.5, 96], [2.5, 98]])),
      Shaker: always(
        wave([0.0, 0.5, 0.75, 1.0, 1.5, 1.75, 2.0, 2.5, 2.75, 3.0, 3.5, 3.75], [94, 76, 64]),
      ),
      "Conga High / Timbale": always(hits([[0.5, 98], [1.5, 100], [2.5, 98], [3.5, 102]])),
      "Conga Low / Log Drum": half2(hits([[0.75, 106], [2.75, 108]])),
      "Bell / Cowbell": half2(wave(QUARTER_BEATS, [106, 94])),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        "Conga High / Timbale": hits([[2.0, 94], [2.5, 98], [2.75, 102], [3.0, 108], [3.25, 112]]),
        "Bell / Cowbell": hits([[2.0, 104], [3.0, 108]]),
        "Conga Low / Log Drum": hits([[3.5, 116], [3.75, 122]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 114], [0.75, 100], [1.0, 112], [2.0, 114]]),
        "Bell / Cowbell": hits([[0.0, 102], [1.0, 100], [2.0, 106], [3.0, 110]]),
        "Rim / Clave": hits([[0.5, 102], [1.5, 104]]),
        Snare: hits([[2.0, 114], [3.0, 118], [3.5, 122]]),
        "Conga High / Timbale": hits([[2.25, 98], [2.5, 102], [2.75, 108], [3.25, 114]]),
        "Conga Low / Log Drum": hits([[3.75, 122]]),
      },
    },
  },
};
