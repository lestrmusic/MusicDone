import type {
  Device,
  DeviceParameter,
  ExtensionContext,
  MidiTrack,
} from "@ableton-extensions/sdk";
import type { DrumTargetPlan } from "./modules/drumsModule";
import {
  CLIP_PALETTE_COLORS,
  type MusicDoneConfig,
  type SelectionContextInfo,
} from "./types";

let loggedCompressorSchema = false;

function clampParam(param: DeviceParameter<"1.0.0">, val: number): number {
  return Math.max(param.min, Math.min(param.max, val));
}

function isSidechainOnParam(name: string): boolean {
  const lower = name.trim().toLowerCase();
  return (
    /^(s\/c\s*on|sidechain\s*on|external)$/i.test(lower) ||
    lower.includes("s/c on")
  );
}

async function isSidechainEnabledOnCompressor(
  device: Device<"1.0.0">,
): Promise<boolean> {
  if (!device.name.toLowerCase().includes("compressor")) return false;
  const scOnParam = device.parameters.find((p) => isSidechainOnParam(p.name));
  if (!scOnParam) return false;
  try {
    return (await scOnParam.getValue()) >= 0.5;
  } catch {
    return false;
  }
}

async function countExistingSidechainCompressors(
  track: MidiTrack<"1.0.0">,
): Promise<number> {
  let count = 0;
  for (const dev of track.devices) {
    if (await isSidechainEnabledOnCompressor(dev)) {
      count++;
    }
  }
  return count;
}

async function configureSidechainCompressor(
  device: Device<"1.0.0">,
): Promise<void> {
  const params = device.parameters;
  if (!loggedCompressorSchema) {
    loggedCompressorSchema = true;
    console.log(
      "MusicDone Compressor params:",
      params.map((p) => `${p.name}[${p.min}..${p.max},def=${p.defaultValue}]`).join(", "),
    );
  }

  const tasks: Array<Promise<void>> = [];
  for (const param of params) {
    const lower = param.name.trim().toLowerCase();
    let target: number | null = null;

    if (isSidechainOnParam(lower)) {
      target = param.max;
    } else if (lower === "s/c eq on" || lower === "sidechain eq on") {
      target = param.min;
    } else if (lower === "s/c mix" || lower === "sidechain mix") {
      target = param.max;
    } else if (lower === "s/c gain" || lower === "sidechain gain") {
      target =
        param.min < 0 && param.max > 0
          ? 1.0
          : Math.min(param.max, param.defaultValue + 0.02);
    } else if (lower === "ratio") {
      target = param.max;
    } else if (lower === "attack") {
      target =
        param.max > 10
          ? 0.05
          : param.min + (param.max - param.min) * 0.015;
    } else if (lower === "release") {
      target =
        param.max > 100
          ? 21.5
          : param.min + (param.max - param.min) * 0.15;
    } else if (lower === "threshold") {
      target =
        param.min < -20
          ? -15.1
          : param.min + (param.max - param.min) * 0.748;
    } else if (lower === "knee") {
      target = param.min;
    } else if (lower === "lookahead") {
      target = param.max;
    } else if (lower === "env mode" || lower === "envelope mode") {
      target = param.min;
    } else if (lower === "model") {
      target = param.min;
    } else if (lower === "makeup") {
      target = param.min;
    } else if (lower === "dry/wet") {
      target = param.max;
    }

    if (target !== null) {
      tasks.push(param.setValue(clampParam(param, target)));
    }
  }

  if (tasks.length > 0) {
    await Promise.allSettled(tasks);
  }
}

