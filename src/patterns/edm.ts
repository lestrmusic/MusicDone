import type { DrumStyleDef } from "../types";
import {
  ALL_16_BEATS,
  EIGHTH_BEATS,
  EMPTY,
  OFFBEAT_BEATS,
  QUARTER_BEATS,
  WEAK_16_BEATS,
  always,
  half2,
  hits,
  merge,
  n,
} from "./shared";

const VK = 120;
const VH = 106;
const VR = 110;

export const EDM_PATTERNS: Record<string, DrumStyleDef> = {
  MAINSTAGE: {
    bpm: 128,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) => n(m === 3 ? [0.0, 1.0, 2.0, 3.0, 3.5] : QUARTER_BEATS, VK),
      Snare: (_b, m) => (m === 1 || m === 3 ? n([1.0, 3.0], VK) : EMPTY),
      Clap: always(n([1.0, 3.0], VK)),
      "Hat Closed": always(n(ALL_16_BEATS, VH)),
      "Hat Open": always(n(OFFBEAT_BEATS, VH)),
      Ride: half2(n(OFFBEAT_BEATS, VR)),
      "Perc / Rim": (_b, m) => (m === 0 || m === 2 ? n([0.75, 2.75], VH) : EMPTY),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.0, 116], [3.0, 120]]),
        Snare: hits([[2.0, 88], [2.5, 96], [3.0, 106], [3.25, 114], [3.5, 126]]),
        Clap: hits([[3.0, 112], [3.5, 124]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [3.75],
      roles: {
        Snare: hits([
          [0.0, 74], [0.5, 80], [1.0, 86], [1.5, 92], [2.0, 96],
          [2.25, 100], [2.5, 104], [2.75, 108], [3.0, 112],
          [3.125, 114], [3.25, 118], [3.375, 122], [3.5, 127],
        ]),
        Tom: hits([[0.75, 96], [1.75, 106]]),
        Clap: hits([[1.0, 94], [2.0, 106], [3.0, 118], [3.5, 126]]),
      },
    },
  },
  MELODIC: {
    bpm: 123,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: always(n(QUARTER_BEATS, VK)),
      Snare: (_b, m) => (m === 3 ? n([3.0], VK) : EMPTY),
      Clap: always(n([1.0, 3.0], VK)),
      "Hat Closed": always(n([0.25, 0.5, 0.75, 1.25, 1.5, 1.75, 2.25, 2.5, 2.75, 3.25, 3.5, 3.75], VH)),
      "Hat Open": always(n([0.5, 2.5], VH)),
      Ride: half2(n(OFFBEAT_BEATS, VR)),
      "Perc / Rim": (_b, m) => n(m === 1 || m === 3 ? [0.75, 1.75, 3.25] : [0.75, 2.25], VH),
    },
    bar8: {
      cutOffset: 3.0,
      roles: {
        "Perc / Rim": hits([[3.0, 96], [3.25, 104]]),
        Tom: hits([[3.5, 114]]),
        "Hat Open": hits([[3.5, 104]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      vacuumCuts: [3.5, 3.75],
      roles: {
        Kick: hits([[2.0, 116]]),
        "Perc / Rim": hits([[2.25, 94], [2.75, 104]]),
        Tom: hits([[2.5, 106], [3.25, 116]]),
        Snare: hits([[3.0, 122]]),
        Clap: hits([[3.0, 122]]),
        Crash: hits([[3.0, 112]]),
      },
    },
  },
  HARDTECH: {
    bpm: 150,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) => n(m === 3 ? [0.0, 1.0, 2.0, 2.75, 3.0, 3.5] : QUARTER_BEATS, VK),
      Snare: always(n([1.0, 3.0], VK)),
      Clap: always(n([1.0, 3.0], VK)),
      "Hat Closed": always(n(WEAK_16_BEATS, VH)),
      "Hat Open": always(n(OFFBEAT_BEATS, VH)),
      Ride: half2(n(EIGHTH_BEATS, VR)),
      "Perc / Rim": always(n([0.75, 1.75, 2.75, 3.75], VH)),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.0, 118], [2.5, 118], [3.0, 120], [3.25, 120], [3.5, 124], [3.75, 126]]),
        Clap: hits([[2.0, 118], [3.0, 122]]),
        Ride: hits([[2.5, 108], [3.5, 114]]),
        Snare: hits([[3.5, 122], [3.75, 127]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([
          [0.0, 120], [0.5, 116], [1.0, 120], [1.5, 116], [2.0, 120], [2.25, 118],
          [2.5, 120], [2.75, 122], [3.0, 122], [3.25, 124], [3.5, 124], [3.625, 120], [3.75, 127],
        ]),
        Ride: hits([[0.5, 108], [1.5, 110], [2.5, 112], [3.5, 118]]),
        Snare: hits([[1.0, 118], [2.0, 120], [3.0, 122], [3.5, 124], [3.75, 127]]),
        Clap: hits([[1.0, 118], [3.0, 122]]),
        Tom: hits([[1.75, 108], [2.75, 114]]),
      },
    },
  },
  DUBSTEP: {
    bpm: 145,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(m === 1 ? [0.0, 0.75, 1.75, 3.5] : m === 3 ? [0.0, 1.5, 2.75, 3.25] : [0.0, 1.5], VK),
      Snare: (_b, m) => n(m === 3 ? [2.0, 3.5] : [2.0], VK),
      Clap: (_b, m) => n(m === 3 ? [2.0, 3.5] : [2.0], VK),
      "Hat Closed": always(n(EIGHTH_BEATS, VH)),
      "Hat Open": always(n([0.5, 2.5, 3.5], VH)),
      Ride: half2(n(QUARTER_BEATS, VR)),
      "Perc / Rim": (_b, m) => n(m === 1 || m === 3 ? [0.5, 2.5] : [1.25, 3.25], VH),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Snare: hits([[2.5, 104], [3.0, 110], [3.25, 116], [3.5, 122], [3.75, 127]]),
        Kick: hits([[2.75, 120]]),
        Clap: hits([[3.5, 120], [3.75, 126]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [1.5, 1.75],
      roles: {
        Kick: hits([[0.0, 124], [2.75, 122]]),
        Crash: hits([[0.0, 116], [2.0, 118]]),
        Snare: hits([[1.0, 118], [2.0, 124], [2.5, 106], [3.0, 112], [3.25, 118], [3.5, 122], [3.625, 124], [3.75, 127]]),
        Clap: hits([[2.0, 122], [3.5, 122], [3.75, 126]]),
        Tom: hits([[2.25, 112]]),
      },
    },
  },
  RIDDIM: {
    bpm: 145,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) => n(m === 1 ? [0.0, 3.5] : m === 3 ? [0.0, 1.5] : [0.0], VK),
      Snare: always(n([2.0], VK)),
      Clap: always(n([2.0], VK)),
      "Hat Closed": always(n(EIGHTH_BEATS, VH)),
      "Hat Open": always(n(OFFBEAT_BEATS, VH)),
      Ride: half2(n(EIGHTH_BEATS, VR)),
      "Perc / Rim": always(n(OFFBEAT_BEATS, VH)),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        "Perc / Rim": hits([[2.5, 106], [3.0, 114]]),
        Snare: hits([[3.5, 124]]),
        Clap: hits([[3.5, 124]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      vacuumCuts: [2.5, 2.75, 3.75],
      roles: {
        Snare: hits([[2.0, 124], [3.0, 122], [3.5, 126]]),
        Clap: hits([[2.0, 124], [3.0, 122], [3.5, 126]]),
        Ride: hits([[2.0, 114], [3.0, 114]]),
        Tom: hits([[3.25, 118]]),
      },
    },
  },
  FUTUREBASS: {
    bpm: 150,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(m === 1 ? [0.0, 1.5, 2.75] : m === 3 ? [0.0, 0.75, 1.5, 3.5] : [0.0, 0.75, 1.5, 3.25], VK),
      Snare: always(n([2.0], VK)),
      Clap: (_b, m) => n(m === 1 || m === 3 ? [2.0, 3.75] : [2.0], VK),
      "Perc / Rim": always(n([1.25, 2.75, 3.5], VH)),
      "Hat Closed": (_b, m) => {
        const base = n(EIGHTH_BEATS, VH);
        return m === 1 || m === 3
          ? merge(base, hits([[1.25, 86], [1.375, 98], [3.25, 90], [3.375, 104]]))
          : base;
      },
      "Hat Open": always(n([0.5, 2.5], VH)),
      Ride: half2(n([0.0, 2.0], VR)),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Kick: hits([[2.5, 118]]),
        "Perc / Rim": hits([[2.75, 102]]),
        Tom: hits([[3.0, 108], [3.25, 116]]),
        Snare: hits([[3.5, 120], [3.75, 126]]),
        Clap: hits([[3.5, 120], [3.75, 126]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 120], [1.5, 116], [2.75, 118]]),
        "Perc / Rim": hits([[0.75, 98], [1.25, 102]]),
        Snare: hits([[2.0, 122], [3.0, 108], [3.25, 114], [3.5, 120], [3.625, 124], [3.75, 127]]),
        Clap: hits([[2.0, 120], [3.5, 122]]),
        Crash: hits([[2.0, 116]]),
        Tom: hits([[2.25, 102], [2.5, 110]]),
      },
    },
  },
  HARDSTYLE: {
    bpm: 155,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) => n(m === 3 ? [0.0, 1.0, 2.0, 2.5, 3.0, 3.5] : QUARTER_BEATS, VK),
      Snare: (_b, m) => (m === 3 ? n([3.0, 3.5], VK) : EMPTY),
      Clap: always(n([1.0, 3.0], VK)),
      "Hat Closed": always(n([0.0, 0.75, 1.0, 1.75, 2.0, 2.75, 3.0, 3.75], VH)),
      "Hat Open": always(n(OFFBEAT_BEATS, VH)),
      Ride: half2(n(OFFBEAT_BEATS, VR)),
      "Perc / Rim": always(n([0.5, 2.5], VH)),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.0, 118], [2.5, 120], [3.0, 122], [3.25, 122], [3.5, 124], [3.75, 127]]),
        Clap: hits([[2.0, 118], [3.0, 122]]),
        Snare: hits([[3.5, 122], [3.75, 127]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [2.5, 2.75],
      roles: {
        Kick: hits([[0.0, 122], [1.0, 122], [1.5, 120], [2.0, 124], [3.0, 116], [3.25, 120], [3.5, 124], [3.625, 124], [3.75, 127]]),
        Crash: hits([[0.0, 116], [3.0, 118]]),
        Clap: hits([[1.0, 118], [2.0, 122], [3.0, 122]]),
        Snare: hits([[3.0, 116], [3.25, 120], [3.5, 124], [3.75, 127]]),
      },
    },
  },
  PSYTRANCE: {
    bpm: 142,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: always(n(QUARTER_BEATS, VK)),
      Snare: (_b, m) => (m === 1 || m === 3 ? n([1.0, 3.0], VK) : EMPTY),
      Clap: always(n([1.0, 3.0], VK)),
      "Hat Closed": always(n(WEAK_16_BEATS, VH)),
      "Hat Open": always(n(OFFBEAT_BEATS, VH)),
      Ride: half2(n(EIGHTH_BEATS, VR)),
      "Perc / Rim": (_b, m) => n(m === 1 || m === 3 ? [0.75, 2.25, 3.5] : [0.25, 1.5, 2.75], VH),
    },
    bar8: {
      cutOffset: 2.75,
      roles: {
        "Perc / Rim": hits([[2.75, 104]]),
        Tom: hits([[3.0, 106], [3.25, 112], [3.75, 122]]),
        Snare: hits([[3.5, 120]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 120], [1.0, 120], [2.0, 120]]),
        "Perc / Rim": hits([[0.25, 98], [0.75, 102], [1.5, 106], [2.25, 108]]),
        "Hat Open": hits([[0.5, 104], [1.5, 106], [2.5, 110]]),
        Snare: hits([[1.0, 116], [2.0, 114], [2.5, 118], [3.25, 122], [3.75, 127]]),
        Tom: hits([[1.75, 102], [2.75, 110], [3.0, 116], [3.5, 122]]),
      },
    },
  },
  MIDTEMPO: {
    bpm: 104,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(
          m === 1
            ? [0.0, 1.0, 2.0, 2.75, 3.0]
            : m === 3
              ? [0.0, 0.75, 1.0, 2.0, 3.5]
              : QUARTER_BEATS,
          VK,
        ),
      Snare: always(n([1.0, 3.0], VK)),
      Clap: always(n([1.0, 3.0], VK)),
      "Hat Closed": always(n(EIGHTH_BEATS, VH)),
      "Hat Open": always(n([0.5, 2.5], VH)),
      Ride: half2(n(QUARTER_BEATS, VR)),
      "Perc / Rim": always(n([0.75, 2.25, 3.75], VH)),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Kick: hits([[2.5, 118], [3.0, 120]]),
        Tom: hits([[2.75, 108], [3.25, 116]]),
        Snare: hits([[3.5, 126]]),
        Clap: hits([[3.5, 126]]),
      },
    },
    bar16: {
      cutOffset: 1.75,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[2.0, 120], [2.75, 118]]),
        Crash: hits([[2.0, 116]]),
        Tom: hits([[2.25, 108], [3.25, 118]]),
        Snare: hits([[2.5, 118], [3.0, 122], [3.5, 127]]),
        Clap: hits([[2.5, 118], [3.0, 122], [3.5, 127]]),
      },
    },
  },
  FESTTRAP: {
    bpm: 148,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(
          m === 1
            ? [0.0, 1.5, 3.25]
            : m === 3
              ? [0.0, 0.75, 1.5, 2.5, 3.5]
              : [0.0, 0.75, 1.5, 2.75],
          VK,
        ),
      Snare: (_b, m) => n(m === 3 ? [2.0, 3.5] : [2.0], VK),
      Clap: (_b, m) => n(m === 3 ? [2.0, 3.5] : [2.0], VK),
      "Perc / Rim": always(n([0.75, 1.25, 3.25], VH)),
      "Hat Closed": (_b, m) => {
        const base = n(EIGHTH_BEATS, VH);
        return m === 1 || m === 3
          ? merge(base, hits([[3.25, 90], [3.375, 98], [3.625, 104], [3.75, 112], [3.875, 118]]))
          : merge(base, hits([[1.625, 88], [1.75, 98], [1.875, 108]]));
      },
      "Hat Open": always(n([0.5, 2.5], VH)),
      Ride: half2(n([0.0, 2.0], VR)),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Snare: hits([[2.0, 116], [2.5, 112], [3.0, 116], [3.25, 120], [3.5, 124], [3.75, 127]]),
        Clap: hits([[2.0, 116], [3.5, 124]]),
        Tom: hits([[2.25, 108]]),
        Kick: hits([[2.75, 120]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[0.0, 122], [0.75, 118], [1.5, 120]]),
        Crash: hits([[0.0, 116]]),
        Tom: hits([[1.75, 112]]),
        Snare: hits([[2.0, 94], [2.25, 98], [2.5, 102], [2.75, 106], [3.0, 112], [3.125, 116], [3.25, 120], [3.375, 124], [3.5, 127]]),
        Clap: hits([[2.0, 114], [3.0, 120], [3.5, 126]]),
      },
    },
  },
};
