import * as crypto from "node:crypto";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import { pathToFileURL } from "node:url";
import type { ExtensionContext } from "@ableton-extensions/sdk";
import { getActiveRolesForStyle } from "./drumsEngine";
import { DRUM_PATTERNS_BY_GENRE, getDrumGenreDef } from "./patterns";
import {
  normalizeDrumRole,
  normalizeGenreId,
  normalizeModeTab,
  normalizeStyleForGenre,
  normalizeSwing,
  normalizeTrackMode,
} from "./storage";
import {
  DRUM_GENRE_DEFINITIONS,
  ERROR_DIALOG_HEIGHT,
  ERROR_DIALOG_WIDTH,
  NOTE_NAMES,
  ROLE_NOT_USING,
  SCALE_PRESETS,
  type DrumRole,
  type DrumRoleAssignment,
  type MusicDoneConfig,
  type PersistentPrefs,
  type SelectionContextInfo,
  type SessionRamState,
  type SongLengthBars,
} from "./types";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

type StyleMetaEntry = {
  name: string;
  bpm: number;
  defaultSwing: string;
  grid: string;
  activeRoles: DrumRole[];
};

let cachedStyleMetaByGenre: Record<string, StyleMetaEntry[]> | null = null;

function getStyleMetaByGenre(): Record<string, StyleMetaEntry[]> {
  if (cachedStyleMetaByGenre) return cachedStyleMetaByGenre;
  const mapByGenre: Record<string, StyleMetaEntry[]> = {};
  for (const g of DRUM_GENRE_DEFINITIONS) {
    const map = DRUM_PATTERNS_BY_GENRE[g.id];
    mapByGenre[g.id] = g.styles.map((st) => {
      const def = map[st]!;
      return {
        name: st,
        bpm: def.bpm,
        defaultSwing: def.defaultSwing,
        grid: def.grid,
        activeRoles: getActiveRolesForStyle(def, g),
      };
    });
  }
  cachedStyleMetaByGenre = mapByGenre;
  return cachedStyleMetaByGenre;
}

