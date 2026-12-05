# Handoff: Flocon promo videos

Everything another agent session needs to pick up the video work. The step-by-step take procedure lives in the repo skill `.claude/skills/film-flocon-video/SKILL.md`.

## Context

- **Goal:** 3 short videos (LinkedIn / X, later the docs) that make mobile devs want to try Flocon. Device and desktop are shown together.
- **Design (authoritative):** `openflocon/Flocon` → `internal-docs/plans/2026-12-02-tutorial-videos-design.md`
- **Plan (Tasks 0–10):** same folder, `2026-12-02-tutorial-videos-plan.md`
- **Storyboard (validated by the user):** `video/STORYBOARD.md`
- **Progress ledger** (local, git-ignored): `.superpowers/sdd/2026-12-02-tutorial-videos-plan/progress.md`. It holds every ruling and deferred minor finding. Trust it and `git log` over memory.

| Video | Title | Climax |
|---|---|---|
| V1 | See what your app really sends | Tap a product, the request shows up live; body, headers, filter |
| V2 | Open your app's guts | Read `cart_items` / `orders`, flip `isPremium` → the paywall disappears |
| V3 | Ask Claude about your network calls | Claude Code + Flocon MCP finds why "Aurora Lamp" shows €0.00 (`products/27.json` has `price: null`) |

Each video: 4:5 (1080×1350), 30–45 s, burned-in English captions, no voice-over, 2 s end card with the Flocon logo and `github.com/openflocon/Flocon`.

## User preferences (binding)

- Commit author `champigny.florent@gmail.com` (repo-local `user.email`). No Claude attribution lines in commits or PRs. No employer references anywhere.
- App, catalog, captions and Flocon Desktop UI are in **English**. Talk to the user in French.
- **Ask before every push, release or publish.** Local commits are fine.
- Don't change macOS system settings. The user enables Do Not Disturb themselves before filming.
- Never approve a permission prompt on the user's behalf.

## Repo layout

| Path | What |
|---|---|
| `api/` | `generate.mjs` builds the static JSON API into `api/dist/` (no npm deps). Photos in `api/photos/`, copied to `api/dist/images/`. Served by GitHub Pages from branch `feat/demo-app`, root `/`: `https://openflocon.github.io/DemoApp/api/dist/` |
| `app/` | Android Compose app "Flocon Shop" (`io.openflocon.demoshop`). Flocon SDK **2.0.0** (2.0.1–2.0.3 are not on Maven Central). OkHttp/Retrofit/Coil share one client with `FloconOkhttpInterceptor`. Room `shop.db` (`cart_items`, `orders`), prefs `user_prefs` (`isPremium`…) |
| `app/src/debug/` | Debug-only helpers: `SyncActivity` (deeplink `floconshop://sync`, white flash + GET `sync.json`), broadcast `io.openflocon.demoshop.BROWSE_ALL` (≈124 calls, app process must be running) |
| `video/` | Remotion 4 project. `src/videos/v{1,2,3}.ts` are the specs; `PromoVideo.tsx` the template; `layout.ts` (+ vitest) zoom/caption math |
| `video/scripts/` | Capture: `prepare-stage.sh`, `record.sh`, `sync-check.mjs`, `flows/*.sh` |
| `video/public/rushes/<shot>/` | Raw takes: `desktop.mov`, `device.mp4` (30 fps CFR), `t0.json`. The rushes a final cut uses are versioned (un-ignored one by one in `.gitignore`, plain git, files < 25 MB); backups and `device-vfr.mp4` stay local |
| `video/out/` | Working renders and stills (git-ignored) |
| `video/renders/` | Validated final MP4s, versioned (copy from `video/out/` once the user approves a video) |

Deeplinks: `floconshop://catalog | product/{id} | cart | account | sync`.

## Environment

- AVD `FloconDemo` (pixel_8, android-35 google_apis arm64). See `docs/PREREQUISITES.md`.
- Flocon Desktop 2.0.3, UI in English, window ≈1708×1064 pt (not resizable by script: AppleScript has no Accessibility grant, so the template adapts via `desktopPt`).
- `scrcpy`, `ffmpeg` (no `drawtext` filter; no PIL), Node for Remotion.
- Screen-recording permission is granted to the terminal.