async function applySidechainCompressors(
  context: ExtensionContext<"1.0.0">,
  plans: DrumTargetPlan[],
  resolvedTracks: Array<MidiTrack<"1.0.0">>,
): Promise<void> {
  const insertions: Array<{ track: MidiTrack<"1.0.0">; index: number }> = [];

  for (let i = 0; i < plans.length; i++) {
    const plan = plans[i]!;
    if (plan.sidechainCompressorCount <= 0) continue;
    const track = resolvedTracks[i]!;
    const existing = await countExistingSidechainCompressors(track);
    const needed = Math.max(0, plan.sidechainCompressorCount - existing);
    for (let k = 0; k < needed; k++) {
      insertions.push({ track, index: track.devices.length + k });
    }
  }

  if (insertions.length === 0) return;

  const insertResults = await context.withinTransaction(() =>
    Promise.allSettled(
      insertions.map(({ track, index }) => track.insertDevice("Compressor", index)),
    ),
  );

  const createdDevices: Array<Device<"1.0.0">> = [];
  for (let i = 0; i < insertResults.length; i++) {
    const res = insertResults[i]!;
    if (res.status === "fulfilled") {
      createdDevices.push(res.value);
    } else {
      console.warn(
        `MusicDone: failed to insert Compressor on "${insertions[i]!.track.name}":`,
        res.reason,
      );
    }
  }

  if (createdDevices.length > 0) {
    await Promise.allSettled(
      createdDevices.map((dev) => configureSidechainCompressor(dev)),
    );
  }
}

async function rollbackCreatedTracks(
  context: ExtensionContext<"1.0.0">,
  tracks: Array<MidiTrack<"1.0.0">>,
): Promise<void> {
  if (tracks.length === 0) return;
  const song = context.application.song;
  await context.withinTransaction(() =>
    Promise.allSettled(tracks.map((tr) => song.deleteTrack(tr))),
  );
}

function logSimplerResults(
  tracks: Array<MidiTrack<"1.0.0">>,
  results: PromiseSettledResult<unknown>[],
): void {
  for (let i = 0; i < results.length; i++) {
    const res = results[i]!;
    if (res.status === "rejected") {
      console.warn(
        `MusicDone: failed to insert Simpler on "${tracks[i]!.name}":`,
        res.reason,
      );
    }
  }
}

