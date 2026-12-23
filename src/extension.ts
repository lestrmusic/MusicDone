import {
  ClipSlot,
  DataModelObject,
  initialize,
  MidiClip,
  MidiTrack,
  Scene,
  type ActivationContext,
  type ArrangementSelection,
  type ClipSlotSelection,
  type ContextMenuScope,
  type ExtensionContext,
  type Handle,
} from "@ableton-extensions/sdk";
import { writeDrumsToLive } from "./liveWriter";
import { buildDrumsGenerationPlan } from "./modules/drumsModule";
import { getDrumGenreDef } from "./patterns";
import {
  detectDrumRoleFromText,
  loadPersistentPrefs,
  loadRamSession,
  lookupRememberedTrackRole,
  savePersistentPrefs,
  saveRamSession,
} from "./storage";
import {
  BASE_PATTERN_BARS,
  BEATS_PER_BAR,
  DIALOG_HEIGHT,
  DIALOG_WIDTH,
  DRUM_GENRE_DEFINITIONS,
  EPS,
  ROLE_NOT_USING,
  type DrumGenreId,
  type DrumRole,
  type DrumRoleAssignment,
  type SelectedMidiTrackInfo,
  type SelectionContextInfo,
  type TargetView,
} from "./types";
import { parseDialogConfig, prepareDialogUrl, showErrorDialog } from "./ui";

let isCommandRunning = false;

function isArrangementSelection(arg: unknown): arg is ArrangementSelection {
  return (
    Boolean(arg) &&
    typeof arg === "object" &&
    "selected_lanes" in (arg as Record<string, unknown>) &&
    Array.isArray((arg as ArrangementSelection).selected_lanes)
  );
}

function isClipSlotSelection(arg: unknown): arg is ClipSlotSelection {
  return (
    Boolean(arg) &&
    typeof arg === "object" &&
    "selected_clip_slots" in (arg as Record<string, unknown>) &&
    Array.isArray((arg as ClipSlotSelection).selected_clip_slots)
  );
}

function extractMidiTrackFromObject(
  obj: DataModelObject<"1.0.0"> | null,
): MidiTrack<"1.0.0"> | null {
  let cur: DataModelObject<"1.0.0"> | null = obj;
  for (let hop = 0; cur && hop < 8; hop++) {
    if (cur instanceof MidiTrack) return cur;
    cur = "parent" in cur ? (cur as { parent: DataModelObject<"1.0.0"> | null }).parent : null;
  }
  return null;
}

function resolveSelectedMidiTracks(
  context: ExtensionContext<"1.0.0">,
  arg: unknown,
  activeGenreRoles: readonly DrumRole[],
): {
  tracks: SelectedMidiTrackInfo[];
  suggestedAssignmentsByGenre: Record<DrumGenreId, DrumRoleAssignment[]>;
} {
  const ram = loadRamSession();
  const trackSet = new Set<MidiTrack<"1.0.0">>();

  if (isArrangementSelection(arg)) {
    for (const handle of arg.selected_lanes) {
      try {
        const obj = context.getObjectFromHandle(handle, DataModelObject);
        const tr = extractMidiTrackFromObject(obj);
        if (tr) trackSet.add(tr);
      } catch {
        // Ignore non-MIDI lanes
      }
    }
  } else if (isClipSlotSelection(arg)) {
    for (const handle of arg.selected_clip_slots) {
      try {
        const obj = context.getObjectFromHandle(handle, DataModelObject);
        const tr = extractMidiTrackFromObject(obj);
        if (tr) trackSet.add(tr);
      } catch {
        // Ignore
      }
    }
  } else if (arg && typeof arg === "object" && "id" in (arg as Record<string, unknown>)) {
    try {
      const obj = context.getObjectFromHandle(arg as Handle, DataModelObject);
      const tr = extractMidiTrackFromObject(obj);
      if (tr) trackSet.add(tr);
    } catch {
      // Ignore
    }
  }

  const ordered = context.application.song.tracks.filter(
    (t): t is MidiTrack<"1.0.0"> => t instanceof MidiTrack && trackSet.has(t),
  );

  const suggestedAssignmentsByGenre = {} as Record<DrumGenreId, DrumRoleAssignment[]>;
  for (const genreDef of DRUM_GENRE_DEFINITIONS) {
    const used = new Set<DrumRole>();
    suggestedAssignmentsByGenre[genreDef.id] = ordered.map((track) => {
      const remembered = lookupRememberedTrackRole(ram, track.name, genreDef.roles);
      if (remembered !== null && (remembered === ROLE_NOT_USING || !used.has(remembered))) {
        if (remembered !== ROLE_NOT_USING) used.add(remembered);
        return remembered;
      }
      return detectDrumRoleFromText(track.name, used, genreDef.roles);
    });
  }

  const usedActive = new Set<DrumRole>();
  const tracks: SelectedMidiTrackInfo[] = ordered.map((track, index) => {
    const remembered = lookupRememberedTrackRole(ram, track.name, activeGenreRoles);
    let suggestedRole: DrumRoleAssignment;
    if (remembered !== null && (remembered === ROLE_NOT_USING || !usedActive.has(remembered))) {
      if (remembered !== ROLE_NOT_USING) usedActive.add(remembered);
      suggestedRole = remembered;
    } else {
      suggestedRole = detectDrumRoleFromText(track.name, usedActive, activeGenreRoles);
    }

    return {
      index,
      track,
      trackName: track.name,
      hasDevices: track.devices.length > 0,
      suggestedRole,
    };
  });

  return { tracks, suggestedAssignmentsByGenre };
}