## Video spec model (`video/src/videos/*.ts`)

- `desktopPt` = window size in points, `rushScale` = 2 (Retina).
- `deviceOffsetMs` comes from `t0.json` (written by `sync-check.mjs`).
- `zooms`: timed rects on the desktop rush (keep key content out of the lower-right corner: the device inset covers it in 4:5).
- `captions`: timed English text.
- `segments`: concatenate pieces of the rushes to cut dead time; the device can be frozen during a segment.
- Compositions: `v1-4x5` … and `*-16x9` (doc bonus, same rushes).

Render: `cd video && npx remotion render v1-4x5 out/v1-4x5.mp4`. Tests: `npx vitest run`.

## Filming: what bit us

- Flocon Desktop clicks can't be scripted from the shell. They are driven live with computer-use **full-screen** tools (`computer_batch`) in a timed sequence while `record.sh` runs in the background.
- Background `app_*` computer-use tools fail inside the Flocon detail panel and the Filter field. Use full-screen control.
- `request_full_control` must be called from the **main session** (a subagent's request expires unseen). Tell the user to approve the card.
- `screencapture -R` captured overlapping windows → `record.sh` uses `-l<windowID>` (window only).
- Flocon's network list fills late with page-1 calls: clear it twice before starting a take.
- Resolve device coordinates (`resolve` in `flows/lib.sh`, uiautomator dump ≈1–2 s) **before** the cue, and re-resolve after scrolling back to a known position.
- Emulator lost DNS once ("Oops, something went wrong", `ping` unknown host): restart it with `emulator -avd FloconDemo -no-audio -dns-server 8.8.8.8`.
- `show_touches` is turned on by `prepare-stage.sh` so taps are visible on the device rush.
- computer-use `double_click` does not trigger a Compose double-click: send `left_mouse_down`/`left_mouse_up` twice, fast.
- Flocon closes the open DB tabs when you leave the Database screen: reopen the table after coming back.
- A macOS notification pop-up can block computer-use mid-take: turn on Do Not Disturb before shooting.

## State (2026-12-05)

| Task | State |
|---|---|
| 0–6 | Done: prerequisites, API (live on Pages), app, capture scripts, storyboard, template, English UI, real photos |
| 7 — V1 | **Validated by the user.** Rushes `v1` + desktop pickup `v1-headers`; final cut `video/renders/v1-4x5.mp4` (35.6 s), zoom-outs on the scroll and filter shots. Known limit: the show-taps dot is not visible (adb taps last < 1 frame) |
| 8 — V2 | **Validated by the user.** Rush `v2`; final cut `video/renders/v2-4x5.mp4` (32.1 s with end card). The sync marker misfired (measured offset -2367 put the paywall change 1.8 s before the click): `deviceOffsetMs` set by hand to -320 (device reacts 0.27-0.33 s after the toggle). Beat "Change it in the app. It updates." dropped (qty changed before `cart_items` was open); the user accepted the cut without it |
| 9 — V3 | **First cut rendered, awaiting user review** (`video/out/v3-4x5.mp4`, 30.3 s + end card). Rushes `v3-terminal` (iTerm 843x774 pt; first 1.8 s unusable: failed launch, trust dialog, `/Users` prompts, never shown) + `v3-flocon` (1708x1064 pt; sync-check failed, list not empty). Device static on Aurora Lamp €0.00 in both: held at 1.0 s (before the white flash). Segments may now carry their own `desktopPt` (per-shot window size). Launcher `video/scripts/flows/v3-claude.sh ["prompt"]` (clean session, Flocon MCP only, `--append-system-prompt` forces English); the user runs it and types in iTerm himself (computer-use cannot type in terminals). The prompt was passed as an argument, so it is never seen being typed. Not done: ⏩ 2× speed-up (jump cuts instead); rushes not versioned, no copy to `video/renders` until the user approves |
| 10 — Delivery | 16:9 renders, README, push, GitHub release `videos-v1` with final MP4s **after user OK** |

Then a final whole-branch review (deferred minors are listed in the ledger).

Validation points with the user: V1 first cut before shooting V2/V3; each final render.