export async function writeDrumsToLive(
  context: ExtensionContext<"1.0.0">,
  ctxInfo: SelectionContextInfo,
  config: MusicDoneConfig,
  plans: DrumTargetPlan[],
): Promise<void> {
  const song = context.application.song;
  const startBeat = ctxInfo.startBeat;
  const duration = ctxInfo.durationBeats;
  const endBeat = startBeat + duration;
  const batchColor =
    CLIP_PALETTE_COLORS[Math.floor(Math.random() * CLIP_PALETTE_COLORS.length)]!;

  await context.ui.withinProgressDialog(
    `MusicDone: ${config.style} (${ctxInfo.barCount} bars)`,
    { progress: 0 },
    async (update, abortSignal) => {
      const safeUpdate = async (msg: string, progress: number): Promise<void> => {
        if (abortSignal.aborted) return;
        try {
          await update(msg, progress);
        } catch {
          // Ignore progress UI errors if not aborted
        }
      };

      if (abortSignal.aborted) return;

      if (ctxInfo.targetView === "session") {
        await safeUpdate(`Preparing ${plans.length} Session MIDI track(s)…`, 25);

        // Batch A: Create new MIDI tracks or clear target ClipSlot
        const resolvedTracks: Array<MidiTrack<"1.0.0">> = await context.withinTransaction(() =>
          Promise.all(
            plans.map((plan) => {
              if (plan.track) {
                const slotIdx = Math.min(
                  ctxInfo.sessionSceneIndex,
                  Math.max(0, plan.track.clipSlots.length - 1),
                );
                const slot = plan.track.clipSlots[slotIdx];
                if (slot?.clip) {
                  return slot.deleteClip().then(() => plan.track!);
                }
                return Promise.resolve(plan.track);
              }
              return song.createMidiTrack();
            }),
          ),
        );

        if (abortSignal.aborted && config.trackMode === "create") {
          await rollbackCreatedTracks(context, resolvedTracks);
          return;
        }

        await safeUpdate("Creating Session MIDI clips…", 55);

        // Batch B: Create Session clips in one transaction
        const sessionClips = await context.withinTransaction(() =>
          Promise.all(
            resolvedTracks.map((track) => {
              const slotIdx = Math.min(
                ctxInfo.sessionSceneIndex,
                Math.max(0, track.clipSlots.length - 1),
              );
              const slot = track.clipSlots[slotIdx]!;
              return slot.createMidiClip(duration);
            }),
          ),
        );

        await safeUpdate("Writing Session MIDI notes…", 80);

        // Batch C: names, colors, looping, notes, and always-on Simpler on empty tracks
        const emptyTracks = resolvedTracks.filter((tr) => tr.devices.length === 0);
        const simplerPromise = context.withinTransaction(() => {
          for (let i = 0; i < plans.length; i++) {
            const plan = plans[i]!;
            const track = resolvedTracks[i]!;
            const clip = sessionClips[i]!;
            if (plan.track === null) {
              track.name = plan.trackName;
            }
            clip.name = `${plan.role} (${config.style})`;
            clip.color = batchColor;
            clip.looping = true;
            clip.notes = plan.mainNotes;
          }
          return emptyTracks.length > 0
            ? Promise.allSettled(emptyTracks.map((tr) => tr.insertDevice("Simpler", 0)))
            : null;
        });

        if (simplerPromise) {
          logSimplerResults(emptyTracks, await simplerPromise);
        }

        if (plans.some((p) => p.sidechainCompressorCount > 0)) {
          await safeUpdate("Configuring Sidechain Compressors…", 92);
          await applySidechainCompressors(context, plans, resolvedTracks);
        }

        await safeUpdate("Done", 100);
        return;
      }

      // Arrangement View path
      await safeUpdate(`Preparing ${plans.length} MIDI track(s)…`, 25);

      // Batch A: Create new MIDI tracks or clear target range on selected tracks
      const resolvedTracks: Array<MidiTrack<"1.0.0">> = await context.withinTransaction(() =>
        Promise.all(
          plans.map((plan) => {
            if (plan.track) {
              return plan.track
                .clearClipsInRange(startBeat, endBeat)
                .then(() => plan.track!);
            }
            return song.createMidiTrack();
          }),
        ),
      );

      if (abortSignal.aborted && config.trackMode === "create") {
        await rollbackCreatedTracks(context, resolvedTracks);
        return;
      }

      await safeUpdate("Creating MIDI clips…", 55);

      // Batch B: Create all main clips
      const mainClips = await context.withinTransaction(() =>
        Promise.all(
          resolvedTracks.map((track) => track.createMidiClip(startBeat, duration)),
        ),
      );

      await safeUpdate("Writing MIDI notes…", 80);

      // Batch C: track names, clip metadata, notes, and always-on Simpler on empty tracks
      const emptyTracks = resolvedTracks.filter((tr) => tr.devices.length === 0);
      const simplerPromise = context.withinTransaction(() => {
        for (let i = 0; i < plans.length; i++) {
          const plan = plans[i]!;
          const track = resolvedTracks[i]!;
          const mainClip = mainClips[i]!;

          if (plan.track === null) {
            track.name = plan.trackName;
          }

          mainClip.name = `${plan.role} (${config.style})`;
          mainClip.color = batchColor;
          mainClip.notes = plan.mainNotes;
        }

        return emptyTracks.length > 0
          ? Promise.allSettled(emptyTracks.map((tr) => tr.insertDevice("Simpler", 0)))
          : null;
      });

      if (simplerPromise) {
        logSimplerResults(emptyTracks, await simplerPromise);
      }

      if (plans.some((p) => p.sidechainCompressorCount > 0)) {
        await safeUpdate("Configuring Sidechain Compressors…", 92);
        await applySidechainCompressors(context, plans, resolvedTracks);
      }

      await safeUpdate("Done", 100);
    },
  );
}
