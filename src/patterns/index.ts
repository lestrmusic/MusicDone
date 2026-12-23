import { DRUM_GENRE_DEFINITIONS, type DrumGenreDefinition, type DrumGenreId, type DrumStyleDef } from "../types";
import { AFRO_PATTERNS } from "./afro";
import { DNB_PATTERNS } from "./dnb";
import { EDM_PATTERNS } from "./edm";
import { HOUSE_PATTERNS } from "./house";
import { LIVE_PATTERNS } from "./live";
import { OTHER_PATTERNS } from "./other";
import { POP_PATTERNS } from "./pop";
import { RAP_PATTERNS } from "./rap";
import { ROCK_PATTERNS } from "./rock";

export const DRUM_PATTERNS_BY_GENRE: Record<DrumGenreId, Record<string, DrumStyleDef>> = {
  DNB: DNB_PATTERNS,
  HOUSE: HOUSE_PATTERNS,
  OTHER: OTHER_PATTERNS,
  POP: POP_PATTERNS,
  EDM: EDM_PATTERNS,
  ROCK: ROCK_PATTERNS,
  RAP: RAP_PATTERNS,
  LIVE: LIVE_PATTERNS,
  AFRO: AFRO_PATTERNS,
};

export function getDrumGenreDef(genreId: DrumGenreId): DrumGenreDefinition {
  return DRUM_GENRE_DEFINITIONS.find((g) => g.id === genreId) ?? DRUM_GENRE_DEFINITIONS[0]!;
}

export function getDrumStyleDef(genreId: DrumGenreId, style: string): DrumStyleDef {
  const genreMap = DRUM_PATTERNS_BY_GENRE[genreId];
  const fallbackName = getDrumGenreDef(genreId).styles[0]!;
  return genreMap[style] ?? genreMap[fallbackName]!;
}
