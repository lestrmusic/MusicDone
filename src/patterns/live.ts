import type { DrumStyleDef } from "../types";
import {
  ALL_16_BEATS,
  EIGHTH_BEATS,
  EMPTY,
  OFFBEAT_BEATS,
  QUARTER_BEATS,
  TRIPLET_SHUFFLE_BEATS,
  always,
  half2,
  hits,
  n,
  T1,
  tri,
  wave,
} from "./shared";

export const LIVE_PATTERNS: Record<string, DrumStyleDef> = {
  FUNK: {
    bpm: 106,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 116], [0.5, 104], [2.5, 114]])
          : m === 3
            ? hits([[0.0, 116], [0.5, 104], [1.5, 108], [2.5, 114], [3.5, 110]])
            : hits([[0.0, 116], [0.5, 104], [1.5, 108], [2.5, 114], [3.25, 106]]),
      Snare: always(hits([[1.0, 118], [3.0, 120]])),
      "Snare Ghost": always(hits([[1.75, 36], [2.25, 40], [2.75, 38], [3.75, 44]])),
      "Hat Closed": always(wave(ALL_16_BEATS, [100, 62, 86, 58])),
      "Hat Open": always(hits([[1.5, 102], [3.5, 106]])),
      Ride: half2(wave(EIGHTH_BEATS, [100, 78])),
      "Shaker / Tamb": half2(wave(ALL_16_BEATS, [88, 56, 74, 52])),
    },
    bar8: {
      cutOffset: 2.25,
      roles: {
        "Tom High": hits([[2.25, 96]]),
        Kick: hits([[2.5, 114], [3.25, 116]]),
        "Snare Ghost": hits([[2.75, 44], [3.75, 50]]),
        Snare: hits([[3.0, 118], [3.5, 122]]),
        "Hat Open": hits([[3.5, 108]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 116], [0.5, 106], [1.5, 110], [2.75, 116]]),
        Snare: hits([[1.0, 118], [2.25, 112], [3.0, 118], [3.5, 124]]),
        "Hat Open": hits([[1.5, 102], [3.5, 110]]),
        "Snare Ghost": hits([[1.75, 40], [2.5, 46]]),
        "Tom High": hits([[2.0, 98]]),
        "Tom Mid": hits([[3.25, 112]]),
        "Tom Floor": hits([[3.75, 122]]),
      },
    },
  },
  NEOSOUL: {
    bpm: 86,
    defaultSwing: "heavy",
    swingSubdivision: "8th",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 112], [0.75, 96], [2.25, 106]])
          : m === 3
            ? hits([[0.0, 112], [1.75, 98], [3.25, 108]])
            : hits([[0.0, 112], [1.75, 98], [2.5, 108]]),
      Snare: (_b, m) => (m === 1 || m === 3 ? hits([[1.0, 114], [3.0, 116]]) : EMPTY),
      "Sidestick / Rim": (_b, m) =>
        m === 0 || m === 2 ? hits([[1.0, 102], [3.0, 106]]) : EMPTY,
      "Snare Ghost": (_b, m) =>
        m === 1
          ? hits([[1.75, 36], [2.75, 38], [3.75, 42]])
          : m === 3
            ? hits([[0.75, 34], [2.25, 38], [3.75, 44]])
            : hits([[0.75, 34], [2.25, 38], [3.75, 42]]),
      "Hat Closed": always(wave(EIGHTH_BEATS, [92, 68])),
      "Hat Open": always(hits([[1.5, 92], [3.5, 96]])),
      Ride: half2(wave([0.0, 0.5, 1.5, 2.0, 2.5, 3.5], [94, 72])),
      "Shaker / Tamb": half2(wave(EIGHTH_BEATS, [84, 62])),
    },
    bar8: {
      cutOffset: 2.75,
      roles: {
        "Sidestick / Rim": hits([[2.75, 92]]),
        Snare: hits([[3.0, 116]]),
        "Snare Ghost": hits([[3.25, 44]]),
        "Tom Mid": hits([[3.5, 106]]),
        "Tom Floor": hits([[3.75, 116]]),
      },
    },
    bar16: {
      cutOffset: 1.5,
      vacuumCuts: [3.75],
      roles: {
        "Hat Open": hits([[1.5, 94]]),
        Kick: hits([[1.75, 104], [2.75, 112]]),
        "Sidestick / Rim": hits([[2.0, 98]]),
        "Snare Ghost": hits([[2.25, 40]]),
        "Tom High": hits([[2.5, 96]]),
        Snare: hits([[3.0, 118]]),
        "Tom Mid": hits([[3.25, 108]]),
        "Tom Floor": hits([[3.5, 118]]),
      },
    },
  },
  JAZZ: {
    bpm: 136,
    defaultSwing: "off",
    grid: "1/12",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 58], [1.0, 58], [2.0, 58], [tri(2, 2), 96], [3.0, 58]])
          : m === 3
            ? hits([[0.0, 58], [1.0, 58], [tri(1, 2), 98], [2.0, 58], [3.0, 58]])
            : n(QUARTER_BEATS, 58),
      Snare: (_b, m) =>
        m === 1 ? hits([[tri(3, 2), 96]]) : m === 3 ? hits([[tri(2, 2), 98]]) : EMPTY,
      "Sidestick / Rim": (_b, m) =>
        m === 0 || m === 2 ? hits([[tri(1, 1), 78], [tri(3, 1), 80]]) : EMPTY,
      "Snare Ghost": (_b, m) =>
        m === 1 || m === 3
          ? hits([[tri(0, 2), 36], [tri(2, 1), 40]])
          : hits([[tri(0, 2), 34], [tri(2, 2), 38]]),
      "Hat Closed": always(hits([[1.0, 92], [3.0, 94]])),
      Ride: always(
        hits([[0.0, 100], [1.0, 106], [tri(1, 2), 78], [2.0, 100], [3.0, 106], [tri(3, 2), 80]]),
      ),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Snare: hits([[2.0, 98], [tri(2, 2), 106], [tri(3, 1), 114]]),
        "Tom High": hits([[tri(2, 1), 92]]),
        Kick: hits([[tri(2, 2), 96]]),
        "Tom Mid": hits([[3.0, 104]]),
        "Hat Closed": hits([[3.0, 92]]),
        "Tom Floor": hits([[tri(3, 2), 116]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 98], [tri(2, 1), 102], [tri(3, 1), 108]]),
        Crash: hits([[0.0, 104]]),
        Snare: hits([[tri(0, 2), 94], [tri(1, 2), 102], [tri(2, 2), 110], [tri(3, 2), 118]]),
        "Tom High": hits([[1.0, 92], [2.0, 100]]),
        "Hat Closed": hits([[1.0, 90], [3.0, 92]]),
        "Snare Ghost": hits([[tri(1, 1), 42]]),
        "Tom Mid": hits([[tri(2, 1), 104], [3.0, 110]]),
        "Tom Floor": hits([[tri(3, 1), 116]]),
      },
    },
  },
  SHUFFLE: {
    bpm: 104,
    defaultSwing: "off",
    grid: "1/12",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 116], [tri(1, 2), 104], [tri(2, 2), 108]])
          : m === 3
            ? hits([[0.0, 116], [2.0, 110], [tri(2, 2), 110]])
            : hits([[0.0, 116], [tri(2, 2), 108]]),
      Snare: always(hits([[1.0, 118], [3.0, 120]])),
      "Snare Ghost": always(hits([[tri(0, 1), 34], [tri(1, 1), 38], [tri(2, 1), 36], [tri(3, 1), 40]])),
      "Hat Closed": always(wave(TRIPLET_SHUFFLE_BEATS, [100, 74])),
      "Hat Open": (_b, m) => (m === 1 || m === 3 ? hits([[tri(3, 2), 98]]) : EMPTY),
      Ride: half2(wave(TRIPLET_SHUFFLE_BEATS, [102, 78])),
      "Shaker / Tamb": half2(hits([[1.0, 88], [3.0, 90]])),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        "Tom High": hits([[tri(2, 1), 94], [3.0, 104]]),
        Snare: hits([[tri(2, 2), 114], [3.0, 118]]),
        "Tom Mid": hits([[tri(3, 1), 112]]),
        "Tom Floor": hits([[tri(3, 2), 120]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 116], [tri(1, 2), 108], [tri(2, 2), 114]]),
        Crash: hits([[0.0, 112]]),
        "Snare Ghost": hits([[tri(0, 1), 36], [tri(1, 1), 40]]),
        Snare: hits([[1.0, 118], [2.0, 114], [3.0, 120], [tri(3, 2), 124]]),
        "Tom High": hits([[tri(2, 1), 98]]),
        "Tom Mid": hits([[tri(3, 1), 112]]),
        "Tom Floor": hits([[tri(3, 2), 120]]),
      },
    },
  },
  MOTOWN: {
    bpm: 124,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) => (m === 3 ? hits([[0.0, 116], [1.0, 116], [2.0, 116], [3.0, 116], [3.5, 110]]) : n(QUARTER_BEATS, 116)),
      Snare: always(hits([[1.0, 118], [3.0, 120]])),
      "Snare Ghost": (_b, m) => (m === 1 || m === 3 ? hits([[1.75, 42], [3.75, 46]]) : EMPTY),
      "Hat Closed": always(wave(EIGHTH_BEATS, [100, 78])),
      "Hat Open": always(hits([[3.5, 102]])),
      Ride: half2(wave(EIGHTH_BEATS, [102, 82])),
      "Shaker / Tamb": always(wave(EIGHTH_BEATS, [96, 76])),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.0, 116], [3.0, 118]]),
        Snare: hits([[2.0, 106], [2.5, 110], [3.0, 116], [3.5, 122], [3.75, 126]]),
        "Shaker / Tamb": hits([[2.0, 96], [2.5, 96], [3.0, 102], [3.5, 108]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 116], [1.0, 116], [2.0, 118], [3.0, 118]]),
        Snare: hits([
          [0.0, 98], [0.5, 102], [1.0, 106], [1.5, 110],
          [2.0, 114], [2.5, 116], [3.0, 120], [3.5, 124], [3.75, 127],
        ]),
        "Shaker / Tamb": hits([[0.0, 94], [1.0, 98], [2.0, 102], [3.0, 108]]),
        "Tom High": hits([[2.25, 96]]),
        "Tom Mid": hits([[2.75, 106]]),
        "Tom Floor": hits([[3.25, 116]]),
      },
    },
  },
  BOSSA: {
    bpm: 128,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: always(hits([[0.0, 96], [0.75, 82], [1.0, 94], [1.75, 82], [2.0, 96], [2.75, 82], [3.0, 94], [3.75, 84]])),
      "Sidestick / Rim": (_b, m) =>
        m === 1 || m === 3
          ? hits([[0.0, 98], [0.75, 92], [1.5, 96], [2.5, 94], [3.0, 100]])
          : hits([[0.0, 98], [0.75, 92], [1.5, 96], [2.5, 94], [3.25, 92]]),
      "Hat Closed": always(wave(EIGHTH_BEATS, [84, 66])),
      Ride: always(wave(EIGHTH_BEATS, [88, 70])),
      "Shaker / Tamb": always(wave(ALL_16_BEATS, [82, 54, 70, 50])),
    },
    bar8: {
      cutOffset: 3.0,
      roles: {
        "Sidestick / Rim": hits([[3.0, 96], [3.5, 100]]),
        "Tom High": hits([[3.25, 88]]),
        "Tom Floor": hits([[3.75, 98]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.0, 96], [3.0, 94]]),
        "Tom High": hits([[2.25, 86], [2.75, 92]]),
        "Tom Mid": hits([[2.5, 90], [3.25, 96]]),
        "Tom Floor": hits([[3.0, 98], [3.5, 102], [3.75, 106]]),
      },
    },
  },
  REGGAE: {
    bpm: 76,
    defaultSwing: "off",
    grid: "1/12",
    chokePriority: true,
    groove: {
      Kick: (_b, m) => (m === 3 ? hits([[2.0, 118], [tri(3, 2), 104]]) : hits([[2.0, 118]])),
      Snare: (_b, m) => (m === 1 || m === 3 ? hits([[2.0, 110]]) : EMPTY),
      "Sidestick / Rim": (_b, m) =>
        m === 0 || m === 2 ? hits([[2.0, 116], [tri(3, 2), 94]]) : hits([[2.0, 116]]),
      "Snare Ghost": (_b, m) =>
        m === 1 || m === 3 ? hits([[tri(1, 2), 38], [tri(3, 1), 42]]) : EMPTY,
      "Hat Closed": always(wave(TRIPLET_SHUFFLE_BEATS, [92, 68])),
      "Hat Open": (_b, m) =>
        m === 1 || m === 3 ? hits([[tri(0, 2), 94], [tri(2, 2), 96]]) : EMPTY,
      Ride: half2(n(QUARTER_BEATS, 96)),
      "Shaker / Tamb": half2(wave(TRIPLET_SHUFFLE_BEATS, [84, 62])),
    },
    bar8: {
      cutOffset: 2 + T1,
      roles: {
        "Tom High": hits([[tri(2, 1), 90], [tri(2, 2), 96]]),
        "Tom Mid": hits([[3.0, 102], [tri(3, 1), 108]]),
        "Tom Floor": hits([[tri(3, 2), 114]]),
      },
    },
    bar16: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.0, 118]]),
        "Sidestick / Rim": hits([[2.0, 116]]),
        "Snare Ghost": hits([[tri(2, 1), 42]]),
        Snare: hits([[tri(2, 2), 110], [tri(3, 1), 116]]),
        "Tom High": hits([[3.0, 102]]),
        "Tom Mid": hits([[tri(3, 2), 114]]),
        "Tom Floor": hits([[tri(3, 2), 116]]),
      },
    },
  },
  AFROBEAT: {
    bpm: 114,
    defaultSwing: "light",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 114], [1.5, 106], [2.5, 110]])
          : m === 3
            ? hits([[0.0, 114], [0.75, 102], [1.5, 106], [2.75, 108]])
            : hits([[0.0, 114], [0.75, 102], [2.0, 112], [2.75, 104]]),
      Snare: (_b, m) =>
        m === 1
          ? hits([[1.0, 112], [2.75, 110], [3.5, 116]])
          : m === 3
            ? hits([[1.0, 112], [2.5, 112], [3.5, 118]])
            : hits([[1.5, 112], [3.0, 116]]),
      "Sidestick / Rim": always(hits([[0.5, 92], [2.25, 94]])),
      "Snare Ghost": (_b, m) =>
        m === 1
          ? hits([[0.75, 38], [2.25, 42], [3.75, 44]])
          : m === 3
            ? hits([[1.25, 38], [3.25, 44]])
            : hits([[1.25, 38], [2.5, 42], [3.75, 44]]),
      "Hat Closed": always(wave([0.0, 0.25, 1.0, 1.25, 2.0, 2.25, 3.0, 3.25], [96, 68])),
      "Hat Open": always(n(OFFBEAT_BEATS, 102)),
      Ride: half2(wave([0.0, 0.75, 1.5, 2.0, 2.75, 3.5], [100, 86])),
      "Shaker / Tamb": always(wave(ALL_16_BEATS, [88, 58, 76, 54])),
    },
    bar8: {
      cutOffset: null,
      roles: {
        "Tom High": hits([[1.75, 94], [3.0, 104]]),
        "Tom Floor": hits([[2.0, 106], [3.75, 118]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 114], [0.75, 104], [2.0, 112], [3.25, 114]]),
        "Shaker / Tamb": hits([[0.0, 88], [0.5, 78], [1.0, 88], [1.5, 78]]),
        "Snare Ghost": hits([[1.25, 42]]),
        Snare: hits([[1.5, 112], [2.75, 116], [3.5, 122]]),
        "Tom High": hits([[1.75, 94], [2.25, 100]]),
        "Tom Mid": hits([[2.5, 106], [3.0, 112]]),
        "Tom Floor": hits([[3.75, 120]]),
      },
    },
  },
  SAMBA: {
    bpm: 112,
    defaultSwing: "off",
    grid: "1/16",
    chokePriority: true,
    groove: {
      Kick: always(hits([[0.0, 112], [0.75, 94], [1.0, 110], [1.75, 94], [2.0, 112], [2.75, 94], [3.0, 110], [3.75, 96]])),
      Snare: (_b, m) =>
        m === 1 || m === 3
          ? hits([[0.5, 98], [1.25, 104], [1.75, 98], [2.5, 106], [3.25, 104]])
          : hits([[0.0, 104], [0.5, 96], [1.25, 102], [1.75, 96], [2.25, 104], [3.0, 108], [3.5, 100]]),
      "Sidestick / Rim": always(hits([[0.75, 90], [2.75, 92]])),
      "Snare Ghost": always(hits([[0.25, 36], [1.5, 40], [2.0, 38], [3.75, 42]])),
      "Hat Closed": always(
        wave([0.0, 0.5, 0.75, 1.0, 1.5, 1.75, 2.0, 2.5, 2.75, 3.0, 3.5, 3.75], [94, 72, 66]),
      ),
      "Hat Open": always(hits([[0.5, 96], [2.5, 98]])),
      Ride: half2(wave([0.0, 0.75, 1.5, 2.0, 2.75, 3.5], [102, 86])),
      "Shaker / Tamb": always(wave(ALL_16_BEATS, [90, 58, 78, 54])),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.0, 112], [3.0, 112]]),
        "Tom High": hits([[2.0, 94], [2.25, 98], [2.75, 104]]),
        "Tom Mid": hits([[2.5, 102], [3.25, 110]]),
        "Tom Floor": hits([[3.0, 112], [3.5, 118]]),
        Snare: hits([[3.75, 122]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 114], [0.75, 98], [1.0, 112], [2.0, 114], [3.0, 114]]),
        Ride: hits([[0.0, 100], [0.75, 92], [1.5, 98], [2.0, 102], [2.75, 106], [3.5, 114]]),
        Snare: hits([[0.5, 104], [1.5, 108], [2.5, 114], [3.5, 120], [3.75, 126]]),
        "Tom High": hits([[1.75, 96], [2.25, 102], [2.75, 108]]),
        "Tom Mid": hits([[2.0, 104], [3.0, 112]]),
        "Tom Floor": hits([[3.25, 118]]),
      },
    },
  },
  GOSPEL: {
    bpm: 108,
    defaultSwing: "off",
    grid: "1/32",
    chokePriority: true,
    groove: {
      Kick: (_b, m) =>
        m === 1
          ? hits([[0.0, 118], [0.25, 106], [1.5, 110], [2.5, 116], [3.5, 114]])
          : m === 3
            ? hits([[0.0, 118], [0.75, 106], [2.25, 112], [2.5, 116]])
            : hits([[0.0, 118], [0.75, 106], [1.75, 110], [2.5, 116]]),
      Snare: always(hits([[1.0, 120], [3.0, 122]])),
      "Snare Ghost": (_b, m) =>
        m === 1
          ? hits([[0.75, 38], [1.75, 42], [2.25, 42], [3.25, 46]])
          : m === 3
            ? hits([[1.5, 40], [1.75, 44], [3.5, 48]])
            : hits([[0.5, 38], [1.5, 40], [2.25, 42], [3.5, 44], [3.75, 48]]),
      "Hat Closed": always(wave(ALL_16_BEATS, [100, 66, 86, 62])),
      "Hat Open": always(hits([[1.5, 102], [3.5, 106]])),
      Ride: half2(wave(EIGHTH_BEATS, [102, 82])),
      "Shaker / Tamb": half2(wave(EIGHTH_BEATS, [90, 70])),
    },
    bar8: {
      cutOffset: 2.0,
      roles: {
        Kick: hits([[2.0, 116], [2.5, 116], [3.0, 118], [3.5, 120]]),
        Crash: hits([[2.0, 112], [3.5, 118]]),
        "Tom High": hits([[2.125, 94], [2.75, 104]]),
        Snare: hits([[2.25, 114], [3.25, 120]]),
        "Tom Mid": hits([[2.875, 106], [3.375, 112]]),
        "Tom Floor": hits([[3.625, 118], [3.75, 126]]),
      },
    },
    bar16: {
      cutOffset: 0.0,
      roles: {
        Kick: hits([[0.0, 118], [0.75, 114], [1.5, 116], [2.25, 118], [3.0, 120], [3.625, 122]]),
        Crash: hits([[0.0, 114], [2.0, 116]]),
        "Snare Ghost": hits([[0.25, 44], [1.75, 48]]),
        Snare: hits([[0.5, 114], [1.25, 116], [2.0, 120], [2.75, 122], [3.5, 126]]),
        "Tom High": hits([[0.875, 94], [1.0, 102], [2.375, 104], [2.5, 110]]),
        "Tom Mid": hits([[1.125, 100], [2.625, 108], [3.125, 112], [3.25, 116]]),
        "Tom Floor": hits([[1.625, 112], [3.375, 118], [3.75, 127]]),
      },
    },
  },
};
