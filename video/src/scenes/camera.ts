import {spring} from "remotion";

export type Rect = {x: number; y: number; w: number; h: number};
/** `wide`: a deliberate overview shot, exempt from the readable-text rule. */
export type CameraKey = {frame: number; rect: Rect | "full"; wide?: true};
export const MOVE_FRAMES = 24;

const lerp = (a: Rect, b: Rect, t: number): Rect => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  w: a.w + (b.w - a.w) * t,
  h: a.h + (b.h - a.h) * t,
});

/** Camera rect at `frame`: each key eases from where the camera was at that key's frame (keys sorted by frame). */
export const cameraAt = (frame: number, keys: CameraKey[], full: Rect): Rect => {
  let rect = full;
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (frame < k.frame) break;
    const target = k.rect === "full" ? full : k.rect;
    const t = frame - k.frame;
    if (t >= MOVE_FRAMES) rect = target;
    else rect = lerp(i === 0 ? full : cameraAt(k.frame, keys.slice(0, i), full), target, spring({frame: t, fps: 30, durationInFrames: MOVE_FRAMES, config: {damping: 200}}));
  }
  return rect;
};

/** Contain-fit of `rect` in `viewport`: scale and resulting card size. */
export const fitRect = (rect: Rect, viewport: {w: number; h: number}) => {
  const k = Math.min(viewport.w / rect.w, viewport.h / rect.h);
  return {k, w: rect.w * k, h: rect.h * k};
};
