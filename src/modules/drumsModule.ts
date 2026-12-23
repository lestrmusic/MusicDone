import type { MidiTrack, NoteDescription } from "@ableton-extensions/sdk";
import { generateDrumTracksMidi, getActiveRolesForStyle } from "../drumsEngine";
import { getDrumGenreDef, getDrumStyleDef } from "../patterns";
import {
  ROLE_NOT_USING,
  type DrumRole,
  type MusicDoneConfig,
  type SelectionContextInfo,
} from "../types";

export interface DrumTargetPlan {
  role: DrumRole;
  track: MidiTrack<"1.0.0"> | null;
  trackName: string;
  mainNotes: NoteDescription[];
  sidechainCompressorCount: number;
}

export function buildDrumsGenerationPlan(
  ctxInfo: SelectionContextInfo,
  config: MusicDoneConfig,
): { plans: DrumTargetPlan[] } {
  const genreDef = getDrumGenreDef(config.genreId);
  const styleDef = getDrumStyleDef(config.genreId, config.style);
  const styleActiveRoles = getActiveRolesForStyle(styleDef, genreDef);

  const activeRoles: DrumRole[] =
    config.trackMode === "create"
      ? config.enabledRoles.filter((r) => styleActiveRoles.includes(r))
      : Array.from(
          new Set(
            config.selectedAssignments.filter(
              (r): r is DrumRole => r !== ROLE_NOT_USING && genreDef.roles.includes(r),
            ),
          ),
        );

  if (activeRoles.length === 0) {
    return { plans: [] };
  }

  const mainByRole = generateDrumTracksMidi(styleDef, genreDef, {
    clipDurationBeats: ctxInfo.durationBeats,
    swing: config.swing,
    variationSeed: config.variationSeed,
    activeRoles,
  });

  const scSourcesCount =
    (config.sidechainFromKick ? 1 : 0) +
    (genreDef.sidechainFromSnare && config.sidechainFromSnare ? 1 : 0);

  const getScCount = (role: DrumRole): number =>
    scSourcesCount > 0 && config.sidechainTargets.includes(role) ? scSourcesCount : 0;

  const plans: DrumTargetPlan[] = [];
  if (config.trackMode === "create") {
    for (const role of activeRoles) {
      const mainNotes = mainByRole[role] ?? [];
      if (mainNotes.length === 0) continue;
      plans.push({
        role,
        track: null,
        trackName: `${role} - ${config.style}`,
        mainNotes,
        sidechainCompressorCount: getScCount(role),
      });
    }
  } else {
    for (let i = 0; i < ctxInfo.selectedTracks.length; i++) {
      const tr = ctxInfo.selectedTracks[i]!;
      const role = config.selectedAssignments[i];
      if (!role || role === ROLE_NOT_USING || !genreDef.roles.includes(role)) continue;
      const mainNotes = mainByRole[role] ?? [];
      if (mainNotes.length === 0) continue;
      plans.push({
        role,
        track: tr.track,
        trackName: `${role} - ${config.style}`,
        mainNotes,
        sidechainCompressorCount: getScCount(role),
      });
    }
  }

  return { plans };
}
