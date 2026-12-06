# Handoff: Flocon promo videos

Everything another agent session needs to pick up the video work. The step-by-step take procedure lives in the repo skill `.claude/skills/film-flocon-video/SKILL.md`.

## Context

- **Goal:** 3 short videos (LinkedIn / X, later the docs) that make mobile devs want to try Flocon. Device and desktop are shown together.
- **Design (authoritative):** `openflocon/Flocon` → `internal-docs/plans/2026-12-02-tutorial-videos-design.md`
- **Plan (Tasks 0–10):** same folder, `2026-12-02-tutorial-videos-plan.md`
- **Storyboard (validated by the user):** `video/STORYBOARD.md`
- **Progress ledger** (local, git-ignored): `.superpowers/sdd/2026-12-05-promo-videos-scenes-plan/progress.md` (scene cuts; the older `2026-12-02-tutorial-videos-plan` ledger covers the first template). It holds every ruling and deferred minor finding. Trust it and `git log` over memory.

| Video | Title | Climax |
|---|---|---|
| V1 | Which calls does this screen make? | Open a product; every part of the page maps to a captured call (x-ray), bodies as proof |
| V2 | A weird state. How do you reproduce it? | Edit a cart qty to -2 in Flocon's Database screen → total €-10.80 in the app, the order lands in `orders` |
| V3 | Which call broke this price? | Claude Code + Flocon MCP finds why "Aurora Lamp" shows €0.00 (`products/27.json` has `price: null`) |

Each video: 4:5 (1080×1350), 30–45 s, burned-in English captions, no voice-over, 2 s end card with the Flocon logo and `github.com/openflocon/Flocon`.

## User preferences (binding)

- Commit author `champigny.florent@gmail.com` (repo-local `user.email`). No Claude attribution lines in commits or PRs. No employer references anywhere.
- App, catalog, captions and Flocon Desktop UI are in **English**. The user may ask for French in chat; everything on screen stays English.
- **Ask before every push, release or publish.** Local commits are fine.
- Don't change macOS system settings. The user enables Do Not Disturb themselves before filming.
- Never approve a permission prompt on the user's behalf.

## Repo layout

| Path | What |
|---|---|
| `api/` | `generate.mjs` builds the static JSON API into `api/dist/` (no npm deps). Photos in `api/photos/`, copied to `api/dist/images/`. Served by GitHub Pages from branch `feat/demo-app`, root `/`: `https://openflocon.github.io/DemoApp/api/dist/` |
| `app/` | Android Compose app "Flocon Shop" (`io.openflocon.demoshop`). Flocon SDK **2.0.0** (2.0.1–2.0.3 are not on Maven Central). OkHttp/Retrofit/Coil share one client with `FloconOkhttpInterceptor`. Room `shop.db` (`cart_items`, `orders`), prefs `user_prefs` (`isPremium`…) |
| `app/src/debug/` | Debug-only helpers: `SyncActivity` (deeplink `floconshop://sync`, white flash + GET `sync.json`), broadcast `io.openflocon.demoshop.BROWSE_ALL` (≈124 calls, app process must be running) |
| `video/` | Remotion 4 project. Scene template in `src/scenes/` (specs `src/scenes/videos/v{1,2,3}.ts`, compositions `v{1,2,3}-scenes` in `src/Root.tsx`). Legacy template (`src/PromoVideo.tsx`, `src/layout.ts` + test, `src/EndCard.tsx`, `src/videos/*`) still present until the user decides to delete it |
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

## Video spec model: the scene template (`video/src/scenes/`)

A video is a `ScenesSpec` (types in `spec.ts`): a list of scenes, each of one kind.

