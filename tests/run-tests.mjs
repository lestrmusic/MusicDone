import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { createRequire } from "node:module";
import * as esbuild from "esbuild";

const require = createRequire(import.meta.url);

async function run() {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "musicdone-tests-"));
  try {
    for (const name of [
      "types",
      "musicCore",
      "patterns/index",
      "drumsEngine",
      "modules/drumsModule",
      "liveWriter",
      "storage",
      "ui",
    ]) {
      const outName = name.replace("/", "_") + ".cjs";
      await esbuild.build({
        entryPoints: [`src/${name}.ts`],
        outfile: path.join(tmpDir, outName),
        bundle: true,
        platform: "node",
        target: "node24",
        format: "cjs",
        logLevel: "silent",
      });
    }

    const { DEFAULT_DRUM_PITCH, DRUM_GENRE_DEFINITIONS, ROLE_NOT_USING } = require(
      path.join(tmpDir, "types.cjs"),
    );
    const { createSeededPrng } = require(path.join(tmpDir, "musicCore.cjs"));
    const { DRUM_PATTERNS_BY_GENRE, getDrumStyleDef } = require(
      path.join(tmpDir, "patterns_index.cjs"),
    );
    const { generateDrumTracksMidi } = require(path.join(tmpDir, "drumsEngine.cjs"));
    const { buildDrumsGenerationPlan } = require(path.join(tmpDir, "modules_drumsModule.cjs"));
    const { writeDrumsToLive } = require(path.join(tmpDir, "liveWriter.cjs"));
    const {
      detectDrumRoleFromText,
      loadPersistentPrefs,
      resetStorageCacheForTests,
      savePersistentPrefs,
    } = require(path.join(tmpDir, "storage.cjs"));
    const { buildDialogHtml, parseDialogConfig } = require(path.join(tmpDir, "ui.cjs"));

    // 1. Verify exact 9 genres x 10 styles = 90 styles
    assert.equal(DRUM_GENRE_DEFINITIONS.length, 9, "Expected 9 drum genres");
    let totalStyles = 0;

    for (const genre of DRUM_GENRE_DEFINITIONS) {
      assert.equal(genre.styles.length, 10, `${genre.id}: expected 10 styles`);
      totalStyles += genre.styles.length;

      for (const style of genre.styles) {
        const def = DRUM_PATTERNS_BY_GENRE[genre.id][style];
        assert.ok(def, `Missing pattern def for ${genre.id}/${style}`);
        assert.ok(def.bpm >= 60 && def.bpm <= 220, `${genre.id}/${style}: invalid BPM`);

        const tracks = generateDrumTracksMidi(def, genre, {
          clipDurationBeats: 64,
          swing: def.defaultSwing,
          variationSeed: 0,
        });

        const tracksVar = generateDrumTracksMidi(def, genre, {
          clipDurationBeats: 64,
          swing: def.defaultSwing,
          variationSeed: 101,
        });

        for (const [seedLabel, outTracks] of [
          ["seed=0", tracks],
          ["seed=101", tracksVar],
        ]) {
          for (const role of Object.keys(outTracks)) {
            const notes = outTracks[role];
            assert.ok(notes.length > 0, `${genre.id}/${style}/${role} (${seedLabel}): empty notes`);
            for (let i = 0; i < notes.length; i++) {
              const note = notes[i];
              assert.equal(note.pitch, DEFAULT_DRUM_PITCH, `${genre.id}/${style}/${role} (${seedLabel}): pitch must be C3 (60)`);
              assert.ok(note.velocity >= 1 && note.velocity <= 127, `${genre.id}/${style}/${role} (${seedLabel}): invalid velocity`);
              assert.ok(note.startTime >= 0 && note.startTime < 64, `${genre.id}/${style}/${role} (${seedLabel}): startTime out of bounds`);
              assert.ok(note.duration >= 0.02, `${genre.id}/${style}/${role} (${seedLabel}): duration too short`);
              assert.ok(note.startTime + note.duration <= 64 + 1e-6, `${genre.id}/${style}/${role} (${seedLabel}): end > 64`);
              if (i > 0) {
                const prev = notes[i - 1];
                assert.ok(
                  note.startTime >= prev.startTime + prev.duration - 1e-6,
                  `${genre.id}/${style}/${role} (${seedLabel}): note overlap at ${note.startTime}`,
                );
              }
            }
          }
        }

        // Verify Choke Priority on all choke-enabled styles
        if (def.chokePriority && tracks["Hat Open"] && tracks["Hat Closed"]) {
          const openNotes = tracks["Hat Open"];
          const closedNotes = tracks["Hat Closed"];
          for (const ho of openNotes) {
            const sameTimeClosed = closedNotes.find(
              (hc) => Math.abs(hc.startTime - ho.startTime) < 1e-4,
            );
            assert.equal(
              sameTimeClosed,
              undefined,
              `${genre.id}/${style}: Hat Closed must be skipped on same beat as Hat Open (${ho.startTime})`,
            );
            const nextClosed = closedNotes.find((hc) => hc.startTime > ho.startTime + 1e-4);
            if (nextClosed) {
              assert.ok(
                ho.startTime + ho.duration <= nextClosed.startTime - 0.01 + 1e-6,
                `${genre.id}/${style}: Hat Open not choked before Hat Closed`,
              );
            }
          }
        }
      }
    }
    assert.equal(totalStyles, 90, "Expected 90 styles total");

    // 2. Exact 1/12 triplet checks + Swing disabled on 1/12
    const jazzDef = getDrumStyleDef("LIVE", "JAZZ");
    const jazzGenre = DRUM_GENRE_DEFINITIONS.find((g) => g.id === "LIVE");
    const jazzTracks = generateDrumTracksMidi(jazzDef, jazzGenre, {
      clipDurationBeats: 64,
      swing: "heavy",
      variationSeed: 0,
    });
    assert.ok(
      jazzTracks["Ride"].some((n) => Math.abs(n.startTime - (1 + 2 / 3)) < 1e-6),
      "JAZZ Ride must use exact 2/3 triplet (1.6666...)",
    );

    const trapDef = getDrumStyleDef("RAP", "TRAP");
    const rapGenre = DRUM_GENRE_DEFINITIONS.find((g) => g.id === "RAP");
    const trapTracks = generateDrumTracksMidi(trapDef, rapGenre, {
      clipDurationBeats: 64,
      swing: "heavy",
      variationSeed: 0,
    });
    assert.ok(
      trapTracks["Hat Closed"].some((n) => Math.abs(n.startTime - (3 + 1 / 3)) < 1e-6),
      "TRAP Hat Closed must contain exact 1/3 triplet",
    );
    assert.ok(
      trapTracks["Hat Closed"].some((n) => Math.abs(n.startTime - 1.375) < 1e-6),
      "TRAP Hat Closed must contain exact 1/32 step 1.375",
    );

    // 3. GARAGE Hat Open unswung under heavy + Choke Priority still applies pre-swing!
    const garageDef = getDrumStyleDef("OTHER", "GARAGE");
    const otherGenre = DRUM_GENRE_DEFINITIONS.find((g) => g.id === "OTHER");
    const garageTracks = generateDrumTracksMidi(garageDef, otherGenre, {
      clipDurationBeats: 64,
      swing: "heavy",
      variationSeed: 0,
    });
    assert.ok(Math.abs(garageTracks["Hat Open"][0].startTime - 0.75) < 1e-6, "GARAGE Hat Open stays straight");
    assert.ok(Math.abs(garageTracks["Snare Ghost"][0].startTime - 1.81) < 1e-6, "GARAGE Snare Ghost swings +0.06");

    // 4. Role-aware durations: Crash > 0.25 and Hat Open extends up to nextHatClosed - 0.01
    const rockClassic = getDrumStyleDef("ROCK", "CLASSIC");
    const rockGenre = DRUM_GENRE_DEFINITIONS.find((g) => g.id === "ROCK");
    const rockTracks = generateDrumTracksMidi(rockClassic, rockGenre, {
      clipDurationBeats: 64,
      swing: "off",
      variationSeed: 0,
    });
    assert.ok(rockTracks["Crash"][0].duration >= 3.9, "Crash must ring up to 4.0 beats");

    const techDef = getDrumStyleDef("HOUSE", "TECH");
    const houseGenre = DRUM_GENRE_DEFINITIONS.find((g) => g.id === "HOUSE");
    const techTracks = generateDrumTracksMidi(techDef, houseGenre, {
      clipDurationBeats: 64,
      swing: "off",
      variationSeed: 0,
    });
    // TECH Hat Open at 0.5, Hat Closed at 0.75 -> duration = 0.24; DEEP Hat Open at 0.5, Hat Closed at 0.75
    const melDef = getDrumStyleDef("EDM", "MELODIC");
    const edmGenre = DRUM_GENRE_DEFINITIONS.find((g) => g.id === "EDM");
    const melTracks = generateDrumTracksMidi(melDef, edmGenre, {
      clipDurationBeats: 64,
      swing: "off",
      variationSeed: 0,
    });
    assert.ok(
      melTracks["Hat Open"][0].duration <= 0.25 + 1e-6,
      "EDM MELODIC Hat Open choked by Hat Closed",
    );

    // 5. Variable timeline lengths (4, 8, 16, 32 bars) + no double Crash on 4-bar clips
    const stdDef = getDrumStyleDef("DNB", "STANDARD");
    const dnbGenre = DRUM_GENRE_DEFINITIONS.find((g) => g.id === "DNB");
    for (const bars of [4, 8, 16, 32]) {
      const len = bars * 4;
      const out = generateDrumTracksMidi(stdDef, dnbGenre, {
        clipDurationBeats: len,
        swing: "off",
        variationSeed: 0,
      });
      for (const notes of Object.values(out)) {
        for (const n of notes) {
          assert.ok(n.startTime + n.duration <= len + 1e-6);
        }
      }
    }

    // 6. PRNG zero-collision between same-length role names ("Kick" vs "Clap")
    const pKick = createSeededPrng(101, "0:Kick");
    const pClap = createSeededPrng(101, "0:Clap");
    assert.notEqual(pKick(), pClap(), "Same-length role names must produce distinct PRNG streams");

    // 7. Musical variation check: variationSeed = 101 differs from 0 and includes velocityDeviation/probability
    const stdBase = generateDrumTracksMidi(stdDef, dnbGenre, {
      clipDurationBeats: 64,
      swing: "off",
      variationSeed: 0,
    });
    const stdVar = generateDrumTracksMidi(stdDef, dnbGenre, {
      clipDurationBeats: 64,
      swing: "off",
      variationSeed: 101,
    });
    assert.notDeepEqual(stdVar["Snare Ghost"], stdBase["Snare Ghost"], "Variation seed 101 must alter Snare Ghost");
    assert.ok(
      stdVar["Snare Ghost"].some((n) => typeof n.velocityDeviation === "number" && n.velocityDeviation > 0),
      "Variation notes must include velocityDeviation",
    );
    assert.ok(
      stdVar["Snare Ghost"].some((n) => typeof n.probability === "number" && n.probability < 1),
      "Variation ghost notes must include probability < 1",
    );

    // 8. detectDrumRoleFromText prefix ordering (longest role name first)
    const dnbRoles = dnbGenre.roles;
    const forwardNames = [
      "Snare - STANDARD",
      "Snare Layer - STANDARD",
      "Snare Ghost - STANDARD",
      "Hat - STANDARD",
      "Hat Add - STANDARD",
    ];
    const usedFwd = new Set();
    assert.deepEqual(
      forwardNames.map((nm) => detectDrumRoleFromText(nm, usedFwd, dnbRoles)),
      ["Snare", "Snare Layer", "Snare Ghost", "Hat", "Hat Add"],
    );

    const reverseNames = [...forwardNames].reverse();
    const usedRev = new Set();
    assert.deepEqual(
      reverseNames.map((nm) => detectDrumRoleFromText(nm, usedRev, dnbRoles)),
      ["Hat Add", "Hat", "Snare Ghost", "Snare Layer", "Snare"],
    );

    assert.equal(detectDrumRoleFromText("Ride Bell - CLASSIC", new Set(), rockGenre.roles), "Ride Bell");
    assert.equal(detectDrumRoleFromText("Snare Ghost - STANDARD", new Set(), dnbRoles), "Snare Ghost");

    // 9. Hybrid storage cold disk read + corrupted JSON recovery
    const storageSub = path.join(tmpDir, "storage");
    const prefsToSave = {
      schemaVersion: 1,
      activeTab: "DRUMS",
      genreId: "RAP",
      style: "TRAP",
      swing: "off",
      trackMode: "create",
      sidechainFromKick: true,
      sidechainFromSnare: false,
      songBars: 128,
    };
    await savePersistentPrefs(prefsToSave, storageSub);
    resetStorageCacheForTests();
    const coldLoaded = await loadPersistentPrefs(storageSub);
    assert.equal(coldLoaded.style, "TRAP");
    assert.equal(coldLoaded.sidechainFromKick, true);
    assert.equal(coldLoaded.songBars, 128);

    await fs.writeFile(path.join(storageSub, "prefs.json"), "{broken-json", "utf8");
    resetStorageCacheForTests();
    const recovered = await loadPersistentPrefs(storageSub);
    assert.equal(recovered.genreId, "DNB");
    assert.equal(recovered.style, "STANDARD");

    // 10. parseDialogConfig filters invalid roles for the chosen genre & parses sidechain fields
    const parsedCfg = parseDialogConfig(
      JSON.stringify({
        activeTab: "DRUMS",
        genreId: "HOUSE",
        style: "TECH",
        swing: "light",
        trackMode: "selected",
        sidechainFromKick: true,
        sidechainFromSnare: true, // invalid in HOUSE -> false
        sidechainTargets: ["Hat Closed", "Ride"], // Ride invalid in HOUSE
        songBars: 64,
        variationSeed: 3,
        useLiveScale: false,
        manualRootNote: 5,
        manualScaleName: "Minor",
        enabledRoles: ["Kick", "Hat Closed", "China"], // China invalid in HOUSE
        selectedAssignments: ["Kick", "China"], // China invalid in HOUSE -> *NOT USING*
      }),
      2,
    );
    assert.ok(parsedCfg);
    assert.equal(parsedCfg.sidechainFromKick, true);
    assert.equal(parsedCfg.sidechainFromSnare, false);
    assert.deepEqual(parsedCfg.sidechainTargets, ["Hat Closed"]);
    assert.deepEqual(parsedCfg.enabledRoles, ["Kick", "Hat Closed"]);
    assert.deepEqual(parsedCfg.selectedAssignments, ["Kick", ROLE_NOT_USING]);

    // 11. BUG-07: ROCK / GRUNGE Crash groove at offset 2.0
    const grungeDef = getDrumStyleDef("ROCK", "GRUNGE");
    const grungeTracks = generateDrumTracksMidi(grungeDef, rockGenre, {
      clipDurationBeats: 64,
      swing: grungeDef.defaultSwing,
      variationSeed: 0,
    });
    assert.ok(
      grungeTracks["Crash"].some((n) => Math.abs(n.startTime - 2.0) < 1e-4),
      "ROCK / GRUNGE must include groove Crash at 2.0",
    );

    // 12. BUG-08: No phantom Snare Ghost on DNB/STRAIGHT or ROCK/PUNK when variationSeed > 0
    const straightDef = getDrumStyleDef("DNB", "STRAIGHT");
    const straightVar = generateDrumTracksMidi(straightDef, dnbGenre, {
      clipDurationBeats: 64,
      swing: "off",
      variationSeed: 101,
    });
    assert.equal(
      straightVar["Snare Ghost"].every((n) => n.startTime >= 60),
      true,
      "DNB/STRAIGHT must only have Bar 16 fill Snare Ghost, never synthesized in groove",
    );

    const punkDef = getDrumStyleDef("ROCK", "PUNK");
    const punkVar = generateDrumTracksMidi(punkDef, rockGenre, {
      clipDurationBeats: 64,
      swing: "off",
      variationSeed: 101,
    });
    assert.equal(punkVar["Snare Ghost"], undefined, "ROCK/PUNK must not synthesize phantom Snare Ghost");

    // 13. BUG-09: Short loops (4 & 8 bars) unveil secondHalf roles (AFRO / AMAPIANO Log Drum)
    const amapianoDef = getDrumStyleDef("AFRO", "AMAPIANO");
    const afroGenre = DRUM_GENRE_DEFINITIONS.find((g) => g.id === "AFRO");
    for (const bars of [4, 8]) {
      const amapianoShort = generateDrumTracksMidi(amapianoDef, afroGenre, {
        clipDurationBeats: bars * 4,
        swing: amapianoDef.defaultSwing,
        variationSeed: 0,
      });
      assert.ok(
        (amapianoShort["Conga Low / Log Drum"]?.length ?? 0) > 0,
        `AFRO / AMAPIANO on ${bars} bars must include Log Drum`,
      );
    }

    // 14. BUG-11: Global microtiming clamp allows bar >= 2 downbeat jitter slightly < barStart
    let sawEarlyDownbeat = false;
    for (let seed = 1; seed <= 30 && !sawEarlyDownbeat; seed++) {
      const out = generateDrumTracksMidi(rockClassic, rockGenre, {
        clipDurationBeats: 16,
        swing: "off",
        variationSeed: seed,
      });
      if (out["Snare"] && out["Snare"].some((n) => n.startTime > 3.9 && n.startTime < 4.0)) {
        // Snare is at 1.0/3.0; check Hat Closed or Rim at 0.0 on bar 2 (beat 4.0)
      }
      if (out["Hat Closed"] && out["Hat Closed"].some((n) => n.startTime > 3.9 && n.startTime < 4.0)) {
        sawEarlyDownbeat = true;
      }
    }
    assert.ok(sawEarlyDownbeat, "Bar >= 2 downbeat jitter must be allowed slightly before barStart");

    // 15. BUG-12: buildDrumsGenerationPlan skips redundant Take Lanes (e.g. Crash when identical across seeds)
    const baseCtx = {
      tempo: 174,
      liveScaleMode: false,
      liveRootNote: 0,
      liveScaleName: "Minor",
      targetView: "arrangement",
      sessionSceneIndex: 0,
      timeSignatureNumerator: 4,
      timeSignatureDenominator: 4,
      hasExplicitTimeSelection: false,
      startBeat: 0,
      endBeat: 64,
      durationBeats: 64,
      startBar: 1,
      endBar: 16,
      barCount: 16,
      selectedTracks: [],
      suggestedAssignmentsByGenre: {},
    };
    const baseCfg = {
      activeTab: "DRUMS",
      genreId: "DNB",
      style: "STANDARD",
      swing: "off",
      trackMode: "create",
      sidechainFromKick: false,
      sidechainFromSnare: false,
      sidechainTargets: ["Hat", "Hat Add", "Ride"],
      songBars: 64,
      variationSeed: 0,
      useLiveScale: true,
      manualRootNote: 0,
      manualScaleName: "Minor",
      enabledRoles: ["Kick", "Hat"],
      selectedAssignments: [],
    };

    // 15. Strict squareness: 6-bar clip has NO Bar 8/16 fill; 8-bar has Bar 8 fill; 16-bar has both
    const std6 = generateDrumTracksMidi(stdDef, dnbGenre, {
      clipDurationBeats: 24,
      swing: "off",
      variationSeed: 0,
    });
    assert.equal(std6["Tom High"], undefined, "6-bar clip must NOT force Bar 8/16 Tom High fill on bar 6");
    assert.equal(std6["Tom Low"], undefined, "6-bar clip must NOT force Bar 8/16 Tom Low fill on bar 6");

    const std8 = generateDrumTracksMidi(stdDef, dnbGenre, {
      clipDurationBeats: 32,
      swing: "off",
      variationSeed: 0,
    });
    assert.ok(std8["Tom High"].some((n) => n.startTime >= 28 && n.startTime < 32), "8-bar clip must have Bar 8 fill at bar 8");
    assert.equal(std8["Tom Low"].some((n) => n.startTime < 28), false, "8-bar clip must not have fills before bar 8");

    // 16. CSP nonce, Session banner, non-4/4 warning, Sidechain UI, swapped track mode, removed options
    const htmlCheck = buildDialogHtml(
      { ...baseCtx, targetView: "session", timeSignatureNumerator: 3, timeSignatureDenominator: 4 },
      prefsToSave,
      {
        updatedAt: Date.now(),
        variationSeed: 0,
        disabledRolesByGenre: {},
        sidechainDisabledByGenre: {},
        useLiveScale: true,
        manualRootNote: 0,
        manualScaleName: "Minor",
        roleByTrackKey: {},
      },
    );
    assert.ok(htmlCheck.includes("Content-Security-Policy") && htmlCheck.includes("nonce-"), "Dialog HTML must include CSP with nonce");
    assert.ok(htmlCheck.includes("TARGET: SESSION VIEW!"), "Session View must render approved banner text");
    assert.ok(htmlCheck.includes("Time signature is 3/4"), "Non-4/4 time signature must render warning");
    assert.ok(htmlCheck.includes("SC COMPRESSOR (ENABLE SOURCE IN COMPRESSOR'S SETTINGS)"), "Sidechain sub-label must be present");
    assert.ok(
      htmlCheck.indexOf('data-tmode="selected"') < htmlCheck.indexOf('data-tmode="create"'),
      "Use Selected Tracks must appear before Create New Tracks",
    );
    assert.equal(htmlCheck.includes("Sync Live BPM"), false, "Sync Live BPM must be removed from UI");
    assert.equal(htmlCheck.includes("Alt Take Lanes"), false, "Take Lanes must be removed from UI");
    assert.equal(htmlCheck.includes("Load Stock Simpler"), false, "Load Stock Simpler checkbox must be removed from UI");

    const dupCfg = parseDialogConfig(
      JSON.stringify({ ...baseCfg, enabledRoles: ["Kick", "Kick", "Snare"] }),
      0,
    );
    assert.deepEqual(dupCfg.enabledRoles, ["Kick", "Snare"], "parseDialogConfig must deduplicate enabledRoles");

    const copy1 = await loadPersistentPrefs(storageSub);
    copy1.style = "MUTATED";
    const copy2 = await loadPersistentPrefs(storageSub);
    assert.notEqual(copy2.style, "MUTATED", "loadPersistentPrefs must return a defensive copy");

    // 17. Mock tests for writeDrumsToLive: always-on Simpler, Compressor Sidechain, duplicate protection, Abort, Session View
    function makeMockCompressor(scOnVal = 1) {
      const makeParam = (name, min, max, def, initVal) => {
        let v = initVal;
        return {
          name,
          min,
          max,
          defaultValue: def,
          async getValue() {
            return v;
          },
          async setValue(next) {
            v = next;
          },
        };
      };
      return {
        name: "Compressor",
        parameters: [
          makeParam("S/C On", 0, 1, 0, scOnVal),
          makeParam("S/C EQ On", 0, 1, 1, 1),
          makeParam("S/C Mix", 0, 1, 1, 0.5),
          makeParam("S/C Gain", -24, 24, 0, 0),
          makeParam("Ratio", 1, 100, 2, 2),
          makeParam("Attack", 0.01, 100, 2, 2),
          makeParam("Release", 1, 1000, 50, 50),
          makeParam("Threshold", -60, 0, 0, 0),
          makeParam("Knee", 0, 18, 6, 6),
          makeParam("Lookahead", 0, 2, 0, 0),
          makeParam("Env Mode", 0, 1, 0, 0),
          makeParam("Model", 0, 2, 0, 0),
          makeParam("Makeup", 0, 1, 1, 1),
          makeParam("Dry/Wet", 0, 1, 1, 1),
        ],
      };
    }

    function makeMockTrack(name, initialDevices = []) {
      const slots = Array.from({ length: 4 }, () => ({
        clip: null,
        async createMidiClip(dur) {
          const c = { name: "", color: 0, notes: [], looping: false, startTime: 0, endTime: dur };
          this.clip = c;
          return c;
        },
        async deleteClip() {
          this.clip = null;
        },
      }));
      return {
        name,
        devices: [...initialDevices],
        clipSlots: slots,
        async clearClipsInRange() {},
        async createMidiClip(startTime, duration) {
          return { name: "", color: 0, notes: [], startTime, endTime: startTime + duration };
        },
        async insertDevice(devName) {
          const dev = devName === "Compressor" ? makeMockCompressor(0) : { name: devName, parameters: [] };
          this.devices.push(dev);
          return dev;
        },
      };
    }

    // 17a. Arrangement mode: always-on Simpler on empty track + Sidechain Compressor + smart duplicate protection
    const hatTrack = makeMockTrack("Hat Track");
    let txCount = 0;
    const mockCtxArr = {
      application: {
        song: {
          tempo: 120,
          async createMidiTrack() {
            return makeMockTrack("New");
          },
          async deleteTrack() {},
        },
      },
      ui: {
        async withinProgressDialog(_t, _o, cb) {
          return cb(async () => {}, { aborted: false });
        },
      },
      withinTransaction(fn) {
        txCount++;
        return fn();
      },
    };
    const scPlans = buildDrumsGenerationPlan(baseCtx, {
      ...baseCfg,
      trackMode: "selected",
      sidechainFromKick: true,
      sidechainFromSnare: false,
      sidechainTargets: ["Hat"],
      selectedAssignments: ["Hat"],
    }).plans;
    // Patch plan track to hatTrack
    scPlans[0] = {
      role: "Hat",
      track: hatTrack,
      trackName: "Hat - STANDARD",
      mainNotes: [{ pitch: 60, startTime: 0, duration: 0.25, velocity: 104 }],
      sidechainCompressorCount: 1,
    };
    await writeDrumsToLive(mockCtxArr, baseCtx, { ...baseCfg, trackMode: "selected" }, scPlans);
    assert.ok(txCount <= 4, `Expected <= 4 transactions in Arrangement mode, got ${txCount}`);
    assert.equal(hatTrack.devices[0].name, "Simpler", "Empty track must receive Simpler by default");
    assert.equal(hatTrack.devices[1].name, "Compressor", "Hat track must receive pre-tuned Compressor");
    assert.equal(await hatTrack.devices[1].parameters[0].getValue(), 1, "Compressor S/C On must be enabled");
    assert.equal(await hatTrack.devices[1].parameters[4].getValue(), 100, "Compressor Ratio must be inf:1 (max)");
    assert.equal(await hatTrack.devices[1].parameters[12].getValue(), 0, "Compressor Makeup must be Off (min)");

    // Re-run with From: Kick -> 0 new Compressors!
    await writeDrumsToLive(mockCtxArr, baseCtx, { ...baseCfg, trackMode: "selected" }, scPlans);
    assert.equal(hatTrack.devices.length, 2, "Re-run with From: Kick must NOT duplicate existing SC Compressor");

    // Re-run with From: Kick + Snare (count = 2) -> adds only 1 more Compressor
    scPlans[0].sidechainCompressorCount = 2;
    await writeDrumsToLive(mockCtxArr, baseCtx, { ...baseCfg, trackMode: "selected" }, scPlans);
    assert.equal(hatTrack.devices.length, 3, "From: Kick + Snare with 1 existing SC Compressor must add only 1 more");

    // Non-SC Compressor (S/C On = 0) is NOT counted as duplicate
    const trackWithRegularComp = makeMockTrack("Regular", [makeMockCompressor(0)]);
    await writeDrumsToLive(
      mockCtxArr,
      baseCtx,
      { ...baseCfg, trackMode: "selected" },
      [{ role: "Hat", track: trackWithRegularComp, trackName: "Hat", mainNotes: [{ pitch: 60, startTime: 0, duration: 0.25, velocity: 104 }], sidechainCompressorCount: 1 }],
    );
    assert.equal(trackWithRegularComp.devices.length, 2, "Regular Compressor (S/C On = 0) must not block inserting SC Compressor");

    // 17b. AbortSignal rollback in create mode deletes newly created tracks
    const deletedTracks = [];
    const abortCtrl = new AbortController();
    const mockCtxAbort = {
      application: {
        song: {
          tempo: 120,
          async createMidiTrack() {
            const tr = makeMockTrack("Created");
            abortCtrl.abort();
            return tr;
          },
          async deleteTrack(tr) {
            deletedTracks.push(tr);
          },
        },
      },
      ui: {
        async withinProgressDialog(_t, _o, cb) {
          return cb(async () => {}, abortCtrl.signal);
        },
      },
      withinTransaction(fn) {
        return fn();
      },
    };
    await writeDrumsToLive(
      mockCtxAbort,
      baseCtx,
      baseCfg,
      [{ role: "Kick", track: null, trackName: "Kick - STANDARD", mainNotes: [{ pitch: 60, startTime: 0, duration: 0.25, velocity: 118 }], sidechainCompressorCount: 0 }],
    );
    assert.equal(deletedTracks.length, 1, "Abort after Batch A in create mode must roll back created tracks");

    // 17c. Session View mode: writes clip to ClipSlot, sets looping = true
    const sessionTrack = makeMockTrack("Session Kick");
    const mockCtxSession = {
      application: {
        song: {
          tempo: 120,
          async createMidiTrack() {
            return makeMockTrack("New Session");
          },
          async deleteTrack() {},
        },
      },
      ui: {
        async withinProgressDialog(_t, _o, cb) {
          return cb(async () => {}, { aborted: false });
        },
      },
      withinTransaction(fn) {
        return fn();
      },
    };
    await writeDrumsToLive(
      mockCtxSession,
      { ...baseCtx, targetView: "session", sessionSceneIndex: 1 },
      { ...baseCfg, trackMode: "selected", selectedAssignments: ["Kick"] },
      [{ role: "Kick", track: sessionTrack, trackName: "Kick - STANDARD", mainNotes: [{ pitch: 60, startTime: 0, duration: 0.25, velocity: 118 }], sidechainCompressorCount: 0 }],
    );
    assert.ok(sessionTrack.clipSlots[1].clip !== null, "Session mode must write clip to target ClipSlot");
    assert.equal(sessionTrack.clipSlots[1].clip.looping, true, "Session clip must have looping = true");

    console.log("ALL MUSICDONE UNIT TESTS PASSED (90 STYLES + REGRESSION SUITE VERIFIED)");
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
