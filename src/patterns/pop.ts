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
  wave,
} from "./shared";

export const POP_PATTERNS: Record<string, DrumStyleDef> = {
  MODERN: {
    bpm: 112,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 116], [2.5, 112]])
          : m === 3
            ? hits([[0.0, 116], [1.5, 106], [2.5, 112], [3.5, 110]])
            : hits([[0.0, 116], [1.5, 106], [2.5, 112]]),
      Snare: always(hits([[1.0, 116], [3.0, 118]])),
      Clap: (_b, m) => (m === 1 || m === 3 ? hits([[1.0, 110], [3.0, 114]]) : EMPTY),
      "Snap / Rim": (_b, m) =>
        m === 0 || m === 2
          ? hits([[1.0, 104], [2.25, 78], [3.0, 106]])
          : hits([[1.0, 104], [3.0, 106]]),
      "Hat Closed": always(wave(EIGHTH_BEATS, [98, 76])),
      "Hat Open": always(hits([[0.5, 96], [2.5, 98]])),
      "Shaker / Tamb": half2(wave(ALL_16_BEATS, [92, 58, 78, 54])),
    },
    bar8: {
      cutOffset: 3.0,
      roles: {
        Snare: hits([[3.0, 116]]),
        "Snap / Rim": hits([[3.25, 96]]),
        "Tom High": hits([[3.5, 106]]),
        "Tom Low": hits([[3.75, 118]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[2.0, 114], [2.5, 110]]),
        "Snap / Rim": hits([[2.25, 88]]),
        "Tom High": hits([[2.75, 102]]),
        Snare: hits([[3.0, 118], [3.5, 124]]),
        "Tom Low": hits([[3.25, 114]]),
        Clap: hits([[3.5, 120]]),
        "Hat Open": hits([[3.5, 108]]),
      },
    },
  },
  HYPERPOP: {
    bpm: 148,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? n([0.0, 0.75, 1.75, 2.5, 3.0], 120)
          : m === 3
            ? n([0.0, 0.25, 1.0, 2.25, 3.5], 122)
            : n(QUARTER_BEATS, 122),
      Snare: (_b, m) =>
        n(m === 1 ? [1.0, 2.75, 3.0] : m === 3 ? [1.0, 2.5, 3.0, 3.75] : [1.0, 3.0], 122),
      Clap: always(n([1.0, 3.0], 118)),
      "Snap / Rim": (b, m) => {
        const base = m === 1 || m === 3 ? [0.5, 1.5, 3.25] : [0.5, 2.5];
        return n(b >= 8 ? [...base, 0.75, 2.75].sort((a, c) => a - c) : base, 108);
      },
      "Hat Closed": (_b, m) => {
        const base = n([0.0, 0.25, 0.5, 1.5, 1.75, 2.0, 2.5, 3.5], 106);
        return m === 3 ? merge(base, hits([[3.625, 90], [3.75, 104], [3.875, 118]])) : base;
      },
      "Hat Open": always(n([0.5, 2.5], 110)),
    },
    bar8: {
      cutOffset: 2.25,
      roles: {
        Kick: hits([[2.5, 120], [3.25, 122]]),
        Snare: hits([[2.75, 116], [3.5, 112], [3.625, 118], [3.75, 126]]),
        "Tom High": hits([[3.0, 112]]),
        Clap: hits([[3.5, 120]]),
        "Hat Open": hits([[2.5, 110]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [1.5, 1.75],
      roles: {
        Kick: hits([[0.0, 124], [0.25, 118], [2.0, 122], [2.75, 120]]),
        Snare: hits([[1.0, 122], [2.25, 118], [3.0, 122], [3.5, 108], [3.625, 114], [3.75, 120], [3.875, 127]]),
        Clap: hits([[1.0, 118], [3.0, 120], [3.75, 126]]),
        "Tom High": hits([[2.5, 108]]),
        "Tom Low": hits([[3.25, 118]]),
        Crash: hits([[2.0, 116]]),
      },
    },
  },
  SYNTHPOP: {
    bpm: 118,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 118], [1.5, 110], [2.0, 116]])
          : m === 3
            ? hits([[0.0, 118], [2.0, 116], [3.5, 114]])
            : hits([[0.0, 118], [2.0, 116]]),
      Snare: always(hits([[1.0, 118], [3.0, 120]])),
      Clap: always(hits([[1.0, 118], [3.0, 120]])),
      "Hat Closed": always(wave(ALL_16_BEATS, [102, 72, 88, 68])),
      "Hat Open": always(hits([[1.5, 102], [3.5, 104]])),
      "Shaker / Tamb": half2(wave(EIGHTH_BEATS, [92, 74])),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Snare: hits([[2.5, 116]]),
        "Tom High": hits([[2.75, 96], [3.0, 104]]),
        "Tom Low": hits([[3.25, 110], [3.5, 118], [3.75, 124]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 118], [1.5, 112]]),
        Snare: hits([[1.0, 118], [2.0, 118], [3.5, 124]]),
        Clap: hits([[1.0, 116], [3.5, 122]]),
        "Tom High": hits([[2.25, 94], [2.5, 100], [2.75, 106]]),
        "Tom Low": hits([[3.0, 112], [3.25, 118], [3.75, 124]]),
        "Hat Closed": hits([[0.0, 100], [0.5, 88], [1.0, 100], [1.5, 90]]),
      },
    },
  },
  DISCO: {
    bpm: 122,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) => (m === 3 ? merge(n(QUARTER_BEATS, 116), hits([[3.75, 106]])) : n(QUARTER_BEATS, 116)),
      Snare: always(hits([[1.0, 116], [3.0, 118]])),
      Clap: always(hits([[1.0, 116], [3.0, 118]])),
      "Snap / Rim": (_b, m) => (m === 1 || m === 3 ? hits([[0.75, 84], [2.75, 86]]) : EMPTY),
      "Hat Closed": always(
        wave([0.0, 0.25, 0.75, 1.0, 1.25, 1.75, 2.0, 2.25, 2.75, 3.0, 3.25, 3.75], [96, 66, 74]),
      ),
      "Hat Open": always(n(OFFBEAT_BEATS, 104)),
      "Shaker / Tamb": half2(wave(ALL_16_BEATS, [94, 62, 82, 58])),
    },
    bar8: {
      cutOffset: 2.75,
      roles: {
        "Tom High": hits([[2.75, 96]]),
        Snare: hits([[3.0, 118], [3.5, 124]]),
        Clap: hits([[3.0, 118], [3.5, 124]]),
        Kick: hits([[3.25, 114]]),
        "Tom Low": hits([[3.75, 118]]),
        "Hat Open": hits([[3.5, 108]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 116], [1.0, 116], [2.0, 114], [3.25, 118]]),
        Snare: hits([[1.0, 116], [2.5, 118], [3.5, 124]]),
        Clap: hits([[1.0, 116], [2.5, 118], [3.5, 124]]),
        "Tom High": hits([[2.25, 96], [2.75, 104]]),
        "Tom Low": hits([[3.0, 112], [3.75, 122]]),
        "Hat Open": hits([[0.5, 102], [1.5, 102], [2.5, 106], [3.5, 112]]),
        "Shaker / Tamb": hits([[0.0, 90], [0.5, 84], [1.0, 92], [1.5, 84]]),
      },
    },
  },
  ELECTROPOP: {
    bpm: 124,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) => n(m === 3 ? [0.0, 1.0, 2.0, 3.5] : QUARTER_BEATS, 118),
      Snare: (_b, m) => (m === 1 || m === 3 ? n([1.0, 3.0], 116) : EMPTY),
      Clap: always(n([1.0, 3.0], 118)),
      "Snap / Rim": always(n([0.75, 2.75], 98)),
      "Hat Closed": always(n(EIGHTH_BEATS, 102)),
      "Hat Open": always(n(OFFBEAT_BEATS, 106)),
      "Shaker / Tamb": half2(n(OFFBEAT_BEATS, 98)),
    },
    bar8: {
      cutOffset: 3.0,
      roles: {
        Kick: hits([[3.0, 116]]),
        Clap: hits([[3.0, 118], [3.5, 124]]),
        Snare: hits([[3.5, 122]]),
        "Tom Low": hits([[3.75, 116]]),
        "Hat Open": hits([[3.5, 108]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[2.0, 116], [2.75, 118]]),
        "Tom High": hits([[2.25, 96]]),
        Clap: hits([[2.5, 114], [3.0, 120], [3.5, 126]]),
        Snare: hits([[3.0, 118], [3.5, 124]]),
        "Tom Low": hits([[3.25, 116]]),
        "Hat Open": hits([[2.5, 104], [3.5, 112]]),
      },
    },
  },
  ALTDARK: {
    bpm: 98,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 116], [2.25, 108]])
          : m === 3
            ? hits([[0.0, 116], [1.75, 106], [3.5, 112]])
            : hits([[0.0, 116], [1.75, 106]]),
      Snare: (_b, m) => (m === 1 || m === 3 ? hits([[1.0, 112], [3.0, 118]]) : EMPTY),
      Clap: always(hits([[3.0, 114]])),
      "Snap / Rim": (_b, m) =>
        m === 0 || m === 2
          ? hits([[1.0, 102], [2.5, 82], [3.0, 104]])
          : hits([[1.0, 102], [3.0, 104]]),
      "Hat Closed": always(wave([0.0, 0.5, 1.0, 2.0, 2.5, 3.0], [94, 72])),
      "Hat Open": always(hits([[1.5, 94], [3.5, 98]])),
      "Shaker / Tamb": half2(hits([[0.5, 82], [2.5, 86]])),
    },
    bar8: {
      cutOffset: 3.0,
      roles: {
        "Snap / Rim": hits([[3.0, 108]]),
        "Tom High": hits([[3.25, 96]]),
        "Tom Low": hits([[3.5, 112]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[2.0, 114], [3.25, 116]]),
        "Tom Low": hits([[2.25, 102], [3.5, 118]]),
        "Hat Open": hits([[2.5, 98]]),
        "Snap / Rim": hits([[2.75, 92]]),
        Snare: hits([[3.0, 120]]),
        Clap: hits([[3.0, 120]]),
      },
    },
  },
  RNB: {
    bpm: 94,
    defaultSwing: "heavy",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 116], [1.5, 104], [2.5, 112]])
          : m === 3
            ? hits([[0.0, 116], [0.75, 96], [2.25, 104], [3.5, 110]])
            : hits([[0.0, 116], [0.75, 96], [2.5, 112]]),
      Snare: always(hits([[1.0, 114], [3.0, 118]])),
      Clap: (_b, m) => (m === 1 || m === 3 ? hits([[3.0, 110]]) : EMPTY),
      "Snap / Rim": (_b, m) =>
        m === 0 || m === 2
          ? hits([[1.0, 100], [1.75, 78], [3.0, 102]])
          : hits([[1.0, 100], [3.0, 102]]),
      "Hat Closed": (_b, m) => {
        const base = wave(EIGHTH_BEATS, [94, 70]);
        return m === 1 || m === 3 ? merge(base, hits([[1.75, 64], [3.75, 72]])) : base;
      },
      "Hat Open": always(hits([[1.5, 92], [3.5, 96]])),
      "Shaker / Tamb": half2(wave(EIGHTH_BEATS, [86, 66])),
    },
    bar8: {
      cutOffset: 2.75,
      roles: {
        "Snap / Rim": hits([[2.75, 90]]),
        Snare: hits([[3.0, 116]]),
        "Tom High": hits([[3.25, 98]]),
        "Tom Low": hits([[3.5, 108], [3.75, 118]]),
      },
    },
    bar16: {
      cutOffset: 1.5,
      roles: {
        "Hat Open": hits([[1.5, 92], [3.5, 100]]),
        "Snap / Rim": hits([[1.75, 82], [2.25, 88]]),
        "Tom High": hits([[2.0, 94], [2.75, 102]]),
        Kick: hits([[2.5, 114]]),
        Snare: hits([[3.0, 118]]),
        "Tom Low": hits([[3.25, 108], [3.5, 114], [3.75, 122]]),
      },
    },
  },
  INDIE: {
    bpm: 114,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 114], [1.5, 104], [2.5, 110]])
          : m === 3
            ? hits([[0.0, 114], [2.0, 108], [2.75, 110]])
            : hits([[0.0, 114], [2.0, 106], [2.5, 112]]),
      Snare: always(hits([[1.0, 114], [3.0, 116]])),
      "Snap / Rim": (_b, m) =>
        m === 0 || m === 2 ? hits([[1.75, 74], [3.75, 78]]) : hits([[2.25, 76], [3.75, 80]]),
      "Hat Closed": always(wave(EIGHTH_BEATS, [96, 74])),
      "Hat Open": always(hits([[2.5, 94], [3.5, 98]])),
      "Shaker / Tamb": half2(wave(EIGHTH_BEATS, [88, 68])),
    },
    bar8: {
      cutOffset: null,
      roles: {
        "Tom High": hits([[2.25, 90], [3.25, 100]]),
        "Tom Low": hits([[3.5, 112]]),
      },
    },
    bar16: {
      cutOffset: 1.75,
      roles: {
        "Snap / Rim": hits([[1.75, 82]]),
        Kick: hits([[2.0, 112], [2.5, 114]]),
        "Tom High": hits([[2.25, 94], [3.25, 104]]),
        Snare: hits([[2.75, 112], [3.0, 118]]),
        "Tom Low": hits([[3.5, 114], [3.75, 122]]),
      },
    },
  },
  KPOP: {
    bpm: 126,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? n([0.0, 0.75, 1.5, 2.5], 118)
          : m === 3
            ? n([0.0, 1.0, 2.0, 2.75, 3.5], 120)
            : n(QUARTER_BEATS, 120),
      Snare: (_b, m) =>
        n(m === 1 ? [1.0, 2.75] : m === 3 ? [1.0, 3.0, 3.5] : [1.0, 3.0], 118),
      Clap: always(n([1.0, 3.0], 116)),
      "Snap / Rim": (_b, m) => n(m === 1 ? [2.0, 3.5] : [0.5, 2.5], 102),
      "Hat Closed": (_b, m) => {
        const base = n(ALL_16_BEATS, 100);
        return m === 3 ? merge(base, hits([[3.625, 88], [3.875, 112]])) : base;
      },
      "Hat Open": always(n([0.5, 2.5], 106)),
      "Shaker / Tamb": half2(n(EIGHTH_BEATS, 96)),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Kick: hits([[2.5, 118], [3.25, 120]]),
        Snare: hits([[2.75, 116], [3.5, 122], [3.75, 126]]),
        "Tom High": hits([[3.0, 106]]),
        Clap: hits([[3.5, 120]]),
        "Hat Open": hits([[2.5, 104]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [2.0],
      roles: {
        Kick: hits([[0.0, 120], [1.0, 118], [2.25, 118], [3.0, 120]]),
        Snare: hits([[1.0, 118], [2.5, 116], [3.25, 114], [3.5, 118], [3.625, 122], [3.75, 127]]),
        Clap: hits([[1.0, 116], [3.5, 120], [3.75, 126]]),
        "Tom High": hits([[1.5, 96], [2.75, 108]]),
        "Tom Low": hits([[1.75, 104]]),
      },
    },
  },
  BALLAD: {
    bpm: 78,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 112], [2.25, 98], [2.5, 108]])
          : m === 3
            ? hits([[0.0, 112], [1.75, 100], [2.5, 108]])
            : hits([[0.0, 112], [2.5, 106]]),
      Snare: always(hits([[1.0, 112], [3.0, 116]])),
      Clap: (_b, m) => (m === 1 || m === 3 ? hits([[3.0, 106]]) : EMPTY),
      "Snap / Rim": always(hits([[1.0, 94], [3.0, 98]])),
      "Hat Closed": always(wave(EIGHTH_BEATS, [90, 68])),
      "Hat Open": (_b, m) => (m === 1 || m === 3 ? hits([[3.5, 94]]) : EMPTY),
      "Shaker / Tamb": half2(wave(ALL_16_BEATS, [84, 54, 72, 50])),
    },
    bar8: {
      cutOffset: 3.0,
      roles: {
        Snare: hits([[3.0, 114]]),
        "Tom High": hits([[3.25, 94], [3.5, 104]]),
        "Tom Low": hits([[3.75, 116]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 114], [2.0, 112]]),
        Snare: hits([[1.0, 114], [2.5, 116], [3.0, 122]]),
        "Tom High": hits([[2.25, 92], [2.75, 100], [3.25, 108]]),
        Clap: hits([[3.0, 116]]),
        Crash: hits([[3.0, 112]]),
        "Tom Low": hits([[3.5, 116], [3.75, 124]]),
      },
    },
  },
};