export function buildDialogHtml(
  ctxInfo: SelectionContextInfo,
  prefs: PersistentPrefs,
  ram: SessionRamState,
): string {
  const genreDef = getDrumGenreDef(prefs.genreId);
  const styleMetaByGenre = getStyleMetaByGenre();
  const nonce = crypto.randomBytes(16).toString("base64");

  const isSession = ctxInfo.targetView === "session";
  const timelineBadgeText = isSession
    ? "TARGET: SESSION VIEW!"
    : ctxInfo.hasExplicitTimeSelection
      ? `Arrangement Selection: Bars ${ctxInfo.startBar}–${ctxInfo.endBar} (${ctxInfo.barCount} bars)`
      : `Arrangement Default: Bars 1–16 (16 bars)`;

  const isNonFourFour =
    ctxInfo.timeSignatureNumerator !== 4 || ctxInfo.timeSignatureDenominator !== 4;
  const timeSigWarningHtml = isNonFourFour
    ? ` <span style="color:#e3c256;font-weight:600;">· Time signature is ${ctxInfo.timeSignatureNumerator}/${ctxInfo.timeSignatureDenominator} — patterns are designed for 4/4</span>`
    : "";

  const liveScaleLabel = ctxInfo.liveScaleMode
    ? `${NOTE_NAMES[ctxInfo.liveRootNote % 12] ?? "C"} ${ctxInfo.liveScaleName} (Live)`
    : "Live Scale OFF";

  const rootOptionsHtml = NOTE_NAMES.map(
    (name, idx) =>
      `<option value="${idx}"${idx === ram.manualRootNote ? " selected" : ""}>${escapeHtml(name)}</option>`,
  ).join("");

  const scaleOptionsHtml = SCALE_PRESETS.map(
    (sc) =>
      `<option value="${escapeHtml(sc)}"${sc === ram.manualScaleName ? " selected" : ""}>${escapeHtml(sc)}</option>`,
  ).join("");

  const genreTabsHtml = DRUM_GENRE_DEFINITIONS.map(
    (g) =>
      `<button type="button" class="genre-tab${g.id === genreDef.id ? " active" : ""}" data-genre="${escapeHtml(g.id)}">${escapeHtml(g.label)}</button>`,
  ).join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; img-src data:;" />
<title>MusicDone</title>
<style>
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    user-select: none;
    -webkit-user-select: none;
  }

  html, body {
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: #2c353c;
    color: #e6edf2;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 13px;
  }

  .app {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .topbar {
    height: 42px;
    background: #232b31;
    border-bottom: 1px solid #3b464f;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px;
    flex-shrink: 0;
  }

  .topbar-title {
    font-size: 19px;
    font-weight: 700;
    letter-spacing: 0.45px;
    color: #ecf2f6;
  }

  .topbar-title span {
    color: #b18cff;
  }

  .status-strip {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 11px;
  }

  .status-pill {
    padding: 2px 8px;
    border-radius: 4px;
    border: 1px solid #4d5a64;
    background: #252d33;
    color: #d4dfe6;
    font-weight: 600;
    white-space: nowrap;
  }

  .status-pill.accent {
    border-color: #9b6dff;
    background: #352a4a;
    color: #efe8ff;
  }

  .mode-bar {
    display: flex;
    gap: 6px;
    padding: 8px 16px 0 16px;
    flex-shrink: 0;
  }

  .mode-tab {
    flex: 1;
    height: 28px;
    border-radius: 5px;
    border: 1px solid #59656e;
    background: #232b31;
    color: #a9b6bf;
    font-size: 11.2px;
    font-weight: 700;
    letter-spacing: 0.4px;
    cursor: pointer;
    transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
  }

  .mode-tab:hover {
    background: #2f3942;
    color: #e6edf2;
  }

  .mode-tab.active {
    background: #3b2f52;
    border-color: #9b6dff;
    color: #ffffff;
  }

  .content {
    flex: 1;
    padding: 10px 16px 10px 16px;
    display: flex;
    flex-direction: column;
    gap: 9px;
    min-height: 0;
  }

  .timeline-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 6px 10px;
    border-radius: 5px;
    border: 1px solid #59656e;
    background: #242c33;
    font-size: 11.4px;
    color: #cfd8df;
    flex-shrink: 0;
  }

  .timeline-banner.explicit {
    border-color: #9b6dff;
    background: #2e2640;
    color: #efe8ff;
  }

  .scale-inline {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .mini-select {
    height: 22px;
    border-radius: 4px;
    border: 1px solid #6b7882;
    background: #1f262c;
    color: #eef3f7;
    font-size: 11px;
    padding: 0 5px;
    outline: none;
  }

  .main-grid {
    flex: 1;
    display: grid;
    grid-template-columns: 1.18fr 1fr;
    gap: 12px;
    min-height: 0;
  }

  .col {
    display: flex;
    flex-direction: column;
    gap: 9px;
    min-height: 0;
  }

  fieldset.group {
    border: 1px solid #7d8991;
    border-radius: 6px;
    padding: 7px 10px 9px 10px;
    min-width: 0;
  }

  fieldset.group legend {
    margin: 0 auto;
    padding: 0 7px;
    text-align: center;
    font-size: 11.4px;
    font-weight: 600;
    color: #dce4ea;
    letter-spacing: 0.35px;
  }

  .genre-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin-bottom: 8px;
    padding-bottom: 7px;
    border-bottom: 1px solid #44505a;
  }

  .genre-tab {
    height: 23px;
    padding: 0 9px;
    border-radius: 4px;
    border: 1px solid #59656e;
    background: #232b31;
    color: #9bb0be;
    font-size: 10.2px;
    font-weight: 700;
    letter-spacing: 0.3px;
    cursor: pointer;
  }

  .genre-tab:hover {
    background: #2f3942;
    color: #e6edf2;
  }

  .genre-tab.active {
    background: #3b2f52;
    border-color: #9b6dff;
    color: #ffffff;
  }

  .style-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 5px;
  }

  .pill-btn {
    width: 100%;
    height: 36px;
    border-radius: 4px;
    border: 1px solid #7d8991;
    background: #252d33;
    color: #cfd8df;
    cursor: pointer;
    padding: 2px 3px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1px;
    overflow: hidden;
  }

  .pill-btn:hover:not(:disabled) {
    background: #313c45;
  }

  .pill-btn.active {
    background: #3b2f52;
    border-color: #9b6dff;
    color: #ffffff;
  }

  .pill-btn:disabled {
    opacity: 0.38;
    cursor: default;
  }

  .style-name {
    font-size: 10px;
    font-weight: 700;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }

  .style-bpm {
    font-size: 8.8px;
    color: #9bb0be;
  }

  .pill-btn.active .style-bpm {
    color: #d6c3ff;
  }

  .swing-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .swing-label {
    font-size: 11.2px;
    font-weight: 600;
    color: #9bb0be;
  }

  .swing-pills {
    display: grid;
    grid-template-columns: repeat(3, 76px);
    gap: 6px;
  }

  .swing-pills .pill-btn {
    height: 25px;
    font-size: 10.6px;
    font-weight: 600;
  }

  .swing-note {
    margin-top: 5px;
    font-size: 10px;
    color: #96a3ac;
    text-align: right;
  }

  .opt-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 6px;
  }

  .var-btn {
    height: 25px;
    padding: 0 12px;
    border-radius: 4px;
    border: 1px solid #9b6dff;
    background: #352a4a;
    color: #f2ecff;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
  }

  .var-btn:hover {
    background: #463763;
  }

  .check-row {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 3px 4px;
    border-radius: 4px;
    cursor: pointer;
  }

  .check-row:hover {
    background: rgba(255, 255, 255, 0.05);
  }

  .checkbox {
    width: 15px;
    height: 15px;
    border: 1.5px solid #8a969e;
    border-radius: 4px;
    background: #252d33;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .checkbox svg {
    width: 9.5px;
    height: 9.5px;
    opacity: 0;
    stroke: #1b2227;
    stroke-width: 2.8;
    stroke-linecap: round;
    stroke-linejoin: round;
    fill: none;
  }

  .check-row.checked .checkbox {
    background: #9b6dff;
    border-color: #9b6dff;
  }

  .check-row.checked .checkbox svg {
    opacity: 1;
  }

  .check-label {
    font-size: 11.3px;
    color: #e6edf2;
    font-weight: 500;
  }

  .mode-switch {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
  }

  .mode-switch .pill-btn {
    height: 27px;
    font-size: 11px;
    font-weight: 700;
  }

  .sc-subtitle {
    font-size: 9.8px;
    font-weight: 700;
    letter-spacing: 0.3px;
    color: #b18cff;
    margin-bottom: 6px;
  }

  .sc-line {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-bottom: 4px;
  }

  .sc-line:last-child {
    margin-bottom: 0;
  }

  .sc-label {
    width: 38px;
    font-size: 11px;
    font-weight: 700;
    color: #9bb0be;
    padding-top: 3px;
    flex-shrink: 0;
  }

  .sc-row-items {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 10px;
    flex: 1;
  }

  .sc-row-items .check-row {
    padding: 2px 4px;
  }

  .sc-row-items .check-row.unused-role {
    opacity: 0.45;
  }

  .tracks-fieldset {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
  }

  .tracks-list {
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding-right: 4px;
  }

  .tracks-list::-webkit-scrollbar {
    width: 6px;
  }

  .tracks-list::-webkit-scrollbar-track {
    background: #232b31;
    border-radius: 3px;
  }

  .tracks-list::-webkit-scrollbar-thumb {
    background: #5c6a75;
    border-radius: 3px;
  }

  .track-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 5px 8px;
    border-radius: 5px;
    background: #252d33;
    border: 1px solid #3c4750;
  }

  .track-row.unused-role {
    opacity: 0.45;
  }

  .unused-badge {
    font-size: 9.6px;
    color: #96a3ac;
    border: 1px solid #4d5a64;
    border-radius: 3px;
    padding: 1px 5px;
    white-space: nowrap;
  }

  .track-name {
    font-size: 11.8px;
    font-weight: 600;
    color: #e6edf2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .role-select {
    width: 148px;
    height: 24px;
    border-radius: 4px;
    border: 1px solid #7d8991;
    background: #1f262c;
    color: #eef3f7;
    font-size: 11.5px;
    padding: 0 5px;
    outline: none;
  }

  .placeholder-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    border: 1px dashed #6b7882;
    border-radius: 8px;
    background: #242c33;
    padding: 24px;
    text-align: center;
  }

  .placeholder-title {
    font-size: 15px;
    font-weight: 700;
    color: #d6c3ff;
  }

  .placeholder-desc {
    font-size: 12.2px;
    color: #a9b6bf;
    max-width: 480px;
    line-height: 1.45;
  }

  .actions {
    display: flex;
    justify-content: center;
    gap: 12px;
    width: 52%;
    margin: 0 auto;
    flex-shrink: 0;
  }

  .btn {
    flex: 1;
    height: 31px;
    border-radius: 5px;
    border: 1px solid #8a969e;
    background: #2c353c;
    color: #eef3f7;
    font-size: 12.4px;
    font-weight: 600;
    cursor: pointer;
  }

  .btn:hover:not(:disabled) {
    background: #37434d;
  }

  .btn-primary {
    border-color: #9b6dff;
    background: #3b2f52;
  }

  .btn-primary:hover:not(:disabled) {
    background: #4b3b69;
    border-color: #b491ff;
  }

  .btn:disabled {
    opacity: 0.42;
    cursor: default;
  }

  .footer {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    color: #96a3ac;
    font-size: 12.5px;
    pointer-events: none;
    flex-shrink: 0;
  }

  .footer svg {
    width: 15px;
    height: 15px;
  }
