import type {Rect} from "../camera";
import {CARD_RADIUS, CARD_SHADOW} from "../theme";
import {box} from "./draw";

/** Rounded floating card at `rect` (frame px): a window, or a snippet of one. */
export const WindowCard: React.FC<{rect: Rect; style?: React.CSSProperties; children: React.ReactNode}> = ({rect, style, children}) => (
  <div style={{...box(rect), borderRadius: CARD_RADIUS, overflow: "hidden", boxShadow: CARD_SHADOW, background: "#0b0b10", ...style}}>{children}</div>
);
