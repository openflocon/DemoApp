# Flocon promo videos, take 2 (scenes) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Re-cut V1, V2 and V3 as calm "situation → solution" videos built from scenes (title card, phone hero, window card with a camera, proof split, x-ray, end card) in the approved "night" look.

**Architecture:** A new scene-based template lives in `video/src/scenes/` next to the old `PromoVideo` template (untouched until the new cuts replace it). A video is a `ScenesSpec`: a list of typed scenes played in a `TransitionSeries` with 12-frame fades. Pure math (camera moves, marked text, frame counts, spec validation) lives in `.ts` files with vitest; React components only draw. Rush metadata (window size, offsets, durations, flash, clean ranges) is centralised in one registry that the validator checks every spec against.

**Tech Stack:** Remotion 4.0.548 (`remotion`, `@remotion/cli`, `@remotion/google-fonts`, new `@remotion/transitions` at the same version), React 19, TypeScript 5.8, vitest 3.2. Capture scripts in zsh (`video/scripts/`), ffmpeg/ffprobe, adb, scrcpy.

**Spec:** `docs/plans/2026-12-05-promo-videos-scenes-design.md` (same folder). Code lives in the other repo: `openflocon/DemoApp`, branch `feat/demo-app`, local checkout `~/Flocon/DemoApp`. All paths below are relative to `DemoApp/video/` unless they start with `DemoApp/`.

## Global Constraints

- Format 4:5, 1080×1350, 30 fps; 25–35 s + end card.
- Background: radial gradient `#3b2a6e` top glow → `#1a1331` → `#120d22`. Accent `#ffc53d`. Headline ink `#f5f0e8`.
- Headlines: Instrument Serif regular, 70–104 px, ≤ 7 words, centred near the top; no caption box. UI chrome (message card) in Inter.
- Window cards: radius 22–26 px, soft shadow + 1 px light border. Phone: black bezel, 64 px radius, real `device.mp4`.
- One thing on screen at a time; the phone appears only when the app matters. Hold ~2 s on arrival on a new window/screen before any push-in; consecutive moments on the same window are one continuous camera move.
- Text readable on a phone: rush text (13 pt × rush scale) must render ≥ 28 px unless the camera key is marked `wide`.
- English on screen; never a `/Users/…` path, an employer reference, French text, or the white sync flash.
- Real product only: overlays (titles, message card, circles, highlights, arrows) are drawn by us; app and Flocon pixels come from rushes.
- Never the word "snapshot" in code. Commits: author `champigny.florent@gmail.com`, format `feat: [VIDEO] …`, no Claude attribution lines. Ask the user before any push or release.
- The old template (`src/PromoVideo.tsx`, `src/layout.ts`, `src/videos/*`, `src/EndCard.tsx`) and its compositions keep rendering unchanged until Task 7.
- User validation checkpoints: V3 (Task 3), V1 (Task 5), V2 (Task 6). The controller stops and asks there.

## Review Focus