</style>
</head>
<body>
  <div class="app">
    <div class="topbar">
      <div class="topbar-title">Music<span>Done</span></div>
      <div class="status-strip">
        <div class="status-pill accent">${Math.round(ctxInfo.tempo)} BPM</div>
        <div class="status-pill">${escapeHtml(liveScaleLabel)}</div>
        <div class="status-pill">${ctxInfo.selectedTracks.length} MIDI Track(s)</div>
      </div>
    </div>

    <div class="mode-bar" id="modeBar">
      <button type="button" class="mode-tab" data-tab="DRUMS">DRUMS</button>
      <button type="button" class="mode-tab" data-tab="BASS">BASS</button>
      <button type="button" class="mode-tab" data-tab="SUB">SUB</button>
      <button type="button" class="mode-tab" data-tab="LEAD">LEAD</button>
      <button type="button" class="mode-tab" data-tab="CHORDS">CHORDS</button>
      <button type="button" class="mode-tab" data-tab="SONG">SONG GENERATOR</button>
    </div>

    <div class="content">
      <div class="timeline-banner${isSession || ctxInfo.hasExplicitTimeSelection ? " explicit" : ""}">
        <div><strong>${escapeHtml(timelineBadgeText)}</strong> — MIDI Pitch: C3 (60)${timeSigWarningHtml}</div>
        <div class="scale-inline" id="scaleInlineBox">
          <span>Scale:</span>
          <select id="scaleSourceSel" class="mini-select">
            <option value="live"${ram.useLiveScale ? " selected" : ""}>Live Scale</option>
            <option value="manual"${!ram.useLiveScale ? " selected" : ""}>Manual</option>
          </select>
          <select id="rootSel" class="mini-select">${rootOptionsHtml}</select>
          <select id="scaleSel" class="mini-select">${scaleOptionsHtml}</select>
        </div>
      </div>

      <div class="main-grid" id="drumsWorkspace">
        <div class="col">
          <fieldset class="group">
            <legend>STYLE</legend>
            <div class="genre-tabs" id="genreTabs">${genreTabsHtml}</div>
            <div class="style-grid" id="styleGrid"></div>
          </fieldset>

          <fieldset class="group">
            <legend>SWING</legend>
            <div class="swing-row">
              <div class="swing-label">16th Notes</div>
              <div class="swing-pills" id="swingRow">
                <button type="button" class="pill-btn" data-swing="off">Off</button>
                <button type="button" class="pill-btn" data-swing="light">Light</button>
                <button type="button" class="pill-btn" data-swing="heavy">Heavy</button>
              </div>
            </div>
            <div class="swing-note" id="swingNote">Grid: 1/16</div>
          </fieldset>

          <fieldset class="group">
            <legend>OPTIONS</legend>
            <div class="opt-row" style="margin-bottom:0;">
              <button type="button" class="var-btn" id="variationBtn">Variation (Seed: <span id="seedVal">${ram.variationSeed}</span>)</button>
              <button type="button" class="var-btn" id="resetSeedBtn" style="border-color:#6b7882;background:#252d33;">Reset (0)</button>
            </div>
          </fieldset>

          <fieldset class="group" id="sidechainGroup">
            <legend>SIDECHAIN</legend>
            <div class="sc-subtitle">SC COMPRESSOR (ENABLE SOURCE IN COMPRESSOR'S SETTINGS)</div>
            <div class="sc-line">
              <div class="sc-label">From:</div>
              <div class="sc-row-items">
                <div class="check-row" id="scKickCheck" role="checkbox" aria-checked="false" tabindex="0">
                  <div class="checkbox"><svg viewBox="0 0 14 14"><polyline points="2.5 7.5 5.8 10.5 11.5 3.5"></polyline></svg></div>
                  <span class="check-label">Kick</span>
                </div>
                <div class="check-row" id="scSnareCheck" role="checkbox" aria-checked="false" tabindex="0">
                  <div class="checkbox"><svg viewBox="0 0 14 14"><polyline points="2.5 7.5 5.8 10.5 11.5 3.5"></polyline></svg></div>
                  <span class="check-label">Snare</span>
                </div>
              </div>
            </div>
            <div class="sc-line">
              <div class="sc-label">To:</div>
              <div class="sc-row-items" id="scTargetsRow"></div>
            </div>
          </fieldset>
        </div>

        <div class="col">
          <fieldset class="group">
            <legend>TRACK MODE</legend>
            <div class="mode-switch" id="trackModeRow">
              <button type="button" class="pill-btn" data-tmode="selected">Use Selected Tracks</button>
              <button type="button" class="pill-btn" data-tmode="create">Create New Tracks</button>
            </div>
          </fieldset>

          <fieldset class="group tracks-fieldset">
            <legend id="assignLegend">ROLE TRACKS (1 MIDI TRACK PER ROLE)</legend>
            <div class="tracks-list" id="tracksList"></div>
          </fieldset>
        </div>
      </div>

      <div class="placeholder-card" id="otherWorkspace" style="display:none;">
        <div class="placeholder-title" id="placeholderTitle">Module Ready for Patterns</div>
        <div class="placeholder-desc" id="placeholderDesc"></div>
      </div>

      <div class="actions">
        <button type="button" class="btn btn-primary" id="generateBtn">Generate</button>
        <button type="button" class="btn" id="cancelBtn">Cancel</button>
      </div>

      <div class="footer">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <defs>
            <radialGradient id="igGrad" cx="30%" cy="107%" r="150%">
              <stop offset="0%" stop-color="#fdf497" />
              <stop offset="45%" stop-color="#fd5949" />
              <stop offset="60%" stop-color="#d6249f" />
              <stop offset="90%" stop-color="#285AEB" />
            </radialGradient>
          </defs>
          <rect x="1" y="1" width="22" height="22" rx="5.5" ry="5.5" fill="url(#igGrad)" />
          <rect x="5" y="5" width="14" height="14" rx="3.8" ry="3.8" fill="none" stroke="#ffffff" stroke-width="1.8" />
          <circle cx="12" cy="12" r="3.3" fill="none" stroke="#ffffff" stroke-width="1.8" />
          <circle cx="16.3" cy="7.7" r="1.05" fill="#ffffff" />
        </svg>
        <span>instagram.com/lestrmusic</span>
      </div>
    </div>
  </div>

  <script nonce="${nonce}">
    (function () {
      var GENRES = ${safeJsonForScript(DRUM_GENRE_DEFINITIONS)};
      var STYLE_META = ${safeJsonForScript(styleMetaByGenre)};
      var SELECTED_TRACKS = ${safeJsonForScript(
        ctxInfo.selectedTracks.map((t) => ({
          index: t.index,
          trackName: t.trackName,
          suggestedRole: t.suggestedRole,
        })),
      )};
      var SUGGESTED_BY_GENRE = ${safeJsonForScript(ctxInfo.suggestedAssignmentsByGenre)};
      var NOT_USING = ${safeJsonForScript(ROLE_NOT_USING)};
      var submitted = false;

      var state = {
        activeTab: ${safeJsonForScript(prefs.activeTab)},
        genreId: ${safeJsonForScript(prefs.genreId)},
        style: ${safeJsonForScript(prefs.style)},
        swing: ${safeJsonForScript(prefs.swing)},
        trackMode: ${safeJsonForScript(prefs.trackMode)},
        sidechainFromKick: ${prefs.sidechainFromKick ? "true" : "false"},
        sidechainFromSnare: ${prefs.sidechainFromSnare ? "true" : "false"},
        songBars: ${prefs.songBars},
        variationSeed: ${ram.variationSeed},
        useLiveScale: ${ram.useLiveScale ? "true" : "false"},
        manualRootNote: ${ram.manualRootNote},
        manualScaleName: ${safeJsonForScript(ram.manualScaleName)},
        disabledRolesByGenre: ${safeJsonForScript(ram.disabledRolesByGenre)},
        sidechainDisabledByGenre: ${safeJsonForScript(ram.sidechainDisabledByGenre)},
        selectedAssignments: (SUGGESTED_BY_GENRE[${safeJsonForScript(prefs.genreId)}] || []).slice()
      };

      var modeTabBtns = Array.prototype.slice.call(document.querySelectorAll("#modeBar .mode-tab"));
      var genreTabBtns = Array.prototype.slice.call(document.querySelectorAll("#genreTabs .genre-tab"));
      var styleGridEl = document.getElementById("styleGrid");
      var swingBtns = Array.prototype.slice.call(document.querySelectorAll("#swingRow .pill-btn"));
      var swingNoteEl = document.getElementById("swingNote");
      var trackModeBtns = Array.prototype.slice.call(document.querySelectorAll("#trackModeRow .pill-btn"));
      var tracksListEl = document.getElementById("tracksList");
      var assignLegendEl = document.getElementById("assignLegend");
      var drumsWorkspaceEl = document.getElementById("drumsWorkspace");
      var otherWorkspaceEl = document.getElementById("otherWorkspace");
      var placeholderTitleEl = document.getElementById("placeholderTitle");
      var placeholderDescEl = document.getElementById("placeholderDesc");
      var scaleInlineBoxEl = document.getElementById("scaleInlineBox");
      var scKickEl = document.getElementById("scKickCheck");
      var scSnareEl = document.getElementById("scSnareCheck");
      var scTargetsRowEl = document.getElementById("scTargetsRow");
      var seedValEl = document.getElementById("seedVal");
      var scaleSourceSel = document.getElementById("scaleSourceSel");
      var rootSel = document.getElementById("rootSel");
      var scaleSel = document.getElementById("scaleSel");
      var generateBtn = document.getElementById("generateBtn");

      function getGenre(id) {
        return GENRES.find(function (g) { return g.id === id; }) || GENRES[0];
      }

      function getStyleMeta(genreId, styleName) {
        var list = STYLE_META[genreId] || [];
        return list.find(function (s) { return s.name === styleName; }) || list[0];
      }

      function getDisabledForGenre(genreId) {
        if (!state.disabledRolesByGenre[genreId]) {
          state.disabledRolesByGenre[genreId] = [];
        }
        return state.disabledRolesByGenre[genreId];
      }

      function getScDisabledForGenre(genreId) {
        if (!state.sidechainDisabledByGenre[genreId]) {
          state.sidechainDisabledByGenre[genreId] = [];
        }
        return state.sidechainDisabledByGenre[genreId];
      }

      function renderSidechainTargets(genre, activeInStyle) {
        var targets = genre.sidechainTargets || [];
        var scDisabled = getScDisabledForGenre(genre.id);
        scTargetsRowEl.innerHTML = "";
        targets.forEach(function (role) {
          var isUsed = activeInStyle.indexOf(role) !== -1;
          var checked = scDisabled.indexOf(role) === -1;

          var chk = document.createElement("div");
          chk.className = "check-row" + (checked ? " checked" : "") + (isUsed ? "" : " unused-role");
          chk.setAttribute("role", "checkbox");
          chk.setAttribute("aria-checked", checked ? "true" : "false");
          chk.setAttribute("tabindex", "0");

          var box = document.createElement("div");
          box.className = "checkbox";
          box.appendChild(makeCheckIconSvg());

          var lbl = document.createElement("span");
          lbl.className = "check-label";
          lbl.textContent = role;

          chk.appendChild(box);
          chk.appendChild(lbl);

          bindCheckboxEvents(chk, function () {
            var idx = scDisabled.indexOf(role);
            if (idx === -1) scDisabled.push(role);
            else scDisabled.splice(idx, 1);
            syncUi();
          });

          scTargetsRowEl.appendChild(chk);
        });
      }

      function makeCheckIconSvg() {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 14 14");
        var poly = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
        poly.setAttribute("points", "2.5 7.5 5.8 10.5 11.5 3.5");
        svg.appendChild(poly);
        return svg;
      }

      function setCheckUi(el, checked) {
        el.classList.toggle("checked", Boolean(checked));
        el.setAttribute("aria-checked", checked ? "true" : "false");
      }

      function bindCheckboxEvents(el, onToggle) {
        el.addEventListener("click", onToggle);
        el.addEventListener("keydown", function (e) {
          if (e.key === " " || e.key === "Spacebar" || e.key === "Enter") {
            e.preventDefault();
            onToggle();
          }
        });
      }

      function renderStyles() {
        var list = STYLE_META[state.genreId] || [];
        styleGridEl.innerHTML = "";
        list.forEach(function (item) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "pill-btn" + (item.name === state.style ? " active" : "");

          var nameSpan = document.createElement("span");
          nameSpan.className = "style-name";
          nameSpan.textContent = item.name;

          var bpmSpan = document.createElement("span");
          bpmSpan.className = "style-bpm";
          bpmSpan.textContent = item.bpm + " BPM";

          btn.appendChild(nameSpan);
          btn.appendChild(bpmSpan);

          btn.addEventListener("click", function () {
            state.style = item.name;
            state.swing = item.defaultSwing;
            syncUi();
          });
          styleGridEl.appendChild(btn);
        });
      }

      function renderTrackList() {
        var genre = getGenre(state.genreId);
        var meta = getStyleMeta(state.genreId, state.style);
        var activeInStyle = meta && meta.activeRoles ? meta.activeRoles : genre.roles;
        var disabled = getDisabledForGenre(state.genreId);
        tracksListEl.innerHTML = "";

        if (state.trackMode === "create") {
          assignLegendEl.textContent = "ROLE TRACKS (1 MIDI TRACK PER ROLE)";
          genre.roles.forEach(function (role) {
            var isUsedInStyle = activeInStyle.indexOf(role) !== -1;
            var enabled = isUsedInStyle && disabled.indexOf(role) === -1;

            var row = document.createElement("div");
            row.className = "track-row" + (isUsedInStyle ? "" : " unused-role");

            var chk = document.createElement("div");
            chk.className = "check-row" + (enabled ? " checked" : "");
            chk.style.flex = "1";
            chk.setAttribute("role", "checkbox");
            chk.setAttribute("aria-checked", enabled ? "true" : "false");
            chk.setAttribute("tabindex", "0");

            var box = document.createElement("div");
            box.className = "checkbox";
            box.appendChild(makeCheckIconSvg());

            var lbl = document.createElement("span");
            lbl.className = "check-label";
            lbl.textContent = role;

            chk.appendChild(box);
            chk.appendChild(lbl);

            if (isUsedInStyle) {
              bindCheckboxEvents(chk, function () {
                var idx = disabled.indexOf(role);
                if (idx === -1) disabled.push(role);
                else disabled.splice(idx, 1);
                syncUi();
              });
            }

            row.appendChild(chk);
            if (!isUsedInStyle) {
              var badge = document.createElement("span");
              badge.className = "unused-badge";
              badge.textContent = "unused in " + state.style;
              row.appendChild(badge);
            }
            tracksListEl.appendChild(row);
          });
        } else {
          assignLegendEl.textContent = "SELECTED MIDI TRACKS ASSIGNMENT";
          if (SELECTED_TRACKS.length === 0) {
            var empty = document.createElement("div");
            empty.style.padding = "18px";
            empty.style.textAlign = "center";
            empty.style.color = "#e3b256";
            empty.textContent = "No MIDI tracks selected. Select MIDI tracks in Live or switch to Create New Tracks.";
            tracksListEl.appendChild(empty);
            return;
          }
          var choices = genre.roles.concat([NOT_USING]);
          SELECTED_TRACKS.forEach(function (tr, i) {
            var row = document.createElement("div");
            row.className = "track-row";
            var nameEl = document.createElement("div");
            nameEl.className = "track-name";
            nameEl.textContent = tr.trackName;

            var sel = document.createElement("select");
            sel.className = "role-select";
            var cur = state.selectedAssignments[i] || NOT_USING;
            if (choices.indexOf(cur) === -1) cur = NOT_USING;
            choices.forEach(function (ch) {
              var opt = document.createElement("option");
              opt.value = ch;
              opt.textContent = ch + (ch !== NOT_USING && activeInStyle.indexOf(ch) === -1 ? " (unused)" : "");
              if (ch === cur) opt.selected = true;
              sel.appendChild(opt);
            });
            sel.addEventListener("change", function () {
              state.selectedAssignments[i] = sel.value;
              syncUi();
            });
            row.appendChild(nameEl);
            row.appendChild(sel);
            tracksListEl.appendChild(row);
          });
        }
      }

      function syncUi() {
        modeTabBtns.forEach(function (btn) {
          btn.classList.toggle("active", btn.getAttribute("data-tab") === state.activeTab);
        });

        var isDrums = state.activeTab === "DRUMS";
        drumsWorkspaceEl.style.display = isDrums ? "grid" : "none";
        otherWorkspaceEl.style.display = isDrums ? "none" : "flex";
        scaleInlineBoxEl.style.display = isDrums ? "none" : "flex";

        if (!isDrums) {
          if (state.activeTab === "SONG") {
            placeholderTitleEl.textContent = "SONG GENERATOR (32 / 64 / 128 / 256 / 512 bars)";
            placeholderDescEl.textContent = "Full multi-section Song Generator will orchestrate DRUMS, BASS, SUB, LEAD, and CHORDS once BASS/SUB/LEAD/CHORDS patterns are added.";
          } else {
            placeholderTitleEl.textContent = state.activeTab + " Generator";
            placeholderDescEl.textContent = "Waiting for " + state.activeTab + " styles and patterns. DRUMS tab is live and ready to test right now.";
          }
          generateBtn.disabled = true;
          return;
        }

        genreTabBtns.forEach(function (tab) {
          tab.classList.toggle("active", tab.getAttribute("data-genre") === state.genreId);
        });
        renderStyles();

        var meta = getStyleMeta(state.genreId, state.style);
        var isTriplet = meta && meta.grid.indexOf("1/12") !== -1;
        swingBtns.forEach(function (btn) {
          var sw = btn.getAttribute("data-swing");
          btn.disabled = isTriplet;
          btn.classList.toggle("active", !isTriplet && sw === state.swing);
        });
        swingNoteEl.textContent = isTriplet
          ? "Grid: " + meta.grid + " (Swing disabled on triplets)"
          : "Grid: " + (meta ? meta.grid : "1/16") + (meta && meta.grid.indexOf("1/32") !== -1 ? " (1/32 rolls stay straight)" : "");

        trackModeBtns.forEach(function (btn) {
          btn.classList.toggle("active", btn.getAttribute("data-tmode") === state.trackMode);
        });

        var genre = getGenre(state.genreId);
        var activeInStyle = meta && meta.activeRoles ? meta.activeRoles : genre.roles;

        setCheckUi(scKickEl, state.sidechainFromKick);
        scSnareEl.style.display = genre.sidechainFromSnare ? "flex" : "none";
        setCheckUi(scSnareEl, genre.sidechainFromSnare && state.sidechainFromSnare);
        renderSidechainTargets(genre, activeInStyle);

        seedValEl.textContent = String(state.variationSeed);
        rootSel.disabled = state.useLiveScale;
        scaleSel.disabled = state.useLiveScale;

        renderTrackList();

        var disabled = getDisabledForGenre(state.genreId);
        var canGenerate = state.trackMode === "create"
          ? activeInStyle.some(function (r) { return disabled.indexOf(r) === -1; })
          : state.selectedAssignments.some(function (r) {
              return r && r !== NOT_USING && activeInStyle.indexOf(r) !== -1;
            });
        generateBtn.disabled = submitted || !canGenerate;
      }

      function sendResult(str) {
        if (submitted) return;
        submitted = true;
        generateBtn.disabled = true;
        var msg = { method: "close_and_send", params: [String(str)] };
        if (window.chrome && window.chrome.webview && typeof window.chrome.webview.postMessage === "function") {
          window.chrome.webview.postMessage(msg);
        } else if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.live) {
          window.webkit.messageHandlers.live.postMessage(msg);
        }
      }

      modeTabBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.activeTab = btn.getAttribute("data-tab");
          syncUi();
        });
      });

      genreTabBtns.forEach(function (tab) {
        tab.addEventListener("click", function () {
          var nextGenreId = tab.getAttribute("data-genre");
          state.genreId = nextGenreId;
          var list = STYLE_META[nextGenreId] || [];
          if (list.length > 0) {
            state.style = list[0].name;
            state.swing = list[0].defaultSwing;
          }
          var nextGenre = getGenre(nextGenreId);
          var genreSuggestions = SUGGESTED_BY_GENRE[nextGenreId] || [];
          state.selectedAssignments = SELECTED_TRACKS.map(function (_t, i) {
            var cur = state.selectedAssignments[i];
            if (cur && cur !== NOT_USING && nextGenre.roles.indexOf(cur) !== -1) {
              return cur;
            }
            return genreSuggestions[i] || NOT_USING;
          });
          syncUi();
        });
      });

      swingBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (btn.disabled) return;
          state.swing = btn.getAttribute("data-swing");
          syncUi();
        });
      });

      trackModeBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.trackMode = btn.getAttribute("data-tmode");
          syncUi();
        });
      });

      bindCheckboxEvents(scKickEl, function () {
        state.sidechainFromKick = !state.sidechainFromKick;
        syncUi();
      });
      bindCheckboxEvents(scSnareEl, function () {
        state.sidechainFromSnare = !state.sidechainFromSnare;
        syncUi();
      });

      document.getElementById("variationBtn").addEventListener("click", function () {
        state.variationSeed = (state.variationSeed + 1) % 10000;
        syncUi();
      });
      document.getElementById("resetSeedBtn").addEventListener("click", function () {
        state.variationSeed = 0;
        syncUi();
      });

      scaleSourceSel.addEventListener("change", function () {
        state.useLiveScale = scaleSourceSel.value === "live";
        syncUi();
      });
      rootSel.addEventListener("change", function () {
        state.manualRootNote = Number(rootSel.value) || 0;
      });
      scaleSel.addEventListener("change", function () {
        state.manualScaleName = scaleSel.value;
      });

      generateBtn.addEventListener("click", function () {
        if (generateBtn.disabled || submitted) return;
        var genre = getGenre(state.genreId);
        var meta = getStyleMeta(state.genreId, state.style);
        var activeInStyle = meta && meta.activeRoles ? meta.activeRoles : genre.roles;
        var disabled = getDisabledForGenre(state.genreId);
        var enabledRoles = activeInStyle.filter(function (r) {
          return disabled.indexOf(r) === -1;
        });
        var scDisabled = getScDisabledForGenre(state.genreId);
        var scTargets = (genre.sidechainTargets || []).filter(function (r) {
          return scDisabled.indexOf(r) === -1;
        });
        sendResult(JSON.stringify({
          activeTab: state.activeTab,
          genreId: state.genreId,
          style: state.style,
          swing: state.swing,
          trackMode: state.trackMode,
          sidechainFromKick: state.sidechainFromKick,
          sidechainFromSnare: genre.sidechainFromSnare && state.sidechainFromSnare,
          sidechainTargets: scTargets,
          sidechainDisabledForGenre: scDisabled.slice(),
          songBars: state.songBars,
          variationSeed: state.variationSeed,
          useLiveScale: state.useLiveScale,
          manualRootNote: state.manualRootNote,
          manualScaleName: state.manualScaleName,
          enabledRoles: enabledRoles,
          disabledRolesForGenre: disabled.slice(),
          selectedAssignments: state.selectedAssignments
        }));
      });

      document.getElementById("cancelBtn").addEventListener("click", function () {
        sendResult("cancel");
      });

      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          e.preventDefault();
          sendResult("cancel");
        } else if (e.key === "Enter") {
          var ae = document.activeElement;
          if (ae && (ae.tagName === "SELECT" || ae.tagName === "BUTTON" || ae.getAttribute("role") === "checkbox")) {
            return;
          }
          e.preventDefault();
          if (!generateBtn.disabled) generateBtn.click();
        }
      });

      syncUi();
    })();
  </script>
