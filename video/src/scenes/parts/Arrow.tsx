import {interpolate, useCurrentFrame} from "remotion";
import {COLORS, FRAME} from "../theme";
import {drawProgress} from "./draw";

type Point = {x: number; y: number};
const HEAD = 22;

/** Curved arrow from `a` to `b` (frame px), drawing itself on from frame `from`; bulges to the right unless `controls` (the Bézier's) are given. */
export const Arrow: React.FC<{a: Point; b: Point; from: number; controls?: [Point, Point]}> = ({a, b, from, controls}) => {
  const p = drawProgress(useCurrentFrame(), from, 18);
  if (p === 0) return null;
  const c = Math.min(FRAME.w - 40, Math.max(a.x, b.x) + 360);
  const [c1, c2] = controls ?? [{x: c, y: a.y}, {x: c, y: b.y}];
  // the head follows the curve's direction at b (from its last control point)
  const t = Math.atan2(b.y - c2.y, b.x - c2.x);
  const wing = (s: number) => `${b.x - HEAD * Math.cos(t) - s * HEAD * 0.8 * Math.sin(t)} ${b.y - HEAD * Math.sin(t) + s * HEAD * 0.8 * Math.cos(t)}`;
  const stroke = {fill: "none", stroke: COLORS.accent, strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round"} as const;
  return (
    <svg style={{position: "absolute", left: 0, top: 0, width: FRAME.w, height: FRAME.h, overflow: "visible"}}>
      <path d={`M ${a.x} ${a.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${b.x} ${b.y}`} {...stroke} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      <path d={`M ${wing(1)} L ${b.x} ${b.y} L ${wing(-1)}`} {...stroke} opacity={interpolate(p, [0.85, 1], [0, 1], {extrapolateLeft: "clamp"})} />
    </svg>
  );
};
