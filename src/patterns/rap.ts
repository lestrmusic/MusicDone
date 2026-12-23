import type { DrumStyleDef } from "../types";
import {
  EIGHTH_BEATS,
  EMPTY,
  OFFBEAT_BEATS,
  always,
  half2,
  hits,
  merge,
  n,
  tri,
  wave,
} from "./shared";

export const RAP_PATTERNS: Record<string, DrumStyleDef> = {
  BOOMBAP: {
    bpm: 90,
    defaultSwing: "heavy",
    swingSubdivision: "8th",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 118], [0.75, 98], [2.5, 114]])
          : m === 3
            ? hits([[0.0, 118], [1.75, 100], [2.25, 106], [2.5, 114]])
            : hits([[0.0, 118], [1.75, 102], [2.5, 114]]),
      Snare: always(hits([[1.0, 118], [3.0, 120]])),
      "Rim / Counter-Snare": (_b, m) => (m === 1 || m === 3 ? hits([[3.75, 84]]) : EMPTY),
      "Snare Ghost": (_b, m) =>
        m === 1
          ? hits([[1.75, 42], [2.25, 44], [3.5, 46]])
          : m === 3
            ? hits([[0.75, 40], [3.25, 46]])
            : hits([[0.75, 40], [2.25, 44], [3.75, 46]]),
      "Hat Closed": always(wave(EIGHTH_BEATS, [98, 72])),
      "Hat Open": (_b, m) => (m === 1 || m === 3 ? hits([[3.5, 96]]) : EMPTY),
      "Perc / Cowbell": half2(hits([[0.0, 86], [2.0, 88]])),
    },
    bar8: {
      cutOffset: 2.75,
      roles: {
        Kick: hits([[2.75, 112], [3.5, 116]]),
        Snare: hits([[3.0, 120]]),
        "Snare Ghost": hits([[3.25, 48], [3.75, 54]]),
        "Hat Open": hits([[3.5, 100]]),
      },
    },
    bar16: {
      cutOffset: 1.5,
      roles: {
        "Snare Ghost": hits([[1.5, 44], [3.25, 48], [3.75, 56]]),
        "Hat Open": hits([[1.5, 96], [3.5, 104]]),
        Kick: hits([[1.75, 108], [2.25, 112], [2.75, 116]]),
        "Rim / Counter-Snare": hits([[2.0, 96]]),
        Snare: hits([[2.5, 116], [3.0, 120], [3.5, 124]]),
      },
    },
  },
  TRAP: {
    bpm: 142,
    defaultSwing: "off",
    grid: "1/32+1/12",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 120], [0.75, 114], [2.5, 118]])
          : m === 3
            ? hits([[0.0, 120], [1.5, 116], [2.75, 118], [3.5, 116]])
            : hits([[0.0, 120], [1.5, 116], [2.75, 118]]),
      Snare: (_b, m) => (m === 1 || m === 3 ? hits([[2.0, 114]]) : EMPTY),
      Clap: always(hits([[2.0, 120]])),
      "Rim / Counter-Snare": (_b, m) =>
        m === 1
          ? hits([[1.5, 92], [3.25, 96]])
          : m === 3
            ? hits([[0.75, 92], [3.25, 96]])
            : hits([[0.75, 92], [3.5, 98]]),
      "Snare Ghost": (_b, m) =>
        m === 3 ? hits([[3.625, 46], [3.75, 54], [3.875, 64]]) : EMPTY,
      "Hat Closed": (_b, m) => {
        const base = wave(EIGHTH_BEATS, [102, 78]);
        return m === 1 || m === 3
          ? merge(base, hits([[0.625, 82], [0.75, 94], [2.625, 84], [2.75, 92], [2.875, 104]]))
          : merge(base, hits([[1.25, 80], [1.375, 92], [tri(3, 1), 84], [tri(3, 2), 96]]));
      },
      "Hat Open": always(hits([[0.5, 102], [2.5, 104]])),
      "Perc / Cowbell": half2(hits([[0.75, 92], [2.75, 94]])),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        "Rim / Counter-Snare": hits([[2.5, 98], [3.25, 104]]),
        "Hat Closed": hits([[2.5, 86], [2.75, 92], [3.0, 98], [3.125, 88], [3.25, 96], [3.375, 106]]),
        Kick: hits([[2.75, 118]]),
        Snare: hits([[3.5, 118], [3.75, 124]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[0.0, 120], [1.5, 116], [2.75, 118]]),
        "Hat Closed": hits([
          [0.0, 102], [0.5, 80], [1.0, 102], [1.25, 84], [1.375, 96], [1.5, 84],
          [2.0, 104], [tri(2, 1), 88], [tri(2, 2), 98],
        ]),
        "Hat Open": hits([[0.5, 102], [3.5, 108]]),
        "Rim / Counter-Snare": hits([[0.75, 94], [2.5, 102]]),
        Clap: hits([[2.0, 120], [3.5, 126]]),
        Snare: hits([[3.0, 102], [3.125, 106], [3.25, 112], [3.375, 118], [3.5, 126]]),
      },
    },
  },
  DRILL: {
    bpm: 142,
    defaultSwing: "off",
    grid: "1/32+1/12",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 122], [1.5, 116], [2.25, 118]])
          : m === 3
            ? hits([[0.0, 122], [0.75, 116], [2.0, 118], [3.5, 120]])
            : hits([[0.0, 122], [3.5, 118]]),
      Snare: (_b, m) => hits([[m === 1 || m === 3 ? 3.0 : 2.0, 122]]),
      "Rim / Counter-Snare": (_b, m) =>
        m === 1 || m === 3
          ? hits([[1.5, 96], [2.25, 100], [3.75, 104]])
          : hits([[0.75, 96], [1.5, 98], [3.25, 102]]),
      "Snare Ghost": (_b, m) =>
        m === 1
          ? hits([[2.75, 50]])
          : m === 3
            ? hits([[2.625, 46], [2.75, 54], [2.875, 62]])
            : EMPTY,
      "Hat Closed": (_b, m) => {
        const base = hits([[0.0, 104], [0.75, 88], [1.5, 96], [2.0, 104], [2.75, 88], [3.5, 98]]);
        return m === 1 || m === 3
          ? merge(base, hits([[tri(1, 2), 84], [3.625, 88], [3.75, 98], [3.875, 110]]))
          : base;
      },
      "Hat Open": always(hits([[0.5, 100], [2.5, 102]])),
      "Perc / Cowbell": half2(hits([[0.75, 92], [2.25, 94]])),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        "Rim / Counter-Snare": hits([[2.0, 98], [2.5, 104]]),
        "Hat Closed": hits([[2.0, 100], [2.75, 90], [3.25, 94], [3.375, 104]]),
        Kick: hits([[2.25, 118]]),
        Snare: hits([[3.0, 122], [3.5, 124]]),
        "Snare Ghost": hits([[3.625, 52], [3.75, 62]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      vacuumCuts: [3.75],
      roles: {
        Snare: hits([[2.0, 120], [3.0, 124], [3.25, 118]]),
        "Hat Closed": hits([[2.0, 102], [tri(2, 1), 86], [tri(2, 2), 96], [3.25, 94], [3.375, 106]]),
        Kick: hits([[2.25, 118], [3.5, 122]]),
        "Rim / Counter-Snare": hits([[2.5, 98], [2.75, 104]]),
        Crash: hits([[3.0, 114]]),
      },
    },
  },
  RAGE: {
    bpm: 152,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(
          m === 1
            ? [0.0, 0.5, 1.5, 3.25]
            : m === 3
              ? [0.0, 0.25, 0.75, 1.5, 2.75]
              : [0.0, 0.75, 1.5, 2.5],
          122,
        ),
      Snare: (_b, m) => (m === 1 || m === 3 ? n([2.0, 3.75], 118) : EMPTY),
      Clap: always(n([2.0], 122)),
      "Rim / Counter-Snare": (_b, m) =>
        n(m === 1 ? [0.75, 3.25] : m === 3 ? [2.5, 3.25] : [1.25, 3.5], 104),
      "Snare Ghost": (_b, m) => (m === 3 ? hits([[3.5, 52], [3.625, 60]]) : EMPTY),
      "Hat Closed": (_b, m) => {
        const base = n(EIGHTH_BEATS, 106);
        return m === 1 || m === 3
          ? merge(base, hits([[1.625, 92], [1.75, 102], [1.875, 112]]))
          : merge(base, hits([[0.25, 94], [0.375, 106], [2.25, 94], [2.375, 108]]));
      },
      "Hat Open": (_b, m) => n(m === 1 || m === 3 ? [0.0, 1.5, 2.5] : [0.0, 2.5], 110),
      "Perc / Cowbell": half2(n(OFFBEAT_BEATS, 100)),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Clap: hits([[2.0, 120], [3.0, 122]]),
        "Hat Open": hits([[2.0, 110], [3.0, 112]]),
        Snare: hits([[2.5, 116], [3.25, 118], [3.5, 122], [3.75, 127]]),
        Kick: hits([[2.75, 120]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[0.0, 122], [0.5, 118], [1.5, 120], [2.75, 122]]),
        Crash: hits([[0.0, 116]]),
        "Hat Closed": hits([
          [0.0, 106], [0.5, 102], [1.0, 106], [1.25, 94], [1.375, 108],
          [2.0, 106], [2.75, 96], [2.875, 104], [3.0, 110], [3.125, 116],
        ]),
        "Rim / Counter-Snare": hits([[1.0, 104], [2.25, 108]]),
        Clap: hits([[2.0, 120], [3.0, 122], [3.5, 126]]),
        Snare: hits([[2.0, 118], [2.5, 116], [3.25, 120], [3.5, 126]]),
      },
    },
  },
  JERK: {
    bpm: 132,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 118], [0.75, 108], [2.25, 112]])
          : m === 3
            ? hits([[0.0, 118], [1.25, 108], [2.5, 112], [3.5, 116]])
            : hits([[0.0, 118], [1.25, 108], [2.75, 114]]),
      Snare: (_b, m) =>
        m === 1
          ? hits([[1.75, 116], [3.5, 114]])
          : m === 3
            ? hits([[2.0, 118], [3.25, 116]])
            : hits([[2.0, 118]]),
      Clap: (_b, m) => hits([[m === 1 ? 1.75 : 2.0, m === 1 ? 116 : 118]]),
      "Rim / Counter-Snare": always(hits([[0.5, 92], [1.5, 96], [3.0, 100]])),
      "Snare Ghost": (_b, m) =>
        m === 1 || m === 3 ? hits([[1.0, 44], [3.75, 48]]) : hits([[2.5, 44], [3.75, 48]]),
      "Hat Closed": always(wave([0.0, 0.5, 1.0, 1.75, 2.0, 2.5, 3.25], [98, 76])),
      "Hat Open": always(hits([[0.25, 96], [1.5, 100], [2.75, 98], [3.5, 104]])),
      "Perc / Cowbell": half2(hits([[0.75, 94], [2.25, 96], [3.75, 100]])),
    },
    bar8: {
      cutOffset: 2.25,
      roles: {
        "Rim / Counter-Snare": hits([[2.25, 96], [2.75, 104]]),
        Kick: hits([[2.5, 116], [3.5, 118]]),
        "Hat Open": hits([[2.75, 102], [3.5, 108]]),
        Clap: hits([[3.0, 118], [3.25, 124]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      vacuumCuts: [2.5],
      roles: {
        Clap: hits([[2.0, 118], [3.0, 120], [3.25, 126]]),
        "Rim / Counter-Snare": hits([[2.25, 100]]),
        Kick: hits([[2.75, 118], [3.5, 120]]),
        "Hat Open": hits([[2.75, 104], [3.5, 110]]),
        Snare: hits([[3.25, 122]]),
        "Snare Ghost": hits([[3.75, 56]]),
      },
    },
  },
  SEXYDRILL: {
    bpm: 146,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 118], [1.0, 114], [2.0, 116], [3.25, 112]])
          : m === 3
            ? hits([[0.0, 118], [1.0, 114], [2.5, 116], [3.5, 116]])
            : hits([[0.0, 118], [1.0, 114], [2.5, 116]]),
      Snare: (_b, m) => hits([[m === 1 || m === 3 ? 3.0 : 2.0, m === 1 || m === 3 ? 120 : 118]]),
      Clap: (_b, m) => hits([[m === 1 || m === 3 ? 3.0 : 2.0, m === 1 || m === 3 ? 120 : 118]]),
      "Rim / Counter-Snare": always(hits([[0.75, 92], [1.5, 96], [2.75, 98]])),
      "Snare Ghost": always(hits([[1.75, 44], [3.75, 48]])),
      "Hat Closed": always(wave([0.0, 0.75, 1.5, 2.0, 2.75, 3.5], [100, 78, 88])),
      "Hat Open": always(hits([[0.5, 98], [2.25, 100]])),
      "Perc / Cowbell": half2(hits([[1.25, 90], [3.25, 94]])),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        "Rim / Counter-Snare": hits([[2.5, 96], [2.75, 102]]),
        Snare: hits([[3.0, 122]]),
        Clap: hits([[3.0, 122]]),
        Kick: hits([[3.5, 118]]),
        "Hat Open": hits([[3.5, 106]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      vacuumCuts: [3.75],
      roles: {
        Snare: hits([[2.0, 118], [3.0, 124]]),
        Clap: hits([[2.0, 118], [3.0, 124]]),
        "Hat Open": hits([[2.25, 100], [3.5, 108]]),
        Kick: hits([[2.5, 116], [3.5, 120]]),
        "Rim / Counter-Snare": hits([[2.75, 98], [3.25, 106]]),
      },
    },
  },
  PHONK: {
    bpm: 144,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(
          m === 1
            ? [0.0, 0.5, 1.5, 2.5, 3.5]
            : m === 3
              ? [0.0, 0.75, 1.5, 2.5, 3.25]
              : [0.0, 0.75, 1.5, 2.75],
          122,
        ),
      Snare: (_b, m) =>
        m === 3 ? hits([[2.0, 122], [3.5, 116], [3.75, 124]]) : hits([[2.0, 122]]),
      Clap: always(n([2.0], 118)),
      "Rim / Counter-Snare": (_b, m) => (m === 1 || m === 3 ? n([1.0, 3.0], 104) : EMPTY),
      "Snare Ghost": (_b, m) =>
        n(m === 1 ? [2.75, 3.75] : m === 3 ? [1.75, 2.75] : [1.75, 3.75], 46),
      "Hat Closed": (_b, m) => {
        const base = n(EIGHTH_BEATS, 104);
        return m === 1 || m === 3
          ? merge(base, hits([[2.625, 88], [2.75, 96], [2.875, 104], [3.625, 92], [3.75, 102], [3.875, 112]]))
          : merge(base, hits([[1.25, 88], [1.375, 98], [3.25, 90], [3.375, 102]]));
      },
      "Hat Open": always(n([0.5, 2.5], 106)),
      "Perc / Cowbell": (_b, m) =>
        n(m === 1 || m === 3 ? [0.0, 0.5, 1.25, 2.0, 2.5, 3.25] : [0.0, 0.75, 1.5, 2.0, 2.75, 3.5], 114),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Snare: hits([[2.0, 120], [2.5, 112], [3.0, 116], [3.5, 120], [3.625, 122], [3.75, 127]]),
        "Perc / Cowbell": hits([[2.0, 112], [2.75, 114], [3.5, 118]]),
        Kick: hits([[2.75, 120]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 122], [0.75, 118], [1.5, 120], [2.75, 120]]),
        "Perc / Cowbell": hits([[0.0, 112], [0.75, 110], [1.5, 114], [2.0, 116], [2.75, 116], [3.5, 120]]),
        Crash: hits([[0.0, 116], [2.0, 116]]),
        "Snare Ghost": hits([[1.75, 48]]),
        Snare: hits([[2.0, 122], [2.5, 114], [3.0, 116], [3.25, 118], [3.5, 122], [3.625, 124], [3.75, 127]]),
        Clap: hits([[2.0, 118], [3.5, 122]]),
      },
    },
  },
  WESTCOAST: {
    bpm: 98,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 118], [1.75, 108], [2.5, 116]])
          : m === 3
            ? hits([[0.0, 118], [0.75, 106], [1.75, 108], [2.5, 116], [3.5, 114]])
            : hits([[0.0, 118], [0.75, 106], [2.25, 110], [2.5, 116]]),
      Snare: (_b, m) => (m === 1 || m === 3 ? hits([[1.0, 114], [3.0, 118]]) : EMPTY),
      Clap: always(hits([[1.0, 118], [3.0, 120]])),
      "Rim / Counter-Snare": (_b, m) =>
        m === 1 || m === 3
          ? hits([[0.5, 92], [1.5, 96], [3.75, 102]])
          : hits([[1.5, 96], [3.5, 100]]),
      "Snare Ghost": always(hits([[2.75, 44]])),
      "Hat Closed": always(wave(EIGHTH_BEATS, [98, 76])),
      "Hat Open": always(hits([[0.5, 98], [2.5, 100]])),
      "Perc / Cowbell": half2(hits([[0.0, 98], [1.5, 94], [2.0, 100], [3.5, 96]])),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Kick: hits([[2.5, 116], [3.25, 118]]),
        "Rim / Counter-Snare": hits([[2.75, 98], [3.75, 108]]),
        Clap: hits([[3.0, 120], [3.5, 124]]),
        "Hat Open": hits([[3.5, 106]]),
      },
    },
    bar16: {
      cutOffset: 1.5,
      vacuumCuts: [3.75],
      roles: {
        "Rim / Counter-Snare": hits([[1.5, 96], [2.0, 102], [2.75, 106]]),
        Kick: hits([[2.25, 116], [3.25, 118]]),
        Clap: hits([[2.5, 116], [3.0, 120], [3.5, 126]]),
        "Hat Open": hits([[2.5, 104], [3.5, 110]]),
        Snare: hits([[3.0, 118], [3.5, 124]]),
      },
    },
  },
  DETROIT: {
    bpm: 190,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(
          m === 1
            ? [0.0, 1.0, 1.5, 2.75, 3.5]
            : m === 3
              ? [0.0, 0.5, 1.0, 1.5, 2.5, 3.5]
              : [0.0, 0.5, 1.5, 2.5, 3.0],
          122,
        ),
      Snare: (_b, m) => (m === 3 ? hits([[2.0, 122], [3.0, 120]]) : hits([[2.0, 122]])),
      Clap: (_b, m) => (m === 3 ? hits([[2.0, 122], [3.0, 120]]) : hits([[2.0, 122]])),
      "Rim / Counter-Snare": (_b, m) =>
        n(m === 1 || m === 3 ? [0.75, 2.25] : [0.75, 3.5], 106),
      "Snare Ghost": (_b, m) => (m === 3 ? hits([[3.75, 56]]) : EMPTY),
      "Hat Closed": (_b, m) => {
        const base = n(EIGHTH_BEATS, 104);
        return m === 1 || m === 3
          ? merge(base, hits([[1.25, 94], [1.75, 100], [3.25, 96], [3.75, 108]]))
          : base;
      },
      "Hat Open": always(n([0.5, 2.5], 108)),
      "Perc / Cowbell": always(n([0.25, 1.25, 2.75, 3.75], 110)),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Clap: hits([[2.0, 120], [3.0, 122], [3.5, 126]]),
        Snare: hits([[2.0, 120], [3.0, 122], [3.5, 126]]),
        "Perc / Cowbell": hits([[2.25, 106], [2.75, 110], [3.75, 116]]),
        Kick: hits([[2.5, 118], [3.25, 120]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 122], [0.5, 116], [1.5, 118], [2.5, 120], [3.25, 122]]),
        Crash: hits([[0.0, 116], [3.0, 116]]),
        "Perc / Cowbell": hits([[0.25, 106], [1.75, 108], [2.25, 112], [3.25, 116]]),
        "Rim / Counter-Snare": hits([[0.75, 104], [1.25, 106], [2.75, 110]]),
        Clap: hits([[2.0, 122], [3.0, 122], [3.5, 124], [3.75, 127]]),
        Snare: hits([[2.0, 122], [3.0, 122], [3.5, 124], [3.75, 127]]),
      },
    },
  },
  PLUGGNB: {
    bpm: 140,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 114], [1.5, 108], [3.25, 110]])
          : m === 3
            ? hits([[0.0, 114], [1.25, 106], [2.75, 112]])
            : hits([[0.0, 114], [1.25, 106], [2.5, 112]]),
      Snare: (_b, m) => (m === 1 || m === 3 ? hits([[2.0, 108]]) : EMPTY),
      Clap: always(hits([[2.0, 114]])),
      "Rim / Counter-Snare": (_b, m) =>
        m === 1
          ? hits([[0.75, 88], [2.75, 92], [3.5, 94]])
          : m === 3
            ? hits([[0.75, 88], [3.25, 94], [3.75, 98]])
            : hits([[0.75, 88], [3.5, 92]]),
      "Snare Ghost": always(hits([[1.75, 42]])),
      "Hat Closed": (_b, m) => {
        const base = wave([0.0, 0.5, 1.0, 1.25, 1.5, 2.0, 2.5, 3.0, 3.25, 3.5], [96, 74]);
        return m === 1 || m === 3
          ? merge(base, hits([[1.625, 76], [1.75, 86], [3.625, 82], [3.75, 92], [3.875, 102]]))
          : base;
      },
      "Hat Open": always(hits([[0.75, 94], [2.25, 96], [3.75, 98]])),
      "Perc / Cowbell": half2(hits([[0.5, 88], [2.75, 92]])),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        "Rim / Counter-Snare": hits([[2.5, 92], [3.0, 98]]),
        "Hat Closed": hits([[2.5, 84], [2.75, 88], [3.125, 82], [3.25, 90], [3.375, 98]]),
        Kick: hits([[2.75, 114]]),
        Clap: hits([[3.5, 118]]),
        "Hat Open": hits([[3.75, 102]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      vacuumCuts: [3.75],
      roles: {
        Clap: hits([[2.0, 114], [3.5, 120]]),
        "Hat Closed": hits([[2.0, 96], [2.5, 88], [3.125, 82], [3.25, 90], [3.375, 100]]),
        "Hat Open": hits([[2.25, 96], [3.5, 104]]),
        Kick: hits([[2.5, 114]]),
        "Rim / Counter-Snare": hits([[2.75, 94], [3.25, 102]]),
        "Snare Ghost": hits([[3.0, 48]]),
      },
    },
  },
};
