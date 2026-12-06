---
name: film-flocon-video
description: Use when shooting, re-shooting or editing one of the Flocon promo videos (V1 network, V2 database, V3 Claude + MCP) in this repo — synced device + desktop capture, Flocon Desktop driven by computer-use, Remotion edit and render.
---

# Film a Flocon promo video

Read `docs/HANDOFF.md` first (context, preferences, state). Storyboard: `docs/plans/2026-12-05-promo-videos-scenes-design.md`.

## 1. Stage

1. Emulator `FloconDemo` running, debug app installed (`./gradlew :app:installDebug`), Flocon Desktop 2.0.3 open and connected.
2. Ask the user to turn on Do Not Disturb (never change macOS settings yourself).
3. `video/scripts/prepare-stage.sh` — demo status bar (09:41), light theme, `show_touches` on.
4. Reset app state: `adb shell pm clear io.openflocon.demoshop`, then open the start screen of the flow (e.g. `adb shell am start -a android.intent.action.VIEW -d floconshop://catalog io.openflocon.demoshop`). Wait for images to load.
5. In Flocon, clear the Network list, wait 2 s, clear again (late page-1 calls).

## 2. Take

1. From the **main session**: `request_access` for Flocon, then `request_full_control`. Tell the user to approve the card. Background `app_*` tools don't work in the detail panel or the Filter field.
2. Start the recorder in the background (Bash `run_in_background`):
   `video/scripts/record.sh --stop file <shot> video/scripts/flows/<shot>.sh`
   (V3 terminal take: flow `flows/v3-terminal.sh`, `--window Terminal` or `iTerm2`.)
3. Read the flow's `cue` lines (seconds from the sync marker, ≈1.5 s after start): those are the desktop actions. Play them with one timed `computer_batch` (`wait` steps between clicks/scrolls/typing). Coordinates are screen points and depend on where the Flocon window sits: take a screenshot first and adjust.
   Pitfalls: the user must be at the Mac (Remote Control can't approve full control; a locked screen blocks `app_*` clicks). In Flocon, a double-click is two `left_click` in one batch (`double_click` registers as two single clicks). Move the mouse off the content after each click (the capture records the cursor). Typing in a terminal is the user's job (computer use can't). Flows should poll for the desktop action their device beats depend on (see `flows/v2-neg.sh`). More in `docs/HANDOFF.md`.
4. When the flow prints `END` and the last desktop beat is held ~2 s: `touch video/public/rushes/<shot>/stop`, then `release_full_control`.
5. `node video/scripts/sync-check.mjs video/public/rushes/<shot>` — writes `deviceOffsetMs` into `t0.json`. Check its verdict.

## 3. Check the rush before editing

Contact sheet (no `drawtext`/PIL available):
```bash
mkdir -p /tmp/cs && ffmpeg -loglevel error -i video/public/rushes/<shot>/desktop.mov -vf fps=1,scale=400:-1 /tmp/cs/%02d.png
ffmpeg -loglevel error -y -i /tmp/cs/%02d.png -vf tile=6x5 /tmp/cs-sheet.png
```
Same for `device.mp4`. Look for: missed taps (`WARN: node not found` in the take log), empty Flocon list, wrong row opened. Re-shoot rather than patch in the edit.

## 4. Edit and render

Scene template (`video/src/scenes/`).

- Spec: a `ScenesSpec` in `video/src/scenes/videos/<v>.ts` (v1, v2, v3), a list of scenes of kind `title` (optional `columns`), `situation`, `window`, `proof`, `xray`, `end`. Types in `src/scenes/spec.ts`; headline cap 8 words.
- Rush entry in the `SHOTS` registry (`src/scenes/shots.ts`): `pt`, `scale`, `deviceOffsetMs`, `desktopMs`, `deviceMs`, `flashMs`, `cleanFromMs`. Measure `desktopMs`/`deviceMs` with `ffprobe` (durations); `flashMs` is the whole sync interstitial of the device rush (blank screen + white flash): find it with `ffmpeg -i device.mp4 -vf signalstats,metadata=print` (YAVG jumps) and pad 100 ms each side. Set `deviceOffsetMs` by hand if `sync-check.mjs` is ~2 s too negative: pick a causal event (cause on one rush, effect on the other) and write the reasoning in the `shots.ts` comment.
- Composition `<v>-scenes` in `src/Root.tsx`.
- `cd video && npx vitest run` (includes `validateSpec` = `[]`), then `npx remotion render <v>-scenes out/<v>-scenes.mp4`.
- Extract a still at every scene and look at them before sending the MP4 to the user.

## 5. Commit

Once the user approves, copy the render to `video/renders/<v>-4x5.mp4` (versioned). Local commit, author `champigny.florent@gmail.com`, no attribution lines, e.g. `feat: [VIDEO] v1 network`. Update the State table in `docs/HANDOFF.md` and the ledger. **Ask before pushing or releasing.**
