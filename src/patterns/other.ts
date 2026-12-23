import type { DrumStyleDef } from "../types";
import {
  EIGHTH_BEATS,
  OFFBEAT_BEATS,
  WEAK_16_BEATS,
  always,
  half2,
  hits,
  n,
} from "./shared";

const VK = 118;
const VH = 104;
const VG = 44;

export const OTHER_PATTERNS: Record<string, DrumStyleDef> = {
  "2STEP": {
    bpm: 134,
    defaultSwing: "heavy",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) => n(m === 1 ? [0.0, 1.75, 2.5] : m === 3 ? [0.0, 1.75, 3.5] : [0.0, 2.5], VK),
      Snare: (_b, m) => n(m === 3 ? [1.0, 2.75] : [1.0, 3.0], VK),
      "Rim / Clap": (_b, m) => n(m === 1 ? [1.0, 3.0, 3.75] : [1.0, 3.0], VK),
      "Snare Ghost": (_b, m) =>
        n(m === 1 ? [0.75, 2.25, 3.75] : m === 3 ? [0.75, 2.25, 3.25] : [0.75, 1.75, 2.25, 3.75], VG),
      "Hat Closed": always(n([0.5, 0.75, 1.5, 1.75, 2.5, 2.75, 3.5, 3.75], VH)),
      "Hat Open": always(n([0.5, 2.5], VH)),
      Percussion: half2(n([0.5, 0.75, 2.5, 2.75], VH)),
    },
    bar8: {
      cutOffset: null,
      roles: { "Tom High": hits([[2.0, 94], [2.5, 102]]), "Tom Low": hits([[3.0, 114]]) },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 118], [1.75, 114], [2.5, 116], [3.5, 120]]),
        Snare: hits([[1.0, 118], [2.75, 122]]),
        "Rim / Clap": hits([[1.0, 118], [2.75, 122]]),
        "Snare Ghost": hits([[0.75, 44], [3.0, 52]]),
        "Tom High": hits([[1.5, 92], [2.0, 98]]),
        "Tom Main": hits([[2.25, 104], [3.25, 112]]),
        "Tom Low": hits([[3.75, 120]]),
        "Hat Closed": hits([[0.5, 96], [0.75, 86], [2.5, 100], [2.75, 90], [3.5, 106], [3.75, 96]]),
      },
    },
  },
  GARAGE: {
    bpm: 134,
    defaultSwing: "heavy",
    grid: "1/16",
    chokePriority: true,
    noSwingRoles: ["Hat Open"],
    groove: {
      Kick: (_b, m) =>
        n(m === 1 ? [0.0, 1.5, 2.75] : m === 3 ? [0.0, 0.75, 1.75, 3.5] : [0.0, 2.25], VK),
      Snare: (_b, m) => n(m === 3 ? [1.0, 2.5, 3.0] : [1.0, 3.0], VK),
      "Rim / Clap": (_b, m) => n(m === 3 ? [1.0, 2.5] : [1.0, 3.0], VK),
      "Snare Ghost": (_b, m) => n(m === 1 ? [0.75, 2.25] : m === 3 ? [2.25] : [1.75, 3.75], VG),
      "Hat Closed": always(n([0.0, 0.5, 1.5, 2.0, 2.5, 3.5], VH)),
      "Hat Open": always(n([0.75, 1.75, 2.75, 3.75], VH)),
      Percussion: half2(n([0.0, 1.5, 2.0, 3.5], VH)),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Snare: hits([[2.5, 116], [3.0, 122]]),
        "Rim / Clap": hits([[3.0, 118]]),
        Kick: hits([[2.75, 114], [3.5, 120]]),
        "Tom High": hits([[3.25, 106]]),
        "Hat Open": hits([[2.75, 102], [3.75, 110]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [2.0],
      roles: {
        Kick: hits([[0.0, 118], [2.25, 116], [3.25, 120]]),
        Snare: hits([[1.0, 118], [2.75, 120], [3.5, 126]]),
        "Rim / Clap": hits([[1.0, 116], [2.75, 118]]),
        "Snare Ghost": hits([[0.75, 46], [3.75, 56]]),
        "Tom High": hits([[2.5, 100]]),
        "Tom Main": hits([[3.0, 110]]),
        "Tom Low": hits([[3.25, 114]]),
        "Hat Open": hits([[2.75, 104], [3.75, 112]]),
      },
    },
  },
  "140": {
    bpm: 140,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(
          m === 0
            ? [0.0, 1.5, 2.75]
            : m === 1
              ? [0.0, 1.25, 3.5]
              : m === 2
                ? [0.0, 0.75, 1.5]
                : [0.0, 1.5, 2.75, 3.5],
          VK,
        ),
      Snare: (_b, m) => n(m === 3 ? [2.0, 3.75] : [2.0], VK),
      "Rim / Clap": always(n([2.0], VK)),
      "Snare Ghost": (_b, m) =>
        n(
          m === 0
            ? [0.75, 3.25, 3.75]
            : m === 1
              ? [1.75, 2.75, 3.25]
              : m === 2
                ? [2.75, 3.5]
                : [1.25, 2.5, 3.25],
          VG,
        ),
      "Hat Closed": always(n(EIGHTH_BEATS, VH)),
      "Hat Open": always(n([0.75, 1.75, 2.75, 3.25, 3.75], VH)),
      Percussion: half2(n([0.0, 2.0], VH)),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Kick: hits([[2.75, 116]]),
        "Tom High": hits([[3.0, 98]]),
        "Tom Low": hits([[3.25, 108], [3.5, 116]]),
        Snare: hits([[3.75, 124]]),
        "Hat Open": hits([[2.5, 92], [2.75, 98], [3.0, 104], [3.25, 110]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 120], [1.5, 116], [2.5, 118]]),
        Snare: hits([[2.0, 124], [3.25, 120], [3.5, 126]]),
        "Rim / Clap": hits([[2.0, 120], [3.5, 122]]),
        "Snare Ghost": hits([[0.75, 44], [1.25, 48], [2.25, 52]]),
        "Tom High": hits([[2.75, 102]]),
        "Tom Main": hits([[3.0, 110]]),
        "Tom Low": hits([[3.75, 122]]),
        "Hat Open": hits([[2.25, 94], [2.5, 98], [2.75, 102], [3.0, 106], [3.75, 114]]),
      },
    },
  },
  STOMPER: {
    bpm: 132,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(m === 1 ? [0.0, 1.5, 2.75] : m === 3 ? [0.0, 0.75, 2.0, 3.5] : [0.0, 0.75, 1.5, 2.5], VK),
      Snare: (_b, m) => n(m === 1 ? [1.0, 2.5] : m === 3 ? [1.0, 2.75] : [1.0, 3.0], VK),
      "Rim / Clap": (_b, m) => n(m === 1 ? [1.0, 2.5] : [1.0, 3.0], VK),
      "Snare Ghost": (_b, m) =>
        n(m === 1 ? [0.75, 1.75, 3.25] : m === 3 ? [1.5, 2.25, 3.25] : [2.25, 3.25, 3.75], VG),
      "Hat Closed": always(n([0.0, 0.75, 1.75, 2.0, 2.75, 3.75], VH)),
      "Hat Open": always(n(OFFBEAT_BEATS, VH)),
      Percussion: half2(n([0.0, 0.75, 1.5, 2.5], VH)),
    },
    bar8: {
      cutOffset: null,
      roles: { "Tom High": hits([[1.75, 94], [2.5, 104]]), "Tom Low": hits([[3.0, 116]]) },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[0.0, 118], [2.0, 116], [3.25, 120]]),
        Snare: hits([[1.0, 118], [3.0, 122]]),
        "Rim / Clap": hits([[1.0, 118], [3.0, 122]]),
        "Snare Ghost": hits([[0.75, 44], [1.75, 48], [2.5, 54]]),
        "Tom High": hits([[1.5, 94], [2.25, 102]]),
        "Tom Main": hits([[2.75, 108]]),
        "Tom Low": hits([[3.5, 120]]),
        Percussion: hits([[0.0, 100], [2.0, 106], [2.75, 110]]),
      },
    },
  },
  BREAKBEATS: {
    bpm: 132,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(m === 1 ? [0.0, 2.5, 3.5] : m === 3 ? [0.0, 1.5, 2.5, 3.25] : [0.0, 0.75, 2.5], VK),
      Snare: (_b, m) => n(m === 3 ? [1.0, 3.0, 3.5] : [1.0, 3.0], VK),
      "Rim / Clap": (_b, m) => n(m === 3 ? [1.0, 3.0, 3.5] : [1.0, 3.0], VK),
      "Snare Ghost": (_b, m) => n(m === 1 ? [1.75, 2.25, 3.25] : [1.75, 2.25, 3.75], VG),
      "Hat Closed": always(n(EIGHTH_BEATS, VH)),
      "Hat Open": always(n([0.5, 1.5, 2.5, 3.5, 3.75], VH)),
      Percussion: half2(n([0.0, 1.0, 2.0, 2.5, 3.0], VH)),
    },
    bar8: {
      cutOffset: 2.75,
      roles: {
        Kick: hits([[2.75, 114], [3.25, 118]]),
        Snare: hits([[3.0, 118], [3.5, 124]]),
        "Rim / Clap": hits([[3.0, 116]]),
        "Tom Low": hits([[3.75, 120]]),
        "Hat Open": hits([[3.0, 104], [3.5, 112]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 118], [1.5, 114], [2.25, 116], [3.0, 118]]),
        Snare: hits([[1.0, 118], [3.25, 120], [3.5, 126]]),
        "Rim / Clap": hits([[1.0, 118], [3.25, 120], [3.5, 126]]),
        "Snare Ghost": hits([[0.75, 44], [1.75, 48], [2.5, 52]]),
        "Tom High": hits([[2.0, 98]]),
        "Tom Main": hits([[2.75, 108]]),
        "Tom Low": hits([[3.75, 122]]),
        "Hat Closed": hits([[0.5, 96], [1.5, 100], [2.5, 104], [3.5, 110]]),
      },
    },
  },
  RAVEBREAK: {
    bpm: 138,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(m === 2 ? [0.0, 0.5, 1.75, 2.5] : m === 3 ? [0.0, 0.25, 1.5, 2.5] : [0.0, 0.5, 2.5, 2.75], VK),
      Snare: (_b, m) =>
        n(m === 1 ? [1.0, 3.5] : m === 3 ? [1.0, 2.0, 3.0, 3.5] : [1.0, 3.0], VK),
      "Rim / Clap": (_b, m) => n(m === 3 ? [1.0, 2.0, 3.0, 3.5] : [1.0, 3.0], VK),
      "Snare Ghost": (_b, m) =>
        n(
          m === 0
            ? [1.75, 2.25, 3.75]
            : m === 1
              ? [1.75, 2.25, 3.25]
              : m === 2
                ? [1.25, 2.25, 3.5, 3.75]
                : [0.75, 1.75, 2.75, 3.75],
          VG,
        ),
      "Hat Closed": always(n(WEAK_16_BEATS, VH)),
      "Hat Open": always(n(EIGHTH_BEATS, VH)),
      Percussion: half2(n(EIGHTH_BEATS, VH)),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Snare: hits([[2.5, 116], [3.25, 120], [3.5, 126]]),
        "Rim / Clap": hits([[2.5, 114], [3.5, 122]]),
        Kick: hits([[2.75, 114], [3.0, 118]]),
        "Tom Low": hits([[3.75, 120]]),
        Percussion: hits([[2.5, 106], [3.25, 110], [3.5, 114]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 120], [1.5, 116], [2.75, 118]]),
        Snare: hits([[1.0, 118], [1.75, 118], [2.5, 120], [3.0, 122], [3.5, 124], [3.75, 127]]),
        "Rim / Clap": hits([[1.0, 116], [2.5, 118], [3.5, 122], [3.75, 126]]),
        "Snare Ghost": hits([[0.75, 46], [1.25, 48]]),
        "Tom High": hits([[2.0, 100]]),
        "Tom Main": hits([[2.25, 108]]),
        "Tom Low": hits([[3.25, 118]]),
        Percussion: hits([[0.0, 102], [1.0, 106], [1.75, 108], [2.5, 112], [3.5, 116]]),
      },
    },
  },
  BROKEN: {
    bpm: 134,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(m === 1 ? [0.0, 0.75, 2.25, 3.5] : m === 3 ? [0.0, 0.75, 1.75, 3.25] : [0.0, 1.25, 2.5], VK),
      Snare: (_b, m) => n(m === 1 ? [1.5, 3.0] : m === 3 ? [1.0, 2.5] : [1.0, 2.75], VK),
      "Rim / Clap": (_b, m) => n(m === 1 ? [1.5, 3.0] : [1.0, 2.75], VK),
      "Snare Ghost": (_b, m) =>
        n(m === 1 ? [1.25, 2.75, 3.75] : m === 3 ? [1.25, 2.25, 3.75] : [0.5, 2.0, 3.5], VG),
      "Hat Closed": always(n([0.5, 1.5, 2.0, 3.0, 3.5], VH)),
      "Hat Open": always(n([0.75, 2.25, 3.75], VH)),
      Percussion: half2(n([0.0, 1.25, 2.5, 3.5], VH)),
    },
    bar8: {
      cutOffset: 2.75,
      roles: {
        "Tom High": hits([[2.75, 96], [3.25, 104]]),
        Kick: hits([[3.0, 116]]),
        "Tom Low": hits([[3.5, 118]]),
        "Hat Open": hits([[3.75, 106]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [2.25, 3.75],
      roles: {
        Kick: hits([[0.0, 118], [1.5, 114], [2.75, 118]]),
        Snare: hits([[1.0, 118], [2.0, 120], [3.25, 124]]),
        "Rim / Clap": hits([[1.0, 116], [3.25, 120]]),
        "Snare Ghost": hits([[1.25, 46], [2.5, 52]]),
        "Tom High": hits([[1.75, 98]]),
        "Tom Main": hits([[3.0, 110]]),
        "Tom Low": hits([[3.5, 120]]),
        Percussion: hits([[0.0, 102], [2.0, 108], [3.25, 114]]),
      },
    },
  },
  GLITCHY: {
    bpm: 136,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(
          m === 0
            ? [0.0, 0.25, 2.25]
            : m === 1
              ? [0.0, 1.5, 3.25]
              : m === 2
                ? [0.0, 0.75, 1.75]
                : [0.0, 0.25, 2.0, 3.75],
          VK,
        ),
      Snare: (_b, m) => n(m === 1 ? [1.0, 2.5, 2.75] : m === 3 ? [1.0, 1.25, 3.0] : [1.0, 3.0], VK),
      "Rim / Clap": always(n([1.0, 3.0], VK)),
      "Snare Ghost": (_b, m) =>
        n(
          m === 0
            ? [1.75, 3.5, 3.75]
            : m === 1
              ? [0.5, 2.0]
              : m === 2
                ? [1.5, 2.5, 3.5]
                : [2.5, 3.25],
          VG,
        ),
      "Hat Closed": always(n([0.0, 0.25, 0.5, 1.5, 2.0, 2.25, 3.5], VH)),
      "Hat Open": always(n([0.25, 1.75, 2.25, 3.25, 3.75], VH)),
      Percussion: half2(n([0.0, 0.25, 2.0, 2.25, 3.5], VH)),
    },
    bar8: {
      cutOffset: 2.25,
      roles: {
        "Tom High": hits([[2.5, 98]]),
        Kick: hits([[2.75, 116]]),
        Snare: hits([[3.0, 118], [3.25, 124]]),
        "Tom Low": hits([[3.5, 116]]),
        "Hat Open": hits([[2.5, 96], [3.0, 104], [3.25, 112]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [2.75],
      roles: {
        Kick: hits([[0.0, 120], [1.75, 116], [3.5, 122]]),
        Snare: hits([[1.0, 118], [2.0, 116], [2.25, 122], [3.25, 126]]),
        "Rim / Clap": hits([[1.0, 116], [2.0, 114], [3.25, 122]]),
        "Snare Ghost": hits([[0.75, 46], [1.5, 50]]),
        "Tom High": hits([[2.5, 100]]),
        "Tom Main": hits([[3.0, 110]]),
        "Tom Low": hits([[3.75, 120]]),
        "Hat Open": hits([[1.75, 100], [2.0, 104], [2.25, 108], [3.25, 114]]),
      },
    },
  },
  ELECTRO: {
    bpm: 130,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(
          m === 1
            ? [0.0, 1.5, 2.5, 3.5]
            : m === 3
              ? [0.0, 0.75, 1.5, 2.75, 3.5]
              : [0.0, 1.5, 2.75],
          VK,
        ),
      Snare: (_b, m) => n(m === 3 ? [1.0, 3.0, 3.75] : [1.0, 3.0], VK),
      "Rim / Clap": (_b, m) => n(m === 3 ? [1.0, 3.0, 3.75] : [1.0, 3.0], VK),
      "Snare Ghost": (_b, m) =>
        n(m === 1 ? [1.75, 2.25, 3.25] : m === 3 ? [1.75, 2.25] : [0.75, 2.25, 3.75], VG),
      "Hat Closed": always(n([0.0, 0.25, 0.5, 0.75, 1.0, 1.5, 2.0, 2.25, 2.5, 2.75, 3.0, 3.5], VH)),
      "Hat Open": (_b, m) => n(m === 1 || m === 3 ? [0.5, 2.5, 3.5] : [0.5, 2.5], VH),
      Percussion: half2(n([0.0, 0.75, 1.5, 2.5, 3.25], VH)),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Kick: hits([[2.5, 116], [3.25, 118]]),
        Snare: hits([[3.0, 118], [3.5, 124]]),
        "Rim / Clap": hits([[3.0, 116]]),
        "Tom High": hits([[2.75, 100]]),
        "Tom Low": hits([[3.75, 118]]),
        "Hat Open": hits([[2.5, 102], [3.5, 112]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 118], [1.5, 116], [2.75, 118]]),
        Snare: hits([[1.0, 118], [3.0, 120], [3.5, 126]]),
        "Rim / Clap": hits([[1.0, 116], [3.0, 118], [3.75, 122]]),
        "Snare Ghost": hits([[0.75, 46], [2.25, 50]]),
        "Tom High": hits([[1.75, 96], [2.5, 104]]),
        "Tom Main": hits([[2.0, 102]]),
        "Tom Low": hits([[3.25, 116]]),
        Percussion: hits([[0.0, 102], [0.75, 98], [1.5, 104], [2.5, 108], [3.25, 114]]),
      },
    },
  },
  JERSEY: {
    bpm: 140,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(m === 3 ? [0.0, 1.0, 2.0, 2.5, 2.75, 3.25, 3.5] : [0.0, 1.0, 2.0, 2.75, 3.5], VK),
      Snare: (_b, m) => n(m === 3 ? [1.0, 2.75, 3.5] : [1.0, 3.0], VK),
      "Rim / Clap": (_b, m) =>
        n(m === 1 ? [1.0, 3.0, 3.75] : m === 3 ? [1.0, 2.75, 3.0, 3.5] : [1.0, 3.0], VK),
      "Snare Ghost": (_b, m) =>
        n(m === 1 ? [0.75, 1.75, 2.25] : m === 3 ? [0.75, 1.75, 3.25] : [0.75, 2.25, 3.75], VG),
      "Hat Closed": always(n(EIGHTH_BEATS, VH)),
      "Hat Open": always(n([0.5, 2.5], VH)),
      Percussion: half2(n([0.0, 1.0, 2.0, 2.75, 3.5], VH)),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.0, 118], [2.5, 116], [2.75, 120], [3.25, 118]]),
        Snare: hits([[3.0, 122], [3.5, 126]]),
        "Rim / Clap": hits([[3.0, 122], [3.5, 126]]),
        "Tom High": hits([[2.25, 98]]),
        "Tom Low": hits([[3.75, 120]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 120], [1.0, 118], [2.0, 118], [2.75, 122], [3.5, 124]]),
        Snare: hits([[1.0, 118], [2.75, 122], [3.5, 126]]),
        "Rim / Clap": hits([[1.0, 118], [2.75, 122], [3.5, 126]]),
        "Snare Ghost": hits([[0.75, 46], [1.75, 50]]),
        "Tom High": hits([[1.5, 96], [2.25, 104]]),
        "Tom Main": hits([[2.5, 108]]),
        "Tom Low": hits([[3.25, 116], [3.75, 122]]),
        Percussion: hits([[0.0, 104], [1.0, 104], [2.0, 108], [2.75, 112], [3.5, 116]]),
      },
    },
  },
};
