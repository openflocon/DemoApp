import type {CameraKey, Rect} from "./camera";
import {SHOTS, type ShotId} from "./shots";
import {FPS, TRANSITION_FRAMES} from "./theme";

/** A frozen device frame; `atMs` in that rush's own time. */
export type Held = {shot: ShotId; atMs: number};
/** Scene-local frame; `*…*` = accent colour. */
export type TimedText = {fromFrame: number; text: string};
/** Desktop rush ms, played 1×, back to back. */
export type WindowClip = {shot: ShotId; fromMs: number; toMs: number; phoneHold?: Held};

/** `*…*` words get the hand-drawn circle; `\n` forces a line break. `icon`: the Flocon app icon above the headline. `sub`: one plain line under it. `columns`: the headline moves up, the lists sit side by side below. */
export type TitleScene = {kind: "title"; frames: number; text: string; icon?: true; sub?: string; columns?: {heading: string; items: string[]}[]; bullets?: string[]};
/** `fromMs` / `rect` in device rush ms / device px (1080×2400). */
export type SituationScene = {
  kind: "situation";
  frames: number;
  phone: {shot: ShotId; fromMs: number; hold?: true};
  message: {author: string; text: string; atFrame: number};
  circle?: {atFrame: number; rect: Rect};
};
/** Length = sum of its clips. With `phone`, a small phone plays `clip.shot`'s device at rushMs − deviceOffsetMs, or `phoneHold`. */
export type WindowScene = {
  kind: "window";
  clips: WindowClip[];
  camera: CameraKey[];
  headlines: TimedText[];
  phone?: true;
  transcriptLabelSize?: number;
  transcript?: {fromFrame: number; label: string; icon?: string; lines: string[]}[];
  circle?: {atFrame: number; rect: Rect}; // desktop rush pixels
};
/**
 * card = desktop crop (rush px), top; screen = phone snippet (`crop`, device px) or the whole phone (no `crop`), below.
 * `layout: "side"`: card on the left, the whole phone on the right (`screen.crop` unused).
 * `card.wide`: a crop with no text to read (an image preview), exempt from the readable-text rule.
 * Omitted `screen.shot` / `fromMs` = synced to the card. `highlight` in crop px, `circle` in device px.
 */
export type ProofScene = {
  kind: "proof";
  frames: number;
  headline: string;
  layout?: "side";
  card: {shot: ShotId; fromMs: number; hold?: true; crop: Rect; highlight?: Rect; wide?: true};
  screen: {shot?: ShotId; fromMs?: number; hold?: true; crop?: Rect; circle?: Rect};
  arrow?: true;
};
/** `region` in device px; parts revealed from frame 12, every `floor((frames − 42) / parts.length)` frames (the last held 30 more). */
export type XRayScene = {
  kind: "xray";
  frames: number;
  headline: string;
  phone: Held;
  parts: {region: Rect; card: {shot: ShotId; atMs: number; crop: Rect}}[];
};
export type EndScene = {kind: "end"; frames: number};

export type Scene = TitleScene | SituationScene | WindowScene | ProofScene | XRayScene | EndScene;
export type ScenesSpec = {id: "v1" | "v2" | "v3" | "v5"; scenes: Scene[]};

export const msToFrames = (ms: number) => Math.round((ms / 1000) * FPS);
export const framesToMs = (frames: number) => (frames / FPS) * 1000;

export const clipFrames = (c: WindowClip) => msToFrames(c.toMs - c.fromMs);

export const sceneFrames = (scene: Scene): number =>
  scene.kind === "window" ? scene.clips.reduce((n, c) => n + clipFrames(c), 0) : scene.frames;

export const videoFrames = (spec: ScenesSpec): number =>
  spec.scenes.reduce((n, s) => n + sceneFrames(s), 0) - TRANSITION_FRAMES * (spec.scenes.length - 1);

/** The device clip a proof's screen shows (omitted shot / fromMs = synced to the card, holding when the card holds). */
export const proofScreen = (s: ProofScene): {shot: ShotId; fromMs: number; hold: boolean} => {
  const synced = s.screen.fromMs === undefined;
  return {
    shot: s.screen.shot ?? s.card.shot,
    fromMs: s.screen.fromMs ?? s.card.fromMs - SHOTS[s.card.shot].deviceOffsetMs,
    hold: s.screen.hold ?? (synced && s.card.hold === true),
  };
};