export function collectContextInfo(
  context: ExtensionContext<"1.0.0">,
  arg: unknown,
  activeGenreRoles: readonly DrumRole[],
): SelectionContextInfo {
  const song = context.application.song;
  let startBeat = 0;
  let endBeat = BASE_PATTERN_BARS * BEATS_PER_BAR;
  let hasExplicitTimeSelection = false;
  let targetView: TargetView = "arrangement";
  let sessionSceneIndex = 0;

  if (isArrangementSelection(arg)) {
    const selLen = arg.time_selection_end - arg.time_selection_start;
    if (selLen >= BEATS_PER_BAR - EPS) {
      startBeat = Math.max(0, arg.time_selection_start);
      endBeat = arg.time_selection_end;
      hasExplicitTimeSelection = true;
    } else if (selLen > EPS) {
      startBeat = Math.max(0, arg.time_selection_start);
      endBeat = startBeat + BEATS_PER_BAR;
      hasExplicitTimeSelection = true;
    }
  } else if (isClipSlotSelection(arg)) {
    targetView = "session";
    const firstHandle = arg.selected_clip_slots[0];
    if (firstHandle) {
      try {
        const slotObj = context.getObjectFromHandle(firstHandle, DataModelObject);
        if (slotObj instanceof ClipSlot && slotObj.parent instanceof MidiTrack) {
          const idx = slotObj.parent.clipSlots.indexOf(slotObj);
          if (idx >= 0) sessionSceneIndex = idx;
        }
      } catch {
        // Ignore
      }
    }
  } else if (arg && typeof arg === "object" && "id" in (arg as Record<string, unknown>)) {
    try {
      const obj = context.getObjectFromHandle(arg as Handle, DataModelObject);
      if (obj instanceof Scene) {
        targetView = "session";
        const idx = song.scenes.indexOf(obj);
        if (idx >= 0) sessionSceneIndex = idx;
      } else if (obj instanceof ClipSlot) {
        targetView = "session";
        const parentTrack = extractMidiTrackFromObject(obj);
        if (parentTrack) {
          const idx = parentTrack.clipSlots.indexOf(obj);
          if (idx >= 0) sessionSceneIndex = idx;
        }
      } else if (obj instanceof MidiClip && obj.parent instanceof ClipSlot) {
        targetView = "session";
        const parentTrack = extractMidiTrackFromObject(obj);
        if (parentTrack) {
          const idx = parentTrack.clipSlots.indexOf(obj.parent);
          if (idx >= 0) sessionSceneIndex = idx;
        }
      } else if (obj instanceof MidiClip && obj.duration > EPS) {
        startBeat = Math.max(0, obj.startTime);
        endBeat = Math.max(startBeat + BEATS_PER_BAR, obj.endTime);
        hasExplicitTimeSelection = true;
      }
    } catch {
      // Ignore
    }
  }

  const durationBeats = Math.max(BEATS_PER_BAR, endBeat - startBeat);
  const startBar = Math.floor(startBeat / BEATS_PER_BAR) + 1;
  const barCount = Math.max(1, Math.ceil((durationBeats - EPS) / BEATS_PER_BAR));
  const endBar = startBar + barCount - 1;

  const refScene =
    targetView === "session"
      ? (song.scenes[sessionSceneIndex] ?? song.scenes[0])
      : song.scenes[0];
  const rawNum = refScene?.signatureNumerator ?? 4;
  const rawDen = refScene?.signatureDenominator ?? 4;
  const timeSignatureNumerator = rawNum > 0 && rawDen > 0 ? rawNum : 4;
  const timeSignatureDenominator = rawNum > 0 && rawDen > 0 ? rawDen : 4;

  const { tracks, suggestedAssignmentsByGenre } = resolveSelectedMidiTracks(
    context,
    arg,
    activeGenreRoles,
  );

  return {
    tempo: song.tempo,
    liveScaleMode: song.scaleMode,
    liveRootNote: song.rootNote,
    liveScaleName: song.scaleName,
    targetView,
    sessionSceneIndex,
    timeSignatureNumerator,
    timeSignatureDenominator,
    hasExplicitTimeSelection,
    startBeat,
    endBeat,
    durationBeats,
    startBar,
    endBar,
    barCount,
    selectedTracks: tracks,
    suggestedAssignmentsByGenre,
  };
}