</body>
</html>`;

  return html;
}

export async function prepareDialogUrl(
  ctxInfo: SelectionContextInfo,
  prefs: PersistentPrefs,
  ram: SessionRamState,
  tempDirectory?: string,
): Promise<{ url: string; cleanup: () => Promise<void> }> {
  const html = buildDialogHtml(ctxInfo, prefs, ram);
  if (tempDirectory) {
    const fileName = `musicdone-dialog-${crypto.randomBytes(6).toString("hex")}.html`;
    const filePath = path.join(tempDirectory, fileName);
    try {
      await fs.mkdir(tempDirectory, { recursive: true });
      await fs.writeFile(filePath, html, "utf8");
      return {
        url: pathToFileURL(filePath).href,
        cleanup: () => fs.unlink(filePath).catch(() => undefined),
      };
    } catch {
      // Fall back to data URL if temp directory write fails
    }
  }
  return {
    url: `data:text/html;charset=utf-8,${encodeURIComponent(html)}`,
    cleanup: async () => undefined,
  };
}

function buildErrorDialogUrl(message: string): string {
  const nonce = crypto.randomBytes(16).toString("base64");
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';" />
<title>MusicDone — Error</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%; height: 100%; overflow: hidden;
    background: #2c353c; color: #e6edf2;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 13px;
  }
  .app { display: flex; flex-direction: column; height: 100%; }
  .topbar {
    height: 34px; background: #232b31; border-bottom: 1px solid #3b464f;
    display: flex; align-items: center; justify-content: center;
  }
  .topbar-title { font-size: 14px; font-weight: 700; color: #e37b74; }
  .content {
    flex: 1; padding: 14px 16px; display: flex; flex-direction: column;
    justify-content: space-between; gap: 12px;
  }
  .error-box {
    border: 1.5px solid #cf6760; border-radius: 7px; background: #362829;
    padding: 10px 13px; font-size: 12.4px; line-height: 1.44;
    color: #f4e8e7; text-align: center; overflow-wrap: anywhere;
  }
  .actions { display: flex; justify-content: center; }
  .btn {
    width: 110px; height: 30px; border-radius: 5px;
    border: 1px solid #9b6dff; background: #3b2f52; color: #eef3f7;
    font-size: 12.2px; font-weight: 600; cursor: pointer;
  }
</style>
</head>
<body>
  <div class="app">
    <div class="topbar"><div class="topbar-title">MusicDone — Error</div></div>
    <div class="content">
      <div class="error-box">${escapeHtml(message)}</div>
      <div class="actions"><button type="button" class="btn" id="okBtn">OK</button></div>
    </div>
  </div>
  <script nonce="${nonce}">
    (function () {
      function closeDialog() {
        var msg = { method: "close_and_send", params: ["ok"] };
        if (window.chrome && window.chrome.webview) window.chrome.webview.postMessage(msg);
        else if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.live) {
          window.webkit.messageHandlers.live.postMessage(msg);
        }
      }
      document.getElementById("okBtn").addEventListener("click", closeDialog);
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" || e.key === "Enter") { e.preventDefault(); closeDialog(); }
      });
    })();
  </script>
</body>
</html>`;

  return `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;
}

export async function showErrorDialog(
  context: ExtensionContext<"1.0.0">,
  message: string,
): Promise<void> {
  try {
    await context.ui.showModalDialog(
      buildErrorDialogUrl(message),
      ERROR_DIALOG_WIDTH,
      ERROR_DIALOG_HEIGHT,
    );
  } catch {
    // Ignore
  }
}

export function parseDialogConfig(
  raw: string,
  expectedSelectedCount: number,
): MusicDoneConfig | null {
  if (!raw || raw === "cancel") return null;

  try {
    const parsed = JSON.parse(raw) as Partial<MusicDoneConfig>;
    if (!parsed || typeof parsed !== "object") return null;

    const genreId = normalizeGenreId(parsed.genreId);
    const genreDef = getDrumGenreDef(genreId);
    const style = normalizeStyleForGenre(genreId, parsed.style);
    const swing = normalizeSwing(parsed.swing);
    const trackMode = normalizeTrackMode(parsed.trackMode);
    const songBars: SongLengthBars =
      parsed.songBars === 32 ||
      parsed.songBars === 64 ||
      parsed.songBars === 128 ||
      parsed.songBars === 256 ||
      parsed.songBars === 512
        ? parsed.songBars
        : 64;

    const rawEnabled = Array.isArray(parsed.enabledRoles) ? parsed.enabledRoles : [];
    const enabledRoles: DrumRole[] = Array.from(
      new Set(
        rawEnabled
          .map((r) => normalizeDrumRole(r))
          .filter((r): r is DrumRole => r !== ROLE_NOT_USING && genreDef.roles.includes(r)),
      ),
    );

    const rawDisabled = Array.isArray(parsed.disabledRolesForGenre)
      ? parsed.disabledRolesForGenre
      : undefined;
    const disabledRolesForGenre = rawDisabled
      ? Array.from(
          new Set(
            rawDisabled
              .map((r) => normalizeDrumRole(r))
              .filter((r): r is DrumRole => r !== ROLE_NOT_USING && genreDef.roles.includes(r)),
          ),
        )
      : undefined;

    const rawAssigned = Array.isArray(parsed.selectedAssignments) ? parsed.selectedAssignments : [];
    const selectedAssignments: DrumRoleAssignment[] = [];
    for (let i = 0; i < expectedSelectedCount; i++) {
      const norm = normalizeDrumRole(rawAssigned[i]);
      selectedAssignments.push(
        norm !== ROLE_NOT_USING && genreDef.roles.includes(norm) ? norm : ROLE_NOT_USING,
      );
    }

    const rawScTargets = Array.isArray(parsed.sidechainTargets)
      ? parsed.sidechainTargets
      : genreDef.sidechainTargets;
    const sidechainTargets: DrumRole[] = Array.from(
      new Set(
        rawScTargets
          .map((r) => normalizeDrumRole(r))
          .filter(
            (r): r is DrumRole =>
              r !== ROLE_NOT_USING && genreDef.sidechainTargets.includes(r),
          ),
      ),
    );

    const rawScDisabled = Array.isArray(parsed.sidechainDisabledForGenre)
      ? parsed.sidechainDisabledForGenre
      : undefined;
    const sidechainDisabledForGenre = rawScDisabled
      ? Array.from(
          new Set(
            rawScDisabled
              .map((r) => normalizeDrumRole(r))
              .filter(
                (r): r is DrumRole =>
                  r !== ROLE_NOT_USING && genreDef.sidechainTargets.includes(r),
              ),
          ),
        )
      : undefined;

    return {
      activeTab: normalizeModeTab(parsed.activeTab),
      genreId,
      style,
      swing,
      trackMode,
      sidechainFromKick: Boolean(parsed.sidechainFromKick),
      sidechainFromSnare: genreDef.sidechainFromSnare && Boolean(parsed.sidechainFromSnare),
      sidechainTargets,
      sidechainDisabledForGenre,
      songBars,
      variationSeed: clamp(Math.round(Number(parsed.variationSeed) || 0), 0, 9999),
      useLiveScale: parsed.useLiveScale === undefined ? true : Boolean(parsed.useLiveScale),
      manualRootNote: clamp(Math.round(Number(parsed.manualRootNote) || 0), 0, 11),
      manualScaleName:
        typeof parsed.manualScaleName === "string" &&
        (SCALE_PRESETS as readonly string[]).includes(parsed.manualScaleName)
          ? parsed.manualScaleName
          : SCALE_PRESETS[0],
      enabledRoles,
      disabledRolesForGenre,
      selectedAssignments,
    };
  } catch {
    return null;
  }
}
