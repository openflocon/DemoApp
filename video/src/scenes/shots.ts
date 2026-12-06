import type {Rect} from "./camera";

export type ShotId = "v1b" | "v2" | "v2-cart" | "v2-neg" | "v3-terminal" | "v3-flocon";
export type Shot = {
  /** Captured window size in points, and pixel density (t0.json windowPt, scale). */
  pt: {w: number; h: number};
  scale: number;
  /** Device time = desktop time - deviceOffsetMs. */
  deviceOffsetMs: number;
  desktopMs: number;
  deviceMs: number;
  /** Whole sync interstitial of the device rush (blank screen + white flash; ms, padded 100 ms each side): never shown. */
  flashMs?: [number, number];
  /** Desktop rush is clean (no setup residue) from this time. */
  cleanFromMs?: number;
};

// v1b, v2-cart and v2: sync-check measures ~1–2 s too negative on these takes; offsets set by hand from causal events
// (v1b: products/1.json row lands 8.76 s desktop as the Nova page opens 10.0 s device, its response renders the title
// 355 ms later at 10.33 s; recommendations/1.json row 9.67 s → heading 11.3 s; v2-cart: + tap → qty cell, within Auto Update's 3 s poll;
// v2-neg (re-take): "Row updated" toast 29.40 s desktop, the flow sees -2 in the DB, waits 2.5 s, re-opens the cart: -2 renders 33.2 s device;
// same write → render chain as the first take (3.6 s) gives -320, sync-check -2000 minus its usual ~2.2 s overshoot gives +150: -100).
export const SHOTS: Partial<Record<ShotId, Shot>> = {
  v1b: {pt: {w: 1708, h: 1064}, scale: 2, deviceOffsetMs: -1200, desktopMs: 42417, deviceMs: 16067, flashMs: [7133, 8700]},
  "v2-cart": {pt: {w: 1708, h: 1064}, scale: 2, deviceOffsetMs: -320, desktopMs: 45965, deviceMs: 23800, flashMs: [5767, 6600]},
  "v2-neg": {pt: {w: 1708, h: 1064}, scale: 2, deviceOffsetMs: -100, desktopMs: 52825, deviceMs: 41167, flashMs: [11100, 12967]},
  v2:{pt: {w: 1708, h: 1064}, scale: 2, deviceOffsetMs: -320, desktopMs: 62633, deviceMs: 51167, flashMs: [5967, 7533]},
  "v3-terminal": {pt: {w: 843, h: 774}, scale: 2, deviceOffsetMs: -1008, desktopMs: 40517, deviceMs: 5233, flashMs: [1267, 4133], cleanFromMs: 1850},
  "v3-flocon": {pt: {w: 1708, h: 1064}, scale: 2, deviceOffsetMs: -1008, desktopMs: 20992, deviceMs: 8167, flashMs: [1700, 6967]},
};

/** Full desktop rush rect in pixels. */
export const fullRectOf = (shot: ShotId): Rect => {
  const s = SHOTS[shot]!;
  return {x: 0, y: 0, w: s.pt.w * s.scale, h: s.pt.h * s.scale};
};

/** Every device rush is 1080×2400 px. */
export const DEVICE_RECT: Rect = {x: 0, y: 0, w: 1080, h: 2400};
