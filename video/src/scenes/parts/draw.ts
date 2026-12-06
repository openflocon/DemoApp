import {Easing, interpolate} from "remotion";
import type {Rect} from "../camera";

/** Frames an annotation takes to draw itself on. */
export const DRAW_FRAMES = 12;

/** 0 → 1 over `frames` from `from`, eased. */
export const drawProgress = (frame: number, from: number, frames = DRAW_FRAMES) =>
  interpolate(frame, [from, from + frames], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad)});

/** Absolute position of a frame-px rect. */
export const box = (r: Rect): React.CSSProperties => ({position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h});
