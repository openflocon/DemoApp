import {useCurrentFrame} from "remotion";
import {COLORS} from "../theme";
import {drawProgress} from "./draw";

const PATH = "M 36 84 C 18 36, 170 8, 300 16 C 384 22, 398 74, 356 108 C 300 142, 96 142, 40 114 C 8 96, 22 56, 78 40";

/** Hand-drawn ellipse filling `style`'s box, drawing itself on from frame `from`. */
export const Scribble: React.FC<{from: number; style: React.CSSProperties}> = ({from, style}) => {
  const p = drawProgress(useCurrentFrame(), from);
  if (p === 0) return null;
  return (
    <svg style={{position: "absolute", overflow: "visible", ...style}} viewBox="0 0 400 140" preserveAspectRatio="none">
      <path
        d={PATH} fill="none" stroke={COLORS.accent} strokeWidth={5} strokeLinecap="round" vectorEffect="non-scaling-stroke"
        pathLength={1} strokeDasharray={p < 1 ? "1 1" : undefined} strokeDashoffset={1 - p}
      />
    </svg>
  );
};
