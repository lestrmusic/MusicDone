import type { DrumStyleDef } from "../types";
import {
  EIGHTH_BEATS,
  EMPTY,
  OFFBEAT_BEATS,
  QUARTER_BEATS,
  always,
  half2,
  hits,
  n,
} from "./shared";

const K_118 = n;
const V_KICK = 118;
const V_SNARE = 118;
const V_HAT = 104;
const V_RIDE = 108;
const V_GHOST = 44;

export const DNB_PATTERNS: Record<string, DrumStyleDef> = {
  STANDARD: {
    bpm: 174,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: false,
    groove: {
      Kick: (b) => K_118(b % 8 === 7 ? [0.0, 2.5, 3.5] : [0.0, 2.5], V_KICK),
      Snare: always(n([1.0, 3.0], V_SNARE)),
      "Snare Layer": always(n([1.0, 3.0], V_SNARE)),
      "Snare Ghost": (_b, m) => (m === 3 ? n([2.25, 3.5, 3.75], V_GHOST) : EMPTY),
      Hat: always(n(QUARTER_BEATS, V_HAT)),
      "Hat Add": always(n(EIGHTH_BEATS, V_HAT)),
      Ride: half2(n([0.0, 2.0], V_RIDE)),
    },
    bar8: {
      cutOffset: 2.75,
      roles: {
        "Snare Ghost": hits([[2.75, 48]]),
        "Tom High": hits([[3.25, 96]]),
        "Tom Low": hits([[3.5, 112], [3.75, 122]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 120], [0.5, 110], [2.25, 114]]),
        Snare: hits([[1.0, 118], [3.0, 122]]),
        "Snare Layer": hits([[1.0, 118], [3.0, 122]]),
        "Snare Ghost": hits([[0.75, 44], [1.25, 48]]),
        "Tom High": hits([[1.5, 92], [1.75, 98], [2.5, 104]]),
        "Tom Low": hits([[2.0, 108], [2.75, 112], [3.25, 114], [3.5, 120], [3.75, 126]]),
      },
    },
  },
  STRAIGHT: {
    bpm: 174,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: false,
    groove: {
      Kick: (b) => n(b === 7 ? [0.0, 3.5] : [0.0], V_KICK),
      Snare: always(n([1.0, 3.0], V_SNARE)),
      "Snare Layer": always(n([1.0, 3.0], V_SNARE)),
      "Snare Ghost": always(EMPTY),
      Hat: always(n(EIGHTH_BEATS, V_HAT)),
      "Hat Add": always(n([0.0, 2.0], V_HAT)),
      Ride: half2(n([0.0, 2.0], V_RIDE)),
    },
    bar8: {
      cutOffset: 3.0,
      roles: {
        Snare: hits([[3.0, 116], [3.5, 122]]),
        "Snare Layer": hits([[3.0, 116], [3.5, 122]]),
        Kick: hits([[3.25, 112]]),
        "Tom Low": hits([[3.75, 118]]),
        Hat: hits([[3.0, 100], [3.5, 108]]),
      },
    },
    bar16: {
      cutOffset: 1.5,
      roles: {
        Kick: hits([[1.5, 116], [2.5, 118]]),
        "Snare Ghost": hits([[1.75, 42], [2.0, 52], [2.25, 64]]),
        "Tom High": hits([[2.75, 98], [3.0, 106]]),
        "Tom Low": hits([[3.25, 114]]),
        Snare: hits([[3.5, 118], [3.75, 127]]),
        "Snare Layer": hits([[3.5, 118], [3.75, 127]]),
        Hat: hits([[1.5, 102], [2.5, 106], [3.5, 112]]),
      },
    },
  },
  ROLLING: {
    bpm: 172,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: false,
    crashOffset: 2.0,
    groove: {
      Kick: (_b, m) => n(m === 0 ? [0.0, 0.5, 2.5] : m === 1 ? [0.0] : [0.0, 2.5], V_KICK),
      Snare: always(n([1.0, 3.0], V_SNARE)),
      "Snare Layer": always(n([1.0, 3.0], V_SNARE)),
      "Snare Ghost": (_b, m) => (m === 2 ? n([0.75, 1.75, 2.25], V_GHOST) : EMPTY),
      Hat: always(n(QUARTER_BEATS, V_HAT)),
      "Hat Add": always(n(EIGHTH_BEATS, V_HAT)),
      Ride: half2(n([0.0, 2.0], V_RIDE)),
    },
    bar8: {
      cutOffset: null,
      roles: {
        "Snare Ghost": hits([[1.75, 42], [2.25, 46], [3.25, 50], [3.75, 54]]),
        "Tom High": hits([[2.75, 96]]),
        "Tom Low": hits([[3.5, 108]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.25, 112]]),
        Snare: hits([[3.0, 118]]),
        "Snare Layer": hits([[3.0, 118]]),
        "Snare Ghost": hits([[2.0, 42], [2.75, 48], [3.25, 52], [3.75, 58]]),
        "Tom High": hits([[2.5, 98]]),
        "Tom Low": hits([[3.5, 112]]),
        "Hat Add": hits([[2.0, 96], [2.5, 100], [3.0, 104], [3.5, 108]]),
      },
    },
  },
  MINIMAL: {
    bpm: 172,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: false,
    groove: {
      Kick: (_b, m) => n(m === 1 ? [0.0] : m === 3 ? [0.0, 1.5, 3.5] : [0.0, 2.5], V_KICK),
      Snare: (_b, m) => n(m === 3 ? [1.0] : [1.0, 3.0], V_SNARE),
      "Snare Layer": (_b, m) => n(m === 3 ? [1.0] : [1.0, 3.0], V_SNARE),
      "Snare Ghost": (_b, m) => n(m === 3 ? [1.75, 2.25, 3.25] : [1.75, 2.25], V_GHOST),
      Hat: always(n([0.5, 1.5, 2.5, 3.5, 3.75], V_HAT)),
      "Hat Add": always(n([0.0, 2.0], V_HAT)),
      Ride: half2(n([0.5, 2.5], V_RIDE)),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        "Tom High": hits([[2.5, 92]]),
        "Snare Ghost": hits([[3.25, 46]]),
        "Tom Low": hits([[3.5, 108]]),
      },
    },
    bar16: {
      cutOffset: 1.5,
      vacuumCuts: [3.5, 3.75],
      roles: {
        Kick: hits([[2.0, 114], [3.25, 118]]),
        "Tom High": hits([[2.25, 94]]),
        Hat: hits([[2.5, 100]]),
        "Snare Ghost": hits([[2.75, 48]]),
        Snare: hits([[3.0, 120]]),
        "Snare Layer": hits([[3.0, 120]]),
      },
    },
  },
  STEPPER: {
    bpm: 174,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: false,
    groove: {
      Kick: (_b, m) =>
        n(m === 0 || m === 2 ? [0.0, 1.75, 2.5] : m === 3 ? [0.0, 2.5, 3.5] : [0.0, 2.5], V_KICK),
      Snare: always(n([1.0, 3.0], V_SNARE)),
      "Snare Layer": always(n([1.0, 3.0], V_SNARE)),
      "Snare Ghost": (_b, m) => (m === 1 || m === 3 ? n([3.75], V_GHOST) : EMPTY),
      Hat: always(n(OFFBEAT_BEATS, V_HAT)),
      "Hat Add": (_b, m) => n(m === 1 || m === 3 ? [0.0, 2.0, 3.5, 3.75] : [0.0, 2.0], V_HAT),
      Ride: half2(n(OFFBEAT_BEATS, V_RIDE)),
    },
    bar8: {
      cutOffset: null,
      roles: {
        "Snare Ghost": hits([[2.25, 46]]),
        "Tom High": hits([[1.75, 94], [2.75, 102]]),
        "Tom Low": hits([[3.25, 112]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.0, 116], [2.75, 118]]),
        "Tom High": hits([[2.25, 94], [2.5, 100]]),
        Snare: hits([[3.0, 120]]),
        "Snare Layer": hits([[3.0, 120]]),
        "Tom Low": hits([[3.25, 110], [3.5, 118]]),
        "Snare Ghost": hits([[3.75, 56]]),
        Hat: hits([[2.5, 102], [3.5, 108]]),
      },
    },
  },
  NEURO: {
    bpm: 175,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: false,
    groove: {
      Kick: (_b, m) => n(m === 1 ? [0.0, 3.5] : m === 3 ? [0.0, 0.75, 2.5] : [0.0, 2.5], V_KICK),
      Snare: (_b, m) => n(m === 3 ? [1.0, 3.0, 3.5] : [1.0, 3.0], V_SNARE),
      "Snare Layer": (_b, m) => n(m === 3 ? [1.0, 3.0, 3.5] : [1.0, 3.0], V_SNARE),
      "Snare Ghost": (_b, m) => n(m === 1 ? [1.75, 2.25, 2.75, 3.75] : [1.75, 2.25, 3.75], V_GHOST),
      Hat: always(n(EIGHTH_BEATS, V_HAT)),
      "Hat Add": always(n([0.75, 1.25, 2.75, 3.25], V_HAT)),
      Ride: half2(n(EIGHTH_BEATS, V_RIDE)),
    },
    bar8: {
      cutOffset: 2.75,
      roles: {
        Snare: hits([[3.0, 118], [3.5, 124]]),
        "Snare Layer": hits([[3.0, 118], [3.5, 124]]),
        Kick: hits([[3.25, 116]]),
        "Tom Low": hits([[3.75, 120]]),
        "Hat Add": hits([[3.25, 104], [3.75, 110]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 120], [1.25, 114], [2.75, 118]]),
        "Snare Ghost": hits([[0.25, 48], [2.0, 54]]),
        Snare: hits([[0.5, 116], [1.75, 120], [3.5, 120], [3.75, 127]]),
        "Snare Layer": hits([[0.5, 116], [1.75, 120], [3.5, 120], [3.75, 127]]),
        "Tom High": hits([[0.75, 96], [1.0, 102], [2.25, 106], [2.5, 110]]),
        "Tom Low": hits([[1.5, 112], [3.0, 116], [3.25, 120]]),
        "Hat Add": hits([[0.5, 104], [1.75, 108], [3.5, 114]]),
      },
    },
  },
  TECHSTEP: {
    bpm: 174,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: false,
    groove: {
      Kick: (_b, m) =>
        n(m === 1 ? [0.0, 1.5, 3.25] : m === 3 ? [0.0, 2.25, 3.5] : [0.0, 2.5], V_KICK),
      Snare: always(n([1.0, 3.0], V_SNARE)),
      "Snare Layer": always(n([1.0, 3.0], V_SNARE)),
      "Snare Ghost": (b) => n(b % 2 === 0 ? [0.75, 1.75, 2.25, 3.5] : [0.75, 1.75, 2.25], V_GHOST),
      Hat: always(n(EIGHTH_BEATS, V_HAT)),
      "Hat Add": always(n([0.75, 2.75, 3.5], V_HAT)),
      Ride: half2(n([0.0, 1.5, 2.0, 3.5], V_RIDE)),
    },
    bar8: {
      cutOffset: null,
      roles: {
        "Tom High": hits([[2.5, 94], [2.75, 100]]),
        "Tom Low": hits([[3.25, 112]]),
        "Snare Ghost": hits([[3.75, 52]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.0, 116], [2.75, 118]]),
        "Snare Ghost": hits([[2.25, 46], [3.25, 52]]),
        "Tom High": hits([[2.5, 102]]),
        Snare: hits([[3.0, 118], [3.5, 124]]),
        "Snare Layer": hits([[3.0, 118], [3.5, 124]]),
        "Tom Low": hits([[3.75, 120]]),
        Ride: hits([[2.0, 104], [2.75, 108], [3.5, 114]]),
      },
    },
  },
  FUNKY: {
    bpm: 172,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: false,
    groove: {
      Kick: (_b, m) =>
        n(m === 1 ? [0.0, 0.5, 2.5] : m === 3 ? [0.0, 1.5, 2.5] : [0.0, 2.5, 3.5], V_KICK),
      Snare: always(n([1.0, 3.0], V_SNARE)),
      "Snare Layer": always(n([1.0, 3.0], V_SNARE)),
      "Snare Ghost": always(n([1.75, 2.25, 3.25, 3.75], V_GHOST)),
      Hat: always(n(EIGHTH_BEATS, V_HAT)),
      "Hat Add": always(n([0.5, 2.5, 3.5], V_HAT)),
      Ride: half2(n([0.0, 0.5, 1.5, 2.0, 2.5, 3.5], V_RIDE)),
    },
    bar8: {
      cutOffset: null,
      roles: {
        "Tom High": hits([[2.0, 94], [2.75, 102]]),
        "Tom Low": hits([[3.5, 114]]),
      },
    },
    bar16: {
      cutOffset: 1.75,
      roles: {
        "Snare Ghost": hits([[1.75, 44], [2.25, 48], [3.25, 52]]),
        Kick: hits([[2.0, 114], [3.0, 118]]),
        Snare: hits([[2.5, 116], [3.5, 122]]),
        "Snare Layer": hits([[2.5, 116], [3.5, 122]]),
        "Tom High": hits([[2.75, 104]]),
        "Tom Low": hits([[3.75, 118]]),
        "Hat Add": hits([[2.5, 106], [3.5, 112]]),
      },
    },
  },
  JUNGLE: {
    bpm: 170,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: false,
    groove: {
      Kick: (_b, m) =>
        n(
          m === 0 || m === 1
            ? [0.0, 0.5, 2.5, 2.75]
            : m === 2
              ? [0.0, 0.5, 2.5]
              : [0.5, 0.75, 2.5],
          V_KICK,
        ),
      Snare: (_b, m) => n(m === 0 || m === 1 ? [1.0, 3.0] : [1.0, 3.5], V_SNARE),
      "Snare Layer": (_b, m) => n(m === 0 || m === 1 ? [1.0, 3.0] : [1.0, 3.5], V_SNARE),
      "Snare Ghost": (_b, m) =>
        n(
          m === 0 || m === 1
            ? [1.75, 2.25, 3.75]
            : m === 3
              ? [0.0, 1.75, 2.25]
              : [1.75, 2.25],
          V_GHOST,
        ),
      Hat: always(n(EIGHTH_BEATS, V_HAT)),
      "Hat Add": always(n([0.5, 1.5, 2.5, 3.5, 3.75], V_HAT)),
      Ride: half2(n(EIGHTH_BEATS, V_RIDE)),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Snare: hits([[2.5, 116], [3.25, 122]]),
        "Snare Layer": hits([[2.5, 116], [3.25, 122]]),
        Kick: hits([[2.75, 112], [3.0, 118]]),
        "Snare Ghost": hits([[3.5, 52]]),
        "Tom Low": hits([[3.75, 116]]),
        Ride: hits([[2.5, 106], [3.25, 112]]),
      },
    },
    bar16: {
      cutOffset: 1.0,
      roles: {
        Snare: hits([[1.0, 114], [1.75, 116], [2.5, 118], [3.25, 122], [3.5, 126]]),
        "Snare Layer": hits([[1.0, 114], [1.75, 116], [2.5, 118], [3.25, 122], [3.5, 126]]),
        Kick: hits([[1.5, 112], [2.25, 114], [3.0, 118]]),
        "Snare Ghost": hits([[1.25, 44], [2.0, 48], [2.75, 52]]),
        "Tom Low": hits([[3.75, 120]]),
        Ride: hits([[1.0, 104], [1.75, 106], [2.5, 110], [3.5, 116]]),
      },
    },
  },
  HALFTIME: {
    bpm: 172,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: false,
    groove: {
      Kick: (b) => n(b % 2 === 0 ? [0.0, 1.5, 3.25] : [0.0, 2.75, 3.5], V_KICK),
      Snare: always(n([2.0], V_SNARE)),
      "Snare Layer": always(n([2.0], V_SNARE)),
      "Snare Ghost": (b) => n(b % 2 === 1 ? [1.25, 1.75, 3.75] : [1.75, 3.75], V_GHOST),
      Hat: always(n(EIGHTH_BEATS, V_HAT)),
      "Hat Add": always(n([1.25, 1.75, 3.25, 3.5, 3.75], V_HAT)),
      Ride: half2(n(QUARTER_BEATS, V_RIDE)),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Kick: hits([[2.75, 114]]),
        "Tom High": hits([[3.0, 96]]),
        "Tom Low": hits([[3.25, 106], [3.5, 116]]),
        "Snare Ghost": hits([[3.75, 54]]),
        "Hat Add": hits([[2.5, 88], [2.75, 96], [3.0, 104], [3.25, 112]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 120], [1.0, 112], [2.5, 116]]),
        Snare: hits([[2.0, 124], [3.5, 122]]),
        "Snare Layer": hits([[2.0, 124], [3.5, 122]]),
        "Snare Ghost": hits([[0.75, 46], [1.75, 52], [3.75, 58]]),
        "Tom High": hits([[1.25, 90], [1.5, 96], [2.25, 102], [2.75, 108]]),
        "Tom Low": hits([[3.0, 114], [3.25, 120]]),
        "Hat Add": hits([[0.0, 96], [0.5, 96], [1.0, 100], [2.0, 108], [2.5, 104], [3.5, 112]]),
      },
    },
  },
};
