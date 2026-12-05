import {spring} from "remotion";

export type Rect = {x: number; y: number; w: number; h: number};
/** `wide`: a deliberate overview shot (whole UI, several items): exempt from the readable-text rule. */
export type Zoom = {fromFrame: number; toFrame: number; rect: Rect; wide?: true};
export type Caption = {fromFrame: number; toFrame: number; text: string};
/**
 * A cut of the rushes: desktop rush time [fromMs, toMs[ played at 1x. Segments are played back to back.
 * The device rush follows (desktop time - deviceOffsetMs) unless deviceHoldMs freezes it on that device-rush time.
 */
export type Segment = {
  fromMs: number;
  toMs: number;
  deviceHoldMs?: number;
  /** Desktop rush of another shot (pickup); its device rush is ignored, so set deviceHoldMs. */
  shot?: string;
  /** Window size of that shot's rush when it differs from spec.desktopPt (t0.json windowPt). */
  desktopPt?: {w: number; h: number};
  /** Title card: only this text, centered on the background (no rushes, no device); lasts toMs - fromMs. */
  card?: string;
};

/** Shot whose desktop rush a segment plays. */
export const segmentShot = (spec: Pick<VideoSpec, "shot">, seg: Segment): string => seg.shot ?? spec.shot;
export type VideoSpec = {
  id: "v1" | "v2" | "v3";
  shot: string;
  durationInFrames: number;
  zooms: Zoom[];
  captions: Caption[];
  /** Positive = device video starts later than desktop. */
  deviceOffsetMs: number;
  /** Pixel density of the desktop rush (2 for Retina). */
  rushScale: number;
  /** Captured window size in points (t0.json windowPt); rush pixels = desktopPt x rushScale. */
  desktopPt: {w: number; h: number};
  /** Optional edit list; without it the rushes play from 0. */
  segments?: Segment[];
};

/** Full desktop rush rect in pixels. */
export const fullRect = (spec: Pick<VideoSpec, "desktopPt" | "rushScale">): Rect => ({
  x: 0,
  y: 0,
  w: spec.desktopPt.w * spec.rushScale,
  h: spec.desktopPt.h * spec.rushScale,
});

export const FPS = 30;

const msToFrames = (ms: number) => Math.round((ms / 1000) * FPS);

/** Output frame ranges of each segment (back to back from frame 0). */
export const layoutSegments = (segments: Segment[]) => {
  let start = 0;
  return segments.map((s) => {
    const frames = msToFrames(s.toMs) - msToFrames(s.fromMs);
    if (frames <= 0) throw new Error(`empty segment ${s.fromMs}-${s.toMs}`);
    if (s.shot !== undefined && s.deviceHoldMs === undefined && s.card === undefined)
      throw new Error(`pickup segment ${s.shot} ${s.fromMs}-${s.toMs} needs deviceHoldMs (its device rush is not used)`);
    const out = {...s, startFrame: start, frames, rushFrame: msToFrames(s.fromMs)};
    start += frames;
    return out;
  });
};

export const segmentsDuration = (segments: Segment[]) =>
  layoutSegments(segments).reduce((n, s) => n + s.frames, 0);

/** Segment shown at an output frame (the last one past the end). */
export const segmentAt = (frame: number, segments: Segment[]) => {
  const laid = layoutSegments(segments);
  return laid.find((x) => frame >= x.startFrame && frame < x.startFrame + x.frames) ?? laid[laid.length - 1];
};

/** Full desktop rect at an output frame: the window size of the shot on screen. Zoom rects are in that shot's pixels. */
export const fullRectAt = (frame: number, spec: Pick<VideoSpec, "desktopPt" | "rushScale" | "segments">): Rect => {
  const pt = spec.segments ? segmentAt(frame, spec.segments).desktopPt : undefined;
  return fullRect({desktopPt: pt ?? spec.desktopPt, rushScale: spec.rushScale});
};

/** Desktop rush time (ms) shown at an output frame. */
export const rushMsAt = (frame: number, segments: Segment[]): number => {
  const s = segmentAt(frame, segments);
  return Math.round(((s.rushFrame + (frame - s.startFrame)) / FPS) * 1000);
};
export const TRANSITION = 15;

const mix = (a: Rect, b: Rect, t: number): Rect => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  w: a.w + (b.w - a.w) * t,
  h: a.h + (b.h - a.h) * t,
});

const ease = (frame: number): number =>
  frame >= TRANSITION
    ? 1
    : spring({frame, fps: FPS, durationInFrames: TRANSITION, config: {damping: 200}});

/** Spring interpolation between zooms; `full` outside any zoom. */
export const zoomAt = (frame: number, zooms: Zoom[], full: Rect): Rect => {
  const sorted = [...zooms].sort((a, b) => a.fromFrame - b.fromFrame);
  let current = full;
  let prevEnd = -Infinity;
  for (let i = 0; i < sorted.length; i++) {
    const z = sorted[i];
    const next = sorted[i + 1];
    // Zoom in (from full, or from the previous zoom if it just ended).
    if (frame < z.fromFrame) return current;
    if (frame <= z.toFrame) {
      const origin = z.fromFrame - prevEnd <= TRANSITION && i > 0 ? sorted[i - 1].rect : full;
      return mix(origin, z.rect, ease(frame - z.fromFrame));
    }
    // After the zoom: zoom out to full unless the next one starts first.
    const outEnd = next ? Math.min(z.toFrame + TRANSITION, next.fromFrame) : z.toFrame + TRANSITION;
    if (frame < (next ? next.fromFrame : Infinity)) {
      if (next && next.fromFrame - z.toFrame <= TRANSITION) {
        // handled by the next zoom's zoom-in (origin = this rect)
        return z.rect;
      }
      current = mix(z.rect, full, ease(frame - z.toFrame));
      if (frame < outEnd) return current;
      current = full;
    }
    prevEnd = z.toFrame;
  }
  return current;
};

export const captionAt = (frame: number, captions: Caption[]): string | null =>
  captions.find((c) => frame >= c.fromFrame && frame < c.toFrame)?.text ?? null;