export function activate(activation: ActivationContext): void {
  const context = initialize(activation, "1.0.0");

  context.commands.registerCommand("musicdone.openDialog", (arg: unknown) => {
    if (isCommandRunning) return;
    isCommandRunning = true;

    void (async () => {
      try {
        const prefs = await loadPersistentPrefs(context.environment.storageDirectory);
        const ram = loadRamSession();
        const genreDef = getDrumGenreDef(prefs.genreId);
        const ctxInfo = collectContextInfo(context, arg, genreDef.roles);

        const { url, cleanup } = await prepareDialogUrl(
          ctxInfo,
          prefs,
          ram,
          context.environment.tempDirectory,
        );
        let result: string;
        try {
          result = await context.ui.showModalDialog(
            url,
            DIALOG_WIDTH,
            DIALOG_HEIGHT,
          );
        } catch {
          return;
        } finally {
          await cleanup();
        }

        const config = parseDialogConfig(result, ctxInfo.selectedTracks.length);
        if (!config) return;

        await savePersistentPrefs(
          {
            schemaVersion: 1,
            activeTab: config.activeTab,
            genreId: config.genreId,
            style: config.style,
            swing: config.swing,
            trackMode: config.trackMode,
            sidechainFromKick: config.sidechainFromKick,
            sidechainFromSnare: config.sidechainFromSnare,
            songBars: config.songBars,
          },
          context.environment.storageDirectory,
        );

        saveRamSession(
          config,
          ctxInfo.selectedTracks,
          getDrumGenreDef(config.genreId).roles,
        );

        if (config.activeTab === "DRUMS") {
          const { plans } = buildDrumsGenerationPlan(ctxInfo, config);
          if (plans.length === 0) {
            await showErrorDialog(
              context,
              `No MIDI notes generated for ${config.style} with the selected roles.`,
            );
            return;
          }
          await writeDrumsToLive(context, ctxInfo, config, plans);
        }
      } catch (e) {
        console.error("MusicDone error:", e);
        const msg = e instanceof Error ? e.message : String(e);
        await showErrorDialog(context, msg);
      } finally {
        isCommandRunning = false;
      }
    })();
  });

  const scopes: Array<ContextMenuScope<"1.0.0">> = [
    "MidiTrack.ArrangementSelection",
    "AudioTrack.ArrangementSelection",
    "MidiTrack",
    "AudioTrack",
    "MidiClip",
    "ClipSlotSelection",
    "ClipSlot",
    "Scene",
  ];

  for (const scope of scopes) {
    void context.ui
      .registerContextMenuAction(scope, "Go!", "musicdone.openDialog")
      .catch((e) => console.error(`MusicDone menu registration error (${scope}):`, e));
  }
}