1. A camera key or crop that makes rush text smaller than 28 px (the viewer can't read it in the feed) → `validateSpec` readability rule, tested in Task 2 on every spec.
2. A registry window size that doesn't match the rush's `t0.json` (every crop and camera rect lands in the wrong place) → registry test in Task 1.
3. A clip whose times run past the end of its rush (black or frozen frames) → `validateSpec` bounds rule, Task 2.
4. A device clip or held frame inside the white sync flash → `validateSpec` flash rule, Task 2.
5. A terminal clip before the clean Claude launch (shows `/Users`, the trust dialog, French) → `validateSpec` clean-range rule, Task 2.

---

### Task 1: Foundations — theme, marked text, camera math, rush registry

**Files:**
- Create: `src/scenes/theme.ts`, `src/scenes/text.ts`, `src/scenes/camera.ts`, `src/scenes/shots.ts`, `src/scenes/foundations.test.ts`
- Modify: `package.json` (add `"@remotion/transitions": "4.0.548"`)

**Interfaces:**
- Produces (`theme.ts`): `FRAME = {w: 1080, h: 1350}`; `COLORS = {bgTop: "#3b2a6e", bgMid: "#1a1331", bgBottom: "#120d22", accent: "#ffc53d", ink: "#f5f0e8", sub: "#b9b0d0"}`; `BACKGROUND` (CSS gradient string built from COLORS); `serif`, `sans` (font families: Instrument Serif 400, Inter 400/600/700 via `@remotion/google-fonts`); `CARD_RADIUS = 24`; `CARD_SHADOW`; `HEADLINE_BOX = {top: 70, height: 170}`; `WINDOW_VIEWPORT = {x: 50, y: 260, w: 980, h: 800}`; `PROOF_CARD_W = 936`; `XRAY_CARD_W = 560`; `MIN_TEXT_PX = 28`; `RUSH_TEXT_PT = 13`; `TRANSITION_FRAMES = 12`; `END_FRAMES = 105`; `REPO_URL = "github.com/openflocon/Flocon"`.
- Produces (`text.ts`): `type Mark = {text: string; marked: boolean}`; `parseMarked(s: string): Mark[]` (`*…*` marks a span; asterisks removed); `wordCount(s: string): number` (words of the unmarked text).
- Produces (`camera.ts`): `type Rect = {x: number; y: number; w: number; h: number}` (re-export the one from `../layout`); `type CameraKey = {frame: number; rect: Rect | "full"; wide?: true}`; `MOVE_FRAMES = 24`; `cameraAt(frame: number, keys: CameraKey[], full: Rect): Rect`; `fitRect(rect: Rect, viewport: {w: number; h: number}): {k: number; w: number; h: number}` (contain-fit scale and card size).
- Produces (`shots.ts`): `type ShotId = "v1b" | "v2" | "v2-cart" | "v3-terminal" | "v3-flocon"`; `type Shot = {pt: {w: number; h: number}; scale: number; deviceOffsetMs: number; desktopMs: number; deviceMs: number; flashMs?: [number, number]; cleanFromMs?: number}`; `SHOTS: Partial<Record<ShotId, Shot>>` (Task 4 adds `v1b`, `v2-cart`); `fullRectOf(shot: ShotId): Rect`.

- [ ] **Step 1: Write the failing tests** in `src/scenes/foundations.test.ts`:

```ts
it("parseMarked splits marked spans", () => {
  expect(parseMarked("Which call broke *this price*?")).toEqual([
    {text: "Which call broke ", marked: false}, {text: "this price", marked: true}, {text: "?", marked: false}]);
});
it("wordCount ignores marks", () => expect(wordCount("The API sends *null*.")).toBe(4));
const full = {x: 0, y: 0, w: 3416, h: 2128};
const r = {x: 2400, y: 900, w: 900, h: 735};
it("cameraAt is full before the first key", () => expect(cameraAt(59, [{frame: 60, rect: r}], full)).toEqual(full));
it("cameraAt reaches the key after MOVE_FRAMES", () => expect(cameraAt(60 + MOVE_FRAMES, [{frame: 60, rect: r}], full)).toEqual(r));
it("cameraAt moves strictly between", () => { const m = cameraAt(72, [{frame: 60, rect: r}], full); expect(m.w).toBeLessThan(full.w); expect(m.w).toBeGreaterThan(r.w); });
it("a 'full' key pulls back", () => expect(cameraAt(200, [{frame: 60, rect: r}, {frame: 150, rect: "full"}], full)).toEqual(full));
it("fitRect contains", () => expect(fitRect({x: 0, y: 0, w: 1960, h: 800}, {w: 980, h: 800}).k).toBeCloseTo(0.5));
it("registry matches every t0.json", () => {
  for (const [id, s] of Object.entries(SHOTS)) {
    const t0 = JSON.parse(fs.readFileSync(`public/rushes/${id}/t0.json`, "utf8"));
    expect(s!.pt).toEqual(t0.windowPt); expect(s!.scale).toBe(t0.scale);
  }
});
```

- [ ] **Step 2: Run** `cd video && npx vitest run src/scenes` — Expected: FAIL (modules not found).
- [ ] **Step 3: Implement** `theme.ts`, `text.ts`, `camera.ts` (ease with Remotion `spring({fps: 30, durationInFrames: MOVE_FRAMES, config: {damping: 200}})`, origin of a move = where the camera was when the key starts), and `shots.ts` with these values (durations from `ffprobe`; flash measured by scanning `device.mp4` luma, e.g. `ffmpeg -i device.mp4 -vf signalstats,metadata=print:key=lavfi.signalstats.YAVG -f null -` and taking the span where YAVG > 230):
  - `v2`: pt 1708×1064, scale 2, `deviceOffsetMs: -320` (hand-set, see `src/videos/v2.ts` comment), desktopMs 62633, deviceMs 51167, flash measured.
  - `v3-terminal`: pt 843×774, scale 2, `deviceOffsetMs: -1008` (= t0 `deviceStartMs − desktopStartMs`; device time = desktop time − deviceOffsetMs, as in `src/layout.ts`), desktopMs 40517, deviceMs 5233, flash measured (≈ 2–4 s), `cleanFromMs: 1850`.
  - `v3-flocon`: pt 1708×1064, scale 2, `deviceOffsetMs: -1008` (same formula), desktopMs 20992, deviceMs 8167, flash measured.
- [ ] **Step 4: Run** `npx vitest run` — Expected: all old and new tests PASS. `npx tsc --noEmit` clean. `npm i` done for `@remotion/transitions`.
- [ ] **Step 5: Commit** `feat: [VIDEO] scenes foundations: theme, camera, rush registry`.

### Task 2: Scene components, `ScenesVideo`, spec validation, sample composition

**Files:**
- Create: `src/scenes/spec.ts`, `src/scenes/validate.ts`, `src/scenes/validate.test.ts`, `src/scenes/parts/{Background,Headline,Scribble,Highlight,Arrow,MessageCard,Phone,RushFrame,WindowCard}.tsx`, `src/scenes/kinds/{TitleScene,SituationScene,WindowScene,ProofScene,XRayScene,EndScene}.tsx`, `src/scenes/ScenesVideo.tsx`, `src/scenes/sample.ts`
- Modify: `src/Root.tsx` (register scene compositions; remove the throwaway style-frame compositions and their import)
- Delete (last step, after porting): `src/StyleFrames.tsx`, `public/style/` (throwaway spike, never committed: read it before deleting, it holds the approved look)

**Interfaces:**
- Consumes: everything Task 1 produces.
- Produces (`spec.ts`):
  - `type Held = {shot: ShotId; atMs: number}` (a frozen frame; `atMs` in that rush's own time).
  - `type TimedText = {fromFrame: number; text: string}` (scene-local frame; `*…*` = accent colour).
  - `type WindowClip = {shot: ShotId; fromMs: number; toMs: number; phoneHold?: Held}` (desktop rush ms; played 1×, back to back).
  - Scenes (frames are scene-local; `frames` = scene length, except `window` whose length is the sum of its clips):
    - `{kind: "title"; frames: number; text: string}` — `*…*` words get the hand-drawn circle.
    - `{kind: "situation"; frames: number; phone: {shot: ShotId; fromMs: number; hold?: true}; message: {author: string; text: string; atFrame: number}; circle?: {atFrame: number; rect: Rect}}` — `fromMs`/`rect` in device rush ms / device px (1080×2400).
    - `{kind: "window"; clips: WindowClip[]; camera: CameraKey[]; headlines: TimedText[]; phone?: true}` — with `phone`, the small phone (lower right) plays `clip.shot`'s device at `rushMs − deviceOffsetMs`, or `phoneHold`.
    - `{kind: "proof"; frames: number; headline: string; card: {shot: ShotId; fromMs: number; hold?: true; crop: Rect; highlight?: Rect}; screen: {shot?: ShotId; fromMs?: number; hold?: true; crop?: Rect; circle?: Rect}; arrow?: true}` — card = desktop crop (rush px), top; screen = phone snippet (`crop`, device px) or the whole phone (no `crop`), below. Omitted `screen.shot`/`fromMs` = synced to the card (same shot, `card.fromMs − deviceOffsetMs`). `highlight` in crop px, `circle` in device px.
    - `{kind: "xray"; frames: number; headline: string; phone: Held; parts: {region: Rect; card: {shot: ShotId; atMs: number; crop: Rect}}[]}` — `region` in device px; one part revealed every `floor(frames / (parts.length + 1))` frames.
    - `{kind: "end"; frames: number}` — night background, `app_icon_small.png` (220 px, radius 48), "Flocon" (serif), "Open source · Android, iOS, KMP, Flutter" and `REPO_URL` (Inter, `COLORS.sub`), fade in over 12 frames.
  - `type Scene` (the union), `type ScenesSpec = {id: "v1" | "v2" | "v3"; scenes: Scene[]}`.
  - `sceneFrames(scene: Scene): number`; `videoFrames(spec: ScenesSpec): number` = Σ sceneFrames − `TRANSITION_FRAMES` × (n − 1).
- Produces (`validate.ts`): `validateSpec(spec: ScenesSpec): string[]` (empty = valid). Rules: (a) readability — every non-`wide`, non-`"full"` camera key: `min(WINDOW_VIEWPORT.w / r.w, WINDOW_VIEWPORT.h / r.h) × RUSH_TEXT_PT × scale ≥ MIN_TEXT_PX`; every proof card: `PROOF_CARD_W / crop.w × RUSH_TEXT_PT × scale ≥ MIN_TEXT_PX`; every x-ray card: same with `XRAY_CARD_W`; (b) bounds — every clip/held/crop time within `[0, desktopMs]` or `[0, deviceMs]` of its shot, crops within the rush pixels; (c) flash — no device time shown (situation, proof screen, window phone, held frames) inside the shot's `flashMs`; (d) clean — no desktop time of a shot before its `cleanFromMs`; (e) copy — every headline/title `wordCount ≤ 7`; (f) the last scene is `end`.
- Produces (`ScenesVideo.tsx`): `ScenesVideo: React.FC<{spec: ScenesSpec}>` (TransitionSeries, `fade()` with `linearTiming({durationInFrames: TRANSITION_FRAMES})`). `Root.tsx` registers `${spec.id}-scenes` (1080×1350, 30 fps, `videoFrames(spec)`) for every spec in a `SCENE_SPECS` array, plus `scenes-sample`.
- `sample.ts`: one scene of each kind from `v3-terminal`, `v3-flocon` and `v2` rushes (a living fixture for the studio and the validator; not a deliverable).

- [ ] **Step 1: Write the failing tests** in `src/scenes/validate.test.ts`: `validateSpec(sample)` is `[]`; and one test per rule, each feeding a minimal spec that breaks exactly that rule and expecting one error containing the rule name: `readability` (camera rect 3000 rush px wide on `v3-flocon`), `bounds` (clip `toMs: 99000` on `v3-flocon`), `flash` (situation `fromMs` inside `v3-terminal` flash), `clean` (window clip `fromMs: 0` on `v3-terminal`), `copy` (title of 8 words), `end` (spec not ending with `end`). Plus `videoFrames` of a 3-scene spec of 45/60/105 frames = 186.
- [ ] **Step 2: Run** `npx vitest run src/scenes` — Expected: FAIL.
- [ ] **Step 3: Implement** `spec.ts`, `validate.ts`, then the parts and scene components. Visual reference: the approved style frames (palette night) in the design; port `Scribble` (draws on over 12 frames via `pathLength` + `strokeDashoffset`), the message card, the phone and the proof layout from the deleted spike. `RushFrame` shows a rush (desktop or device) cropped/scaled, live (`OffthreadVideo trimBefore` in frames) or held (same video, `playbackRate 0.002`, as the old template's `HOLD_RATE`). Window scene: card size and position from `fitRect(cameraAt(...), WINDOW_VIEWPORT)`, centred in the viewport; headlines cross-fade when they change.
- [ ] **Step 4: Run** `npx vitest run` (all PASS), `npx tsc --noEmit`, then `npx remotion still scenes-sample out/scenes/sample-<f>.png --frame=<f>` at one frame inside each scene and look at them: background, headline, card radius/shadow, circles drawn, phone bezel, no flash.
- [ ] **Step 5: Commit** `feat: [VIDEO] scene template: title, situation, window, proof, x-ray, end`.

### Task 3: V3 cut in the new template — CHECKPOINT

**Files:** Create `src/scenes/videos/v3.ts` (add to `SCENE_SPECS`).

**Interfaces:** Consumes Task 2's `ScenesSpec`. Produces composition `v3-scenes`.

- [ ] **Step 1:** Write `v3.ts` from the design's V3 table (8 scenes). Known rush times (from `src/videos/v3.ts`): terminal clean launch 1.85 s, answer lands ~15.9 s, answer complete ~21 s; Flocon fast scroll 10.9–12.5 s, filter + detail 13.6–20.9 s (JSON body visible ≥ ~16 s); device: Aurora Lamp €0.00 before the flash (use `atMs: 1000`). Message: author "Maya · QA", text "Aurora Lamp shows €0.00 in prod 😬 Can you check?". Proof: card = JSON body crop around `"title"`…`"stock"` with `"price": null` highlighted; screen = phone snippet around title/€0.00 with €0.00 circled; `arrow: true`.
- [ ] **Step 2:** `npx vitest run` (validateSpec(v3) = []), `npx remotion render v3-scenes out/v3-scenes.mp4`, extract stills at every scene and read them (readability, no `/Users`, no flash, no French).
- [ ] **Step 3: Commit** `feat: [VIDEO] v3 in the scene template`.
- [ ] **Step 4: CHECKPOINT (controller):** send `out/v3-scenes.mp4` to the user; apply their notes; continue only after they approve V3.

### Task 4: Shoot `v1b` and `v2-cart` (controller, main session, with the user)

Computer-use full-screen control can only be approved from the main session; the user must be at the Mac (Do Not Disturb on). Procedure: `DemoApp/.claude/skills/film-flocon-video/SKILL.md`.

**Files:** Create `scripts/flows/v1b.sh`, `scripts/flows/v2-cart.sh`; modify `src/scenes/shots.ts` (add both shots).

- [ ] **Step 1:** `flows/v1b.sh` (sync marker on an empty Network list, then): t≈1 tap Nova on the catalog; t≈6 swipe the product page up to show "You may also like"; desktop cues: t≈9 open `products/1.json` (Response body visible), t≈15 open `recommendations/1.json`, t≈21 open `images/1-1.png` (image preview), END t≈27.
- [ ] **Step 2:** `flows/v2-cart.sh`: before the sync marker the desktop is on Network (empty); after it: desktop Database → `shop.db` → `cart_items` open, Auto Update on (t≈2–8); device tap "+" on Pulse Mini Speaker at t≈10 (qty visibly changes in the table); desktop SQL tab with `SELECT id, total, status FROM orders WHERE status != 'DELIVERED'`, Run at t≈16; END t≈22. Stage: `pm clear`, launch `floconshop://cart` (seed cart).
- [ ] **Step 3:** Shoot each with `record.sh --stop file <shot> scripts/flows/<shot>.sh` + timed `computer_batch`; `node scripts/sync-check.mjs public/rushes/<shot>`; contact sheets of both rushes; re-shoot on any miss.
- [ ] **Step 4:** Add `v1b` and `v2-cart` to `SHOTS` (pt, scale, measured offset, durations, flash); `npx vitest run` (registry test PASS).
- [ ] **Step 5: Commit** `feat: [VIDEO] v1b and v2-cart flows` (scripts + registry; rushes stay uncommitted until Task 7).

### Task 5: V1 cut — CHECKPOINT

**Files:** Create `src/scenes/videos/v1.ts` (add to `SCENE_SPECS`).

- [ ] **Step 1:** Write `v1.ts` from the design's V1 table (title "What's *behind* this screen?", situation with "Alex · Backend — Which endpoints feed the product page?", x-ray with 3 parts: photo ← `images/1-1.png` row, title · price · seller ← `products/1.json` row, "You may also like" ← `recommendations/1.json` row; window "Live, as you tap."; design scene 6 becomes two `proof` scenes ("Images too." on both: `recommendations/1.json` body ↔ "You may also like" row, then the `images/1-1.png` preview ↔ the product photo), so three proofs in all; title "No proxy. No certificate."; end). All from `v1b`.
- [ ] **Step 2:** vitest (validateSpec(v1) = []), render `v1-scenes`, stills at every scene, read them.
- [ ] **Step 3: Commit** `feat: [VIDEO] v1 in the scene template`.
- [ ] **Step 4: CHECKPOINT (controller):** send to the user, apply notes, continue after approval.

### Task 6: V2 cut — CHECKPOINT

**Files:** Create `src/scenes/videos/v2.ts` (add to `SCENE_SPECS`).

- [ ] **Step 1:** Write `v2.ts` from the design's V2 table. Known `v2` times (desktop ms): Preferences 32.2 s, user_prefs keys from 33.2 s, `isPremium` → true 40.2 s, → false 49.4 s; device: Account 26.67 s, paywall gone 40.77 s, back 50.07 s (device rush ms). Situation phone on Account with the paywall; message "Maya · QA — Can you check the premium account screen before the release?". Scene 4 is a `proof` with a live card (prefs rows crop, not held) and the whole phone synced (`screen` without `shot`/`fromMs`). DB part from `v2-cart`.
- [ ] **Step 2:** vitest, render `v2-scenes`, stills, check the paywall change follows the toggle (0.2–0.4 s).
- [ ] **Step 3: Commit** `feat: [VIDEO] v2 in the scene template`.
- [ ] **Step 4: CHECKPOINT (controller):** send to the user, apply notes, continue after approval.

### Task 7: Deliver

**Files:** Modify `DemoApp/.gitignore`, `DemoApp/docs/HANDOFF.md`, `DemoApp/.claude/skills/film-flocon-video/SKILL.md`; copy renders to `renders/`.

- [ ] **Step 1:** Copy the approved `out/v{1,2,3}-scenes.mp4` over `renders/v{1,2,3}-4x5.mp4` (the old cuts stay in git history).
- [ ] **Step 2:** Un-ignore `public/rushes/v1b/` and `public/rushes/v2-cart/` (and keep `v2`, `v3-terminal`, `v3-flocon` versioned: un-ignore them if not already); check each file < 25 MB.
- [ ] **Step 3:** HANDOFF: new State table (scene template, the three cuts, where things are), the scene template in "Video spec model", new pitfalls (terminal typing done by the user; Claude language forced with `--append-system-prompt`; Remote Control can't approve full-screen control). Skill: section 4 describes `ScenesSpec` + `validateSpec` instead of the old spec.
- [ ] **Step 4:** Ask the user whether to delete the old template (`PromoVideo.tsx`, `layout.ts` + test, `EndCard.tsx`, `src/videos/`) now that it renders nothing they keep; do it only on their yes (`refact: [VIDEO] remove the old template`).
- [ ] **Step 5: Commit** `feat: [VIDEO] scene cuts of v1, v2, v3`; grep the repo for employer references; then ask the user before pushing.
