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
  n,
} from "./shared";

const VK = 118;
const VH = 104;
const VS = 44;

export const HOUSE_PATTERNS: Record<string, DrumStyleDef> = {
  DEEP: {
    bpm: 128,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) => n(m === 1 ? [0.0, 1.0, 2.0, 3.0, 3.75] : QUARTER_BEATS, VK),
      Clap: always(n([1.0, 3.0], VK)),
      Snare: (_b, m) => n(m === 3 ? [1.0, 3.0, 3.5] : [1.0, 3.0], VK),
      "Snare Shuffle": (_b, m) => n(m === 1 ? [0.75, 2.25] : [0.75, 2.25, 3.75], VS),
      "Hat Closed": always(n([0.25, 0.75, 1.75, 2.25, 2.75, 3.75], VH)),
      "Hat Open": always(n(OFFBEAT_BEATS, VH)),
      Percussion: half2(n([0.5, 2.5], VH)),
    },
    bar8: {
      cutOffset: 2.75,
      roles: {
        "Snare Shuffle": hits([[2.75, 44], [3.25, 50]]),
        "Tom High": hits([[3.0, 96]]),
        "Tom Low": hits([[3.5, 112]]),
        "Hat Open": hits([[3.5, 104]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[2.0, 114], [3.25, 118]]),
        "Tom High": hits([[2.25, 94]]),
        "Tom Main": hits([[2.75, 104]]),
        Clap: hits([[3.0, 118]]),
        "Tom Low": hits([[3.5, 116]]),
        "Hat Open": hits([[2.5, 104]]),
      },
    },
  },
  TECH: {
    bpm: 128,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) => n(m === 3 ? [0.0, 1.0, 2.0, 3.5] : QUARTER_BEATS, VK),
      Clap: always(n([1.0, 3.0], VK)),
      Snare: (_b, m) => (m === 1 || m === 3 ? n([1.0, 3.0], VK) : EMPTY),
      "Snare Shuffle": (_b, m) =>
        n(m === 1 ? [0.75, 1.75, 3.5] : m === 3 ? [0.75, 1.75, 3.25] : [1.75, 3.75], VS),
      "Hat Closed": always(n(WEAK_16_BEATS, VH)),
      "Hat Open": always(n(OFFBEAT_BEATS, VH)),
      Percussion: half2(n(EIGHTH_BEATS, VH)),
    },
    bar8: {
      cutOffset: 2.75,
      roles: {
        Clap: hits([[3.0, 118]]),
        Snare: hits([[3.0, 116], [3.5, 122]]),
        Kick: hits([[3.25, 114]]),
        "Tom Low": hits([[3.75, 118]]),
        "Hat Open": hits([[3.5, 108]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[0.0, 118], [1.0, 118], [1.5, 114], [2.5, 118]]),
        Clap: hits([[1.0, 118], [3.0, 120], [3.5, 126]]),
        Snare: hits([[3.0, 118], [3.5, 124]]),
        "Snare Shuffle": hits([[0.75, 44], [1.25, 48], [2.75, 54]]),
        "Tom High": hits([[1.75, 94], [2.25, 100]]),
        "Tom Main": hits([[2.0, 106]]),
        "Tom Low": hits([[3.25, 116]]),
        "Hat Open": hits([[0.5, 102], [2.5, 108], [3.5, 114]]),
      },
    },
  },
  UK: {
    bpm: 132,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(m === 1 ? [0.0, 1.0, 2.0, 2.75, 3.0] : m === 3 ? [0.0, 1.0, 2.0, 3.5] : QUARTER_BEATS, VK),
      Clap: always(n([1.0, 3.0], VK)),
      Snare: always(n([1.0, 3.0], VK)),
      "Snare Shuffle": (_b, m) => n(m === 1 ? [1.75, 2.25, 3.75] : [1.75, 2.25, 3.25], VS),
      "Hat Closed": always(n([0.0, 0.5, 0.75, 1.0, 1.5, 1.75, 2.0, 2.5, 2.75, 3.0, 3.5, 3.75], VH)),
      "Hat Open": always(n(OFFBEAT_BEATS, VH)),
      Percussion: always(n(OFFBEAT_BEATS, VH)),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Kick: hits([[2.5, 114], [3.25, 116]]),
        "Snare Shuffle": hits([[2.75, 48]]),
        Clap: hits([[3.0, 118]]),
        Snare: hits([[3.0, 116], [3.5, 122]]),
        "Tom Low": hits([[3.75, 120]]),
        "Hat Open": hits([[2.5, 102], [3.5, 110]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 118], [1.5, 114], [2.25, 116]]),
        Clap: hits([[1.0, 118], [3.0, 120], [3.75, 126]]),
        Snare: hits([[1.0, 118], [2.0, 114], [3.0, 120], [3.5, 122], [3.75, 127]]),
        "Snare Shuffle": hits([[0.75, 44], [1.25, 48], [1.75, 50]]),
        "Tom High": hits([[2.5, 102]]),
        "Tom Main": hits([[2.75, 108]]),
        "Tom Low": hits([[3.25, 116]]),
        Percussion: hits([[1.0, 102], [2.0, 106], [3.0, 110], [3.5, 114]]),
      },
    },
  },
  UKG: {
    bpm: 133,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(m === 0 || m === 2 ? [0.0, 1.0, 2.5, 3.0] : m === 1 ? QUARTER_BEATS : [0.0, 1.0, 2.5], VK),
      Clap: (_b, m) => n(m === 3 ? [1.0, 2.75] : [1.0, 3.0], VK),
      Snare: (_b, m) => n(m === 3 ? [1.0, 2.75] : [1.0, 3.0], VK),
      "Snare Shuffle": (_b, m) => n(m === 3 ? [0.75, 2.25, 3.5] : [0.75, 2.25, 3.75], VS),
      "Hat Closed": always(n([0.5, 0.75, 1.5, 1.75, 2.5, 2.75, 3.5, 3.75], VH)),
      "Hat Open": always(n([0.5, 2.5], VH)),
      Percussion: half2(n([0.5, 0.75, 2.5, 2.75], VH)),
    },
    bar8: {
      cutOffset: null,
      roles: {
        "Tom High": hits([[1.75, 94], [3.0, 104]]),
        "Tom Low": hits([[3.25, 114]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 118], [1.0, 116], [2.5, 116], [3.5, 120]]),
        Clap: hits([[1.0, 118], [2.75, 122]]),
        Snare: hits([[1.0, 118], [2.75, 122]]),
        "Snare Shuffle": hits([[0.75, 44], [1.75, 48], [3.0, 54]]),
        "Tom High": hits([[1.5, 94], [2.0, 100]]),
        "Tom Main": hits([[2.25, 106], [3.25, 114]]),
        "Tom Low": hits([[3.75, 120]]),
        "Hat Closed": hits([[0.5, 96], [0.75, 84], [2.5, 100], [2.75, 90], [3.5, 104], [3.75, 96]]),
      },
    },
  },
  AFRO: {
    bpm: 122,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) => n(m === 3 ? [0.0, 1.0, 2.0, 3.5] : QUARTER_BEATS, VK),
      Clap: (_b, m) => n(m === 0 || m === 2 ? [3.0] : [1.0, 3.0], VK),
      Snare: (_b, m) => (m === 1 || m === 3 ? n([1.0, 3.0], VK) : EMPTY),
      "Snare Shuffle": always(n([0.75, 1.5, 2.25, 2.75, 3.75], VS)),
      "Hat Closed": always(n([0.0, 0.5, 0.75, 1.0, 1.5, 1.75, 2.0, 2.5, 2.75, 3.0, 3.5, 3.75], VH)),
      "Hat Open": always(n([0.75, 1.5, 2.75, 3.5], VH)),
      Percussion: half2(n([0.0, 0.75, 1.5, 2.0, 2.75, 3.5], VH)),
    },
    bar8: {
      cutOffset: null,
      roles: {
        "Tom High": hits([[1.75, 94], [2.5, 102]]),
        "Tom Low": hits([[3.25, 114]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 116], [1.0, 116], [2.0, 116]]),
        Clap: hits([[1.0, 116], [3.0, 118], [3.75, 124]]),
        Snare: hits([[3.75, 122]]),
        "Snare Shuffle": hits([[0.75, 44], [1.75, 48], [2.5, 52]]),
        "Tom High": hits([[1.5, 92], [2.25, 98]]),
        "Tom Main": hits([[2.0, 104], [3.25, 112]]),
        "Tom Low": hits([[2.75, 110], [3.5, 118]]),
        Percussion: hits([[0.0, 100], [0.75, 96], [2.0, 104], [2.75, 108], [3.5, 114]]),
      },
    },
  },
  WONKY: {
    bpm: 126,
    defaultSwing: "heavy",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(m === 1 ? [0.0, 1.0, 2.25, 3.0] : m === 3 ? [0.0, 0.75, 2.0, 2.75] : QUARTER_BEATS, VK),
      Clap: (_b, m) => n(m === 1 ? [1.0, 3.25] : m === 3 ? [1.0, 2.5, 3.5] : [1.0, 3.0], VK),
      Snare: (_b, m) => n(m === 3 ? [1.0, 2.5, 3.5] : [1.0, 3.0], VK),
      "Snare Shuffle": (_b, m) =>
        n(m === 1 ? [0.5, 1.75] : m === 3 ? [1.5, 3.25] : [1.25, 2.75], VS),
      "Hat Closed": always(n([0.5, 1.25, 1.5, 2.5, 3.25, 3.5], VH)),
      "Hat Open": always(n([0.25, 2.25, 3.75], VH)),
      Percussion: half2(n([0.5, 1.75, 2.5, 3.75], VH)),
    },
    bar8: {
      cutOffset: 2.75,
      roles: {
        Kick: hits([[2.75, 116]]),
        "Tom High": hits([[3.0, 98]]),
        Clap: hits([[3.25, 122]]),
        Snare: hits([[3.25, 122]]),
        "Tom Low": hits([[3.75, 116]]),
        "Hat Open": hits([[3.25, 108]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [2.5, 3.75],
      roles: {
        Kick: hits([[0.0, 118], [1.0, 118], [2.0, 116], [3.5, 122]]),
        Clap: hits([[1.0, 118], [3.0, 122]]),
        Snare: hits([[1.0, 118], [3.0, 122]]),
        "Snare Shuffle": hits([[0.75, 46], [1.5, 48], [2.75, 56]]),
        "Tom High": hits([[1.75, 96]]),
        "Tom Main": hits([[2.25, 104]]),
        "Tom Low": hits([[3.25, 116]]),
        "Hat Closed": hits([[0.5, 96], [1.25, 92], [2.25, 102], [3.5, 110]]),
      },
    },
  },
  BASS: {
    bpm: 128,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(m === 1 ? [0.0, 1.0, 2.0, 3.0, 3.5] : m === 3 ? [0.0, 0.5, 1.0, 2.0, 3.0] : QUARTER_BEATS, VK),
      Clap: (_b, m) => n(m === 3 ? [1.0, 3.0, 3.75] : [1.0, 3.0], VK),
      Snare: (_b, m) => n(m === 3 ? [1.0, 3.0, 3.75] : [1.0, 3.0], VK),
      "Snare Shuffle": (_b, m) =>
        m === 1 ? n([2.75], VS) : m === 3 ? n([2.25, 3.25], VS) : EMPTY,
      "Hat Closed": (_b, m) =>
        n(
          m === 1 || m === 3
            ? [0.0, 0.5, 1.5, 1.75, 2.0, 2.5, 3.5]
            : [0.0, 0.5, 1.5, 2.0, 2.5, 3.5],
          VH,
        ),
      "Hat Open": always(n(OFFBEAT_BEATS, VH)),
      Percussion: half2(n([0.0, 0.5, 2.0, 2.5], VH)),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Kick: hits([[2.5, 116], [2.75, 120]]),
        Clap: hits([[3.0, 120], [3.75, 126]]),
        Snare: hits([[3.0, 120], [3.75, 126]]),
        "Tom Low": hits([[3.25, 110], [3.5, 118]]),
        "Hat Open": hits([[2.5, 104], [3.5, 110]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 120], [1.0, 118], [2.25, 116], [3.0, 120]]),
        Clap: hits([[1.0, 118], [2.5, 118], [3.5, 122], [3.75, 127]]),
        Snare: hits([[1.0, 118], [2.5, 118], [3.5, 122], [3.75, 127]]),
        "Snare Shuffle": hits([[0.75, 44], [1.75, 50]]),
        "Tom High": hits([[1.5, 96], [2.0, 102]]),
        "Tom Main": hits([[2.75, 108]]),
        "Tom Low": hits([[3.25, 118]]),
        "Hat Open": hits([[0.5, 104], [2.5, 108], [3.5, 114]]),
      },
    },
  },
  TRANCY: {
    bpm: 130,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: always(n(QUARTER_BEATS, VK)),
      Clap: always(n([1.0, 3.0], VK)),
      Snare: always(n([1.0, 3.0], VK)),
      "Snare Shuffle": (_b, m) =>
        m === 1 ? n([3.75], VS) : m === 3 ? n([3.25, 3.5, 3.75], VS) : EMPTY,
      "Hat Closed": always(n(ALL_16_BEATS, VH)),
      "Hat Open": always(n(OFFBEAT_BEATS, VH)),
      Percussion: half2(n(EIGHTH_BEATS, VH)),
    },
    bar8: {
      cutOffset: 3.0,
      roles: {
        Kick: hits([[3.0, 118]]),
        Clap: hits([[3.5, 126]]),
        Snare: hits([[3.5, 126]]),
        "Hat Open": hits([[3.5, 110]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[0.0, 118], [1.0, 118], [2.0, 118], [3.0, 120]]),
        Clap: hits([[1.0, 118], [3.5, 127]]),
        Snare: hits([[1.0, 118], [3.5, 127]]),
        "Snare Shuffle": hits([[0.75, 42], [1.5, 48], [2.25, 56], [2.75, 64]]),
        "Tom High": hits([[1.75, 92], [2.5, 100]]),
        "Tom Main": hits([[3.25, 110]]),
        "Tom Low": hits([[3.25, 114]]),
      },
    },
  },
  FRENCH: {
    bpm: 124,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(
          m === 1
            ? [0.0, 1.0, 1.75, 2.0, 3.0]
            : m === 3
              ? [0.0, 0.75, 1.0, 2.0, 3.0, 3.5]
              : [0.0, 1.0, 2.0, 2.75, 3.0],
          VK,
        ),
      Clap: (_b, m) => n(m === 3 ? [1.0, 2.5, 3.0] : [1.0, 3.0], VK),
      Snare: (_b, m) => n(m === 3 ? [1.0, 2.5, 3.0] : [1.0, 3.0], VK),
      "Snare Shuffle": (_b, m) =>
        n(m === 1 ? [2.5, 3.5] : m === 3 ? [1.5, 3.75] : [1.5, 3.5], VS),
      "Hat Closed": always(n(EIGHTH_BEATS, VH)),
      "Hat Open": always(n(OFFBEAT_BEATS, VH)),
      Percussion: half2(n(QUARTER_BEATS, VH)),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Clap: hits([[2.0, 120], [3.0, 122]]),
        Snare: hits([[2.0, 120], [3.0, 122]]),
        "Tom High": hits([[2.5, 104]]),
        "Tom Low": hits([[3.5, 116], [3.75, 124]]),
        Crash: hits([[2.0, 114]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 120], [1.0, 118], [1.5, 116], [2.5, 118]]),
        Clap: hits([[1.0, 118], [2.0, 120], [3.0, 122], [3.5, 126]]),
        Snare: hits([[1.0, 118], [2.0, 120], [3.0, 122], [3.5, 126]]),
        "Snare Shuffle": hits([[0.75, 46], [1.25, 50]]),
        "Tom High": hits([[1.75, 98], [2.25, 104]]),
        "Tom Main": hits([[2.75, 110]]),
        "Tom Low": hits([[3.25, 116], [3.75, 124]]),
        "Hat Open": hits([[0.5, 104], [2.0, 108], [3.0, 112], [3.5, 116]]),
      },
    },
  },
  HARDGROOVE: {
    bpm: 135,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) => n(m === 3 ? [0.0, 1.0, 1.75, 2.5, 3.0] : QUARTER_BEATS, VK),
      Clap: (_b, m) =>
        n(m === 1 ? [1.0, 2.25, 3.0] : m === 3 ? [1.0, 2.75, 3.0] : [1.0, 3.0], VK),
      Snare: (_b, m) =>
        n(m === 1 ? [1.0, 2.25, 3.0] : m === 3 ? [1.0, 2.75, 3.0] : [1.0, 3.0], VK),
      "Snare Shuffle": (_b, m) =>
        n(
          m === 1
            ? [0.75, 1.5, 2.75, 3.5]
            : m === 3
              ? [0.75, 1.25, 2.25, 3.5]
              : [0.75, 1.5, 2.25, 3.5],
          VS,
        ),
      "Hat Closed": always(n([0.0, 0.25, 0.75, 1.0, 1.25, 1.75, 2.0, 2.25, 2.75, 3.0, 3.25, 3.75], VH)),
      "Hat Open": always(n(OFFBEAT_BEATS, VH)),
      Percussion: half2(n([0.0, 0.5, 1.5, 2.0, 2.5, 3.5], VH)),
    },
    bar8: {
      cutOffset: 2.75,
      roles: {
        "Tom High": hits([[2.75, 96], [3.25, 106]]),
        "Tom Low": hits([[3.0, 110], [3.5, 118]]),
        "Snare Shuffle": hits([[3.75, 54]]),
        "Hat Open": hits([[3.5, 108]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 118], [1.0, 118], [2.0, 116]]),
        Clap: hits([[1.0, 118], [3.0, 122]]),
        Snare: hits([[1.0, 118], [3.0, 122]]),
        "Snare Shuffle": hits([[0.75, 46], [1.5, 50], [3.75, 58]]),
        "Tom High": hits([[1.75, 94], [2.5, 102], [3.25, 110]]),
        "Tom Main": hits([[2.25, 100], [2.75, 108]]),
        "Tom Low": hits([[3.5, 120]]),
        Percussion: hits([[0.0, 102], [0.5, 98], [1.5, 102], [2.0, 106], [2.5, 108], [3.5, 114]]),
      },
    },
  },
};