- Kinds: `title` (headline, optional `columns` = two lists under it, used by V2's storage screen), `situation`, `window`, `proof`, `xray`, `end`. Headline cap: 8 words.
- Rush timing and framing live in the `SHOTS` registry (`shots.ts`): `pt` (desktop window size in points), `scale` (2, Retina), `deviceOffsetMs`, `desktopMs`, `deviceMs`, `flashMs`.
- `validateSpec` (`validate.ts`, tested) must return `[]`.
- Specs: `src/scenes/videos/v1.ts`, `v2.ts`, `v3.ts`. Compositions: `v1-scenes`, `v2-scenes`, `v3-scenes`.

Render: `cd video && npx remotion render v1-scenes out/v1-scenes.mp4`. Tests: `npx vitest run`.

Legacy template (`PromoVideo.tsx`, `layout.ts`, `EndCard.tsx`, `src/videos/*`: `desktopPt`, `zooms`, `captions`, `segments`, `<shot>-4x5` compositions): no longer used by the kept cuts, kept until the user decides to delete it.

Design and plans: `docs/plans/2026-12-05-promo-videos-scenes-{design,plan}.md` (V4 idea under "Ideas for later": reproduce a bug through the Flocon MCP with an HTTP mock).

## Filming: what bit us

- Flocon Desktop clicks can't be scripted from the shell. They are driven live with computer-use **full-screen** tools (`computer_batch`) in a timed sequence while `record.sh` runs in the background.
- Background `app_*` computer-use tools fail inside the Flocon detail panel and the Filter field. Use full-screen control.
- `request_full_control` must be called from the **main session** (a subagent's request expires unseen). Tell the user to approve the card.
- `screencapture -R` captured overlapping windows → `record.sh` uses `-l<windowID>` (window only).
- Flocon's network list fills late with page-1 calls: clear it twice before starting a take.
- Resolve device coordinates (`resolve` in `flows/lib.sh`, uiautomator dump ≈1–2 s) **before** the cue, and re-resolve after scrolling back to a known position.
- Emulator lost DNS once ("Oops, something went wrong", `ping` unknown host): restart it with `emulator -avd FloconDemo -no-audio -dns-server 8.8.8.8`.
- `show_touches` is turned on by `prepare-stage.sh` so taps are visible on the device rush.
- In Flocon (Compose Desktop), a double-click is two `left_click` actions in one `computer_batch`; the `double_click` action registers as two single clicks. Table open = double-click the table name; cell edit = double-click the cell, cmd+a, type, Return.
- The Database tree in Flocon collapses when you leave the screen, and tabs close when the app reconnects (e.g. after `pm clear`): reopen the table.
- A macOS notification pop-up can block computer-use mid-take: turn on Do Not Disturb before shooting.
- Typing in a terminal is done by the user: computer use can't type in terminals (don't work around it with AppleScript).
- Claude's language in the V3 terminal take is forced with `--append-system-prompt`.
- Remote Control can't approve the full-screen control card, and a locked screen also blocks background (`app_*`) clicks: the user must be at the Mac.
- `sync-check.mjs` measures `deviceOffsetMs` ~2 s too negative on these takes: set it by hand from a causal event (cause on one rush, effect on the other) and write the reasoning in the `shots.ts` comment.
- Flocon's database edits go through the SDK's own SQLite connection: Room Flows don't re-emit, so the app screen must be re-opened (V2: Catalog, then Cart).
- The desktop capture records the mouse cursor: after each click, move the mouse off the content (V2 re-shoot: the cursor hid the edited cell).
- Make device beats wait for the desktop action they depend on (poll the DB/state in the flow script, see `flows/v2-neg.sh`), so the operator's lag can't reorder them.
- Re-shoot rather than patch.

## State (2026-12-06)

All three cuts are made with the scene template and **approved by the user**. Renders: `video/renders/v{1,2,3}-4x5.mp4` (4:5, 1080×1350, 30 fps).

| Video | Cut (spec `src/scenes/videos/<v>.ts`, composition `<v>-scenes`) | Rushes (`video/public/rushes/`) |
|---|---|---|
| V1 | "Which *calls* does this screen make?", 27.5 s | `v1b` |
| V2 | "A weird state. How do you *reproduce* it?", 28.9 s. Edit a cart qty to -2 in Flocon's Database screen, re-open the cart (total €-10.80), check out, order shows in Flocon `orders` and in the app's Account | `v2-neg` (flow `flows/v2-neg.sh`) |
| V3 | "Which call broke this price?", 31.7 s | `v3-terminal` + `v3-flocon` |

Older rushes `v1`, `v1-headers`, `v2` belong to the legacy template. Flow scripts: `video/scripts/flows/*.sh`; launcher `flows/v3-claude.sh ["prompt"]` (clean session, Flocon MCP only; the user types in iTerm himself).

Known limit (V1): the show-taps dot is not visible on the device rush (adb taps last < 1 frame).

| Next | State |
|---|---|
| Legacy template deletion | Waiting for the user's decision (`PromoVideo.tsx`, `layout.ts` + test, `EndCard.tsx`, `src/videos/`) |
| Delivery | 16:9 renders (not produced by the scene template), README, push, GitHub release `videos-v1` with final MP4s **after user OK** |
| V4 idea | Reproduce a bug through the Flocon MCP with an HTTP mock (see the design doc) |

Then a final whole-branch review.
