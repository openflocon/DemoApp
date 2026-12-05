import {interpolate, useCurrentFrame} from "remotion";
import {COLORS, FRAME} from "../theme";
import {drawProgress} from "./draw";

type Point = {x: number; y: number};
const HEAD = 22;

/** Curved arrow from `a` to `b` (frame px), bulging to the right, drawing itself on from frame `from`. */
export const Arrow: React.FC<{a: Point; b: Point; from: number}> = ({a, b, from}) => {
  const p = drawProgress(useCurrentFrame(), from, 18);
  if (p === 0) return null;
  const c = Math.min(FRAME.w - 40, Math.max(a.x, b.x) + 360);
  const stroke = {fill: "none", stroke: COLORS.accent, strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round"} as const;
  return (
    <svg style={{position: "absolute", left: 0, top: 0, width: FRAME.w, height: FRAME.h, overflow: "visible"}}>
      <path d={`M ${a.x} ${a.y} C ${c} ${a.y}, ${c} ${b.y}, ${b.x} ${b.y}`} {...stroke} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {/* the curve ends heading left (its last control point is to the right of b) */}
      <path d={`M ${b.x + HEAD} ${b.y - HEAD * 0.8} L ${b.x} ${b.y} L ${b.x + HEAD} ${b.y + HEAD * 0.8}`} {...stroke} opacity={interpolate(p, [0.85, 1], [0, 1], {extrapolateLeft: "clamp"})} />
    </svg>
  );
};
