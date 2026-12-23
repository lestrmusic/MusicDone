import type { DrumStyleDef } from "../types";
import {
  ALL_16_BEATS,
  EIGHTH_BEATS,
  EMPTY,
  OFFBEAT_BEATS,
  QUARTER_BEATS,
  WEAK_16_BEATS,
  always,
  firstHalf,
  half2,
  hits,
  n,
  wave,
} from "./shared";

export const ROCK_PATTERNS: Record<string, DrumStyleDef> = {
  CLASSIC: {
    bpm: 116,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 118], [1.75, 106], [2.0, 116]])
          : m === 3
            ? hits([[0.0, 118], [1.5, 108], [2.0, 114], [2.5, 116]])
            : hits([[0.0, 118], [2.0, 114], [2.5, 116]]),
      Snare: always(hits([[1.0, 118], [3.0, 120]])),
      "Snare Ghost": (_b, m) =>
        m === 1 ? hits([[2.75, 42], [3.75, 46]]) : m === 3 ? hits([[3.75, 48]]) : EMPTY,
      "Hat Closed": always(wave([0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0], [104, 78])),
      "Hat Open": always(hits([[3.5, 106]])),
      Ride: half2(wave(EIGHTH_BEATS, [104, 82])),
      "Ride Bell": (b, m) =>
        b >= 8 && (m === 1 || m === 3) ? hits([[0.0, 110], [2.0, 108]]) : EMPTY,
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Snare: hits([[2.5, 116]]),
        "Tom High": hits([[2.75, 96], [3.0, 104]]),
        "Tom Mid": hits([[3.25, 110], [3.5, 116]]),
        "Tom Floor": hits([[3.75, 124]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 118], [1.5, 114], [2.75, 118]]),
        Crash: hits([[0.0, 116]]),
        Snare: hits([[1.0, 118], [2.0, 120], [3.5, 124]]),
        "Snare Ghost": hits([[1.75, 46]]),
        "Tom High": hits([[2.25, 98], [2.5, 104]]),
        "Tom Mid": hits([[3.0, 110], [3.25, 116]]),
        "Tom Floor": hits([[3.5, 122], [3.75, 126]]),
      },
    },
  },
  PUNK: {
    bpm: 178,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 120], [0.5, 112], [1.5, 116], [2.0, 118], [3.5, 114]])
          : m === 3
            ? hits([[0.0, 120], [1.5, 116], [2.0, 118], [2.5, 116], [3.5, 118]])
            : hits([[0.0, 120], [1.5, 116], [2.0, 118], [2.5, 116]]),
      Snare: always(hits([[1.0, 122], [3.0, 124]])),
      "Hat Open": always(wave(EIGHTH_BEATS, [112, 96])),
      Ride: half2(wave(EIGHTH_BEATS, [112, 98])),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.0, 118], [3.0, 120]]),
        Snare: hits([[2.0, 118], [2.5, 120], [3.0, 122], [3.5, 126]]),
        "Tom High": hits([[2.25, 104], [2.75, 110]]),
        "Tom Floor": hits([[3.25, 116], [3.75, 124]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 120], [1.0, 118], [2.0, 120], [3.25, 120]]),
        Crash: hits([[0.0, 118], [2.0, 118]]),
        Snare: hits([[0.5, 116], [1.5, 118], [2.25, 120], [3.5, 122], [3.75, 127]]),
        "Tom High": hits([[1.75, 104], [2.5, 108]]),
        "Tom Mid": hits([[2.75, 114]]),
        "Tom Floor": hits([[3.0, 118], [3.25, 122]]),
      },
    },
  },
  POSTPUNK: {
    bpm: 138,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 116], [1.5, 108], [2.0, 114], [3.0, 114]])
          : m === 3
            ? hits([[0.0, 116], [1.0, 114], [2.5, 110], [3.0, 114]])
            : n(QUARTER_BEATS, 114),
      Snare: always(hits([[1.0, 116], [3.0, 118]])),
      "Sidestick / Rim": (_b, m) => (m === 0 || m === 2 ? hits([[0.75, 86], [2.75, 88]]) : EMPTY),
      "Snare Ghost": (_b, m) => (m === 1 || m === 3 ? hits([[1.75, 42], [3.75, 46]]) : EMPTY),
      "Hat Closed": always(wave(EIGHTH_BEATS, [100, 82])),
      "Hat Open": always(hits([[0.5, 98], [2.5, 100]])),
      Ride: half2(wave(EIGHTH_BEATS, [102, 86])),
      "Tom Floor": (_b, m) =>
        m === 3
          ? hits([[0.0, 102], [0.5, 92], [1.5, 96], [2.0, 104]])
          : hits([[0.0, 102], [0.5, 92], [2.0, 104], [2.5, 94]]),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Snare: hits([[2.5, 114], [3.0, 118], [3.5, 122]]),
        "Tom Floor": hits([[2.75, 104], [3.25, 112], [3.75, 120]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 116], [1.0, 114], [2.0, 116]]),
        "Sidestick / Rim": hits([[0.75, 88], [1.75, 92]]),
        Snare: hits([[1.0, 116], [2.5, 118], [3.0, 120], [3.5, 124]]),
        "Tom High": hits([[2.0, 98], [2.25, 104]]),
        "Tom Mid": hits([[2.75, 110]]),
        "Tom Floor": hits([[3.25, 116], [3.75, 124]]),
      },
    },
  },
  GRUNGE: {
    bpm: 112,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 120], [1.5, 112], [2.5, 116]])
          : m === 3
            ? hits([[0.0, 120], [0.5, 110], [1.75, 112], [2.5, 116]])
            : hits([[0.0, 120], [0.5, 110], [2.0, 118], [2.75, 112]]),
      Snare: (_b, m) =>
        m === 3 ? hits([[1.0, 122], [3.0, 124], [3.5, 118]]) : hits([[1.0, 122], [3.0, 124]]),
      "Snare Ghost": (_b, m) =>
        m === 1
          ? hits([[0.75, 42], [2.25, 46], [3.75, 48]])
          : m === 3
            ? hits([[2.25, 46]])
            : hits([[1.75, 44], [2.25, 46], [3.75, 48]]),
      "Hat Open": always(wave(EIGHTH_BEATS, [108, 92])),
      Ride: half2(wave(EIGHTH_BEATS, [108, 94])),
      Crash: always(hits([[0.0, 118], [2.0, 114]])),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Snare: hits([[2.0, 118], [2.75, 120], [3.5, 126]]),
        "Tom Mid": hits([[2.25, 104], [3.0, 112]]),
        Kick: hits([[2.5, 116], [3.25, 118]]),
        "Tom Floor": hits([[3.5, 122], [3.75, 126]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 120], [0.5, 112], [2.0, 118], [3.0, 120]]),
        Crash: hits([[0.0, 118], [2.5, 116]]),
        Snare: hits([[1.0, 120], [1.75, 116], [2.5, 120], [3.5, 124], [3.75, 127]]),
        "Snare Ghost": hits([[1.25, 46]]),
        "Tom High": hits([[1.5, 100], [2.25, 106]]),
        "Tom Mid": hits([[2.75, 112]]),
        "Tom Floor": hits([[3.25, 118], [3.75, 126]]),
      },
    },
  },
  STONER: {
    bpm: 102,
    defaultSwing: "heavy",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 120], [1.5, 112], [2.5, 116]])
          : m === 3
            ? hits([[0.0, 120], [0.75, 110], [2.0, 118], [3.5, 116]])
            : hits([[0.0, 120], [0.75, 110], [2.0, 118], [2.75, 112]]),
      Snare: always(hits([[1.0, 120], [3.0, 122]])),
      "Snare Ghost": (_b, m) =>
        m === 1
          ? hits([[2.25, 44], [3.75, 48]])
          : m === 3
            ? hits([[1.75, 44], [2.75, 48]])
            : hits([[1.75, 44], [3.75, 48]]),
      "Hat Closed": always(n(QUARTER_BEATS, 104)),
      "Hat Open": always(n(OFFBEAT_BEATS, 108)),
      Ride: half2(wave(EIGHTH_BEATS, [106, 86])),
      "Ride Bell": half2(n(QUARTER_BEATS, 114)),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Kick: hits([[2.5, 118]]),
        "Tom High": hits([[2.75, 98]]),
        "Tom Mid": hits([[3.0, 106]]),
        "Tom Floor": hits([[3.25, 114], [3.5, 120]]),
        Snare: hits([[3.75, 126]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 120], [0.75, 110], [2.25, 116], [3.25, 118]]),
        "Ride Bell": hits([[0.0, 112], [1.0, 112]]),
        Snare: hits([[1.0, 120], [2.0, 120], [3.5, 126]]),
        "Tom High": hits([[1.5, 98], [2.5, 106]]),
        "Snare Ghost": hits([[1.75, 46]]),
        Crash: hits([[2.0, 116]]),
        "Tom Mid": hits([[2.75, 112]]),
        "Tom Floor": hits([[3.0, 118], [3.75, 126]]),
      },
    },
  },
  NUMETAL: {
    bpm: 106,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 122], [0.25, 114], [1.5, 116], [2.5, 120], [3.5, 118]])
          : m === 3
            ? hits([[0.0, 122], [0.75, 114], [1.75, 116], [2.5, 118], [2.75, 120]])
            : hits([[0.0, 122], [0.75, 114], [1.75, 116], [2.5, 120]]),
      Snare: (_b, m) =>
        m === 3 ? hits([[1.0, 122], [3.0, 124], [3.75, 120]]) : hits([[1.0, 122], [3.0, 124]]),
      "Snare Ghost": (_b, m) =>
        m === 1 || m === 3
          ? hits([[0.75, 44], [2.25, 46], [3.25, 48]])
          : hits([[1.5, 44], [2.25, 46], [3.75, 48]]),
      "Hat Closed": always(wave(EIGHTH_BEATS, [104, 82])),
      "Hat Open": always(hits([[1.5, 106], [3.5, 108]])),
      China: half2(hits([[0.0, 118], [2.0, 116]])),
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Kick: hits([[2.5, 118], [2.75, 120], [3.25, 120]]),
        China: hits([[2.5, 116], [3.5, 120]]),
        Snare: hits([[3.0, 122], [3.5, 124], [3.75, 127]]),
        "Tom Floor": hits([[3.25, 116]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [1.5, 1.75],
      roles: {
        Kick: hits([[0.0, 122], [0.75, 116], [2.0, 120], [2.25, 118], [3.25, 122]]),
        China: hits([[0.0, 118], [2.0, 118], [3.5, 122]]),
        Snare: hits([[1.0, 122], [2.5, 120], [3.0, 122], [3.75, 127]]),
        "Tom High": hits([[2.75, 106]]),
        "Tom Mid": hits([[3.25, 114]]),
        "Tom Floor": hits([[3.5, 122]]),
      },
    },
  },
  THRASH: {
    bpm: 168,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1 || m === 3
          ? wave(ALL_16_BEATS, [120, 110, 116, 110])
          : wave([0.0, 0.5, 0.75, 1.0, 1.5, 1.75, 2.0, 2.5, 2.75, 3.0, 3.5, 3.75], [120, 112, 114]),
      Snare: always(hits([[1.0, 124], [3.0, 124]])),
      "Hat Open": always(wave(EIGHTH_BEATS, [112, 98])),
      China: half2(n(QUARTER_BEATS, 120)),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Kick: wave([2.0, 2.25, 2.5, 2.75, 3.0, 3.25, 3.5, 3.75], [118, 110]),
        Snare: hits([[2.0, 122], [3.0, 124]]),
        China: hits([[2.0, 118], [3.0, 120]]),
        "Tom High": hits([[2.25, 104], [2.5, 110]]),
        "Tom Mid": hits([[2.75, 114], [3.25, 118]]),
        "Tom Floor": hits([[3.5, 122], [3.75, 126]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: wave(ALL_16_BEATS, [120, 112]),
        China: hits([[0.0, 120], [2.0, 120], [3.0, 122]]),
        Snare: hits([[1.0, 122], [2.0, 122], [3.0, 124], [3.75, 127]]),
        "Tom High": hits([[1.25, 102], [1.5, 108], [1.75, 112]]),
        "Tom Mid": hits([[2.25, 110], [2.5, 114], [2.75, 118]]),
        "Tom Floor": hits([[3.25, 120], [3.5, 124]]),
      },
    },
  },
  METALCORE: {
    bpm: 136,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 124], [0.25, 116], [0.5, 120], [1.5, 122], [3.0, 122], [3.25, 118]])
          : m === 3
            ? hits([[0.0, 124], [0.25, 116], [0.5, 120], [0.75, 116], [1.5, 122], [3.25, 122]])
            : hits([[0.0, 124], [0.25, 116], [0.75, 120], [1.0, 122], [2.5, 122], [2.75, 118]]),
      Snare: always(hits([[2.0, 127]])),
      "Hat Open": firstHalf(always(n(QUARTER_BEATS, 112))),
      China: always(n(QUARTER_BEATS, 122)),
      "Ride Bell": (b, m) =>
        b >= 8 && (m === 1 || m === 3) ? hits([[0.5, 114], [2.5, 116]]) : EMPTY,
    },
    bar8: {
      cutOffset: 2.5,
      roles: {
        Kick: hits([[2.5, 118], [2.625, 112], [2.75, 120], [3.0, 120], [3.125, 114], [3.25, 122]]),
        Snare: hits([[3.5, 127]]),
        China: hits([[3.5, 124]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      vacuumCuts: [3.75],
      roles: {
        Kick: hits([[0.0, 124], [0.25, 118], [1.0, 122], [1.25, 118], [2.25, 116], [2.375, 112], [2.5, 120], [2.625, 116]]),
        China: hits([[0.0, 120], [2.0, 122], [3.5, 124]]),
        Snare: hits([[0.5, 122], [1.5, 122], [2.0, 126], [3.5, 127]]),
        "Tom High": hits([[2.75, 110]]),
        "Tom Mid": hits([[3.0, 116]]),
        "Tom Floor": hits([[3.25, 122]]),
      },
    },
  },
  DJENT: {
    bpm: 128,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        n(
          m === 0
            ? [0.0, 0.75, 1.25, 2.5, 3.25]
            : m === 1
              ? [0.5, 1.25, 1.75, 3.0]
              : m === 2
                ? [0.0, 0.75, 1.5, 2.25, 3.5]
                : [0.25, 1.0, 2.25, 2.75, 3.5],
          122,
        ),
      Snare: always(hits([[2.0, 126]])),
      "Snare Ghost": (_b, m) =>
        m === 1 || m === 3
          ? hits([[0.75, 42], [1.5, 44], [3.25, 48]])
          : hits([[1.75, 42], [2.75, 46], [3.75, 48]]),
      China: always(n(QUARTER_BEATS, 118)),
      "Hat Closed": always(n(QUARTER_BEATS, 104)),
      "Ride Bell": half2(n(OFFBEAT_BEATS, 114)),
    },
    bar8: {
      cutOffset: 2.25,
      roles: {
        Kick: hits([[2.25, 118], [3.25, 120]]),
        Snare: hits([[2.5, 122], [3.5, 126]]),
        "Tom High": hits([[2.75, 106]]),
        "Tom Mid": hits([[3.0, 114]]),
        "Tom Floor": hits([[3.75, 124]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 122], [0.75, 118], [1.75, 118], [2.5, 120], [3.5, 122]]),
        China: hits([[0.0, 118], [2.0, 120]]),
        "Snare Ghost": hits([[0.5, 44]]),
        Snare: hits([[1.0, 122], [2.0, 124], [3.0, 124]]),
        "Tom High": hits([[1.25, 102], [2.25, 106], [3.25, 112]]),
        "Tom Mid": hits([[1.5, 108], [2.75, 114], [3.375, 116]]),
        "Tom Floor": hits([[3.625, 120], [3.75, 126]]),
      },
    },
  },
  BLASTBEAT: {
    bpm: 180,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) => (m === 3 ? wave(ALL_16_BEATS, [122, 114]) : n(EIGHTH_BEATS, 122)),
      Snare: (_b, m) =>
        m === 1
          ? n(EIGHTH_BEATS, 124)
          : m === 3
            ? hits([[1.0, 124], [2.0, 124], [3.0, 124], [3.5, 126]])
            : n(WEAK_16_BEATS, 124),
      "Ride Bell": always(n(EIGHTH_BEATS, 114)),
      China: (b, m) => (b >= 8 || m === 3 ? n(QUARTER_BEATS, 122) : EMPTY),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Kick: wave([2.0, 2.25, 2.5, 2.75, 3.0, 3.25, 3.5, 3.75], [120, 112]),
        Snare: hits([[2.5, 122], [3.5, 124], [3.75, 127]]),
        China: hits([[2.5, 120], [3.5, 122]]),
        "Tom High": hits([[2.75, 110]]),
        "Tom Mid": hits([[3.0, 116]]),
        "Tom Floor": hits([[3.25, 122]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: wave(ALL_16_BEATS, [122, 114]),
        China: hits([[0.0, 120], [1.5, 120], [2.5, 122], [3.5, 124]]),
        Snare: hits([[0.5, 122], [1.5, 122], [2.5, 124], [3.5, 126], [3.75, 127]]),
        "Tom High": hits([[1.0, 106], [1.25, 110]]),
        "Tom Mid": hits([[2.0, 112], [2.25, 116]]),
        "Tom Floor": hits([[3.0, 120], [3.25, 124]]),
      },
    },
  },
};
