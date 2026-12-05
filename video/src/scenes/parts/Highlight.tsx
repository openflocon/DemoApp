import {useCurrentFrame} from "remotion";
import type {Rect} from "../camera";
import {COLORS} from "../theme";
import {box, drawProgress} from "./draw";

/** Accent box around `rect` (frame px), popping in from frame `from`. */
export const Highlight: React.FC<{rect: Rect; from: number}> = ({rect, from}) => {
  const p = drawProgress(useCurrentFrame(), from, 8);
  return (
    <div
      style={{
        ...box(rect), boxSizing: "border-box", borderRadius: 12, border: `4px solid ${COLORS.accent}`, background: "rgba(255,197,61,0.12)",
        opacity: p, transform: `scale(${1.08 - 0.08 * p})`,
      }}
    />
  );
};
