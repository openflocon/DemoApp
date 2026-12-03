---
name: film-flocon-video
description: Use when shooting, re-shooting or editing one of the Flocon promo videos (V1 network, V2 prefs/DB, V3 Claude + MCP) in this repo — synced device + desktop capture, Flocon Desktop driven by computer-use, Remotion edit and render.
---

# Film a Flocon promo video

Read `docs/HANDOFF.md` first (context, preferences, state). Storyboard: `video/STORYBOARD.md`.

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
   (V3 terminal take: `--window Terminal` or `iTerm2`.)
3. Read the flow's `cue` lines (seconds from the sync marker, ≈1.5 s after start): those are the desktop actions. Play them with one timed `computer_batch` (`wait` steps between clicks/scrolls/typing). Coordinates are screen points and depend on where the Flocon window sits: take a screenshot first and adjust.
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

- Spec: `video/src/videos/<shot>.ts` (`deviceOffsetMs`, `desktopPt`, `zooms`, `captions`, `segments`). Use `segments` to cut dead waits (e.g. tap → row appears); freeze the device inside a cut if needed.
- Zoom rects: fill the frame with the useful part; keep key content out of the lower-right corner (device inset in 4:5).
- `cd video && npx vitest run && npx remotion render <shot>-4x5 out/<shot>-4x5.mp4`
- Extract stills at the key beats and look at them before sending the MP4 to the user.

## 5. Commit

Once the user approves, copy the render to `video/renders/<shot>-4x5.mp4` (versioned). Local commit, author `champigny.florent@gmail.com`, no attribution lines, e.g. `feat: [VIDEO] v1 network`. Update the State table in `docs/HANDOFF.md` and the ledger. **Ask before pushing or releasing.**
