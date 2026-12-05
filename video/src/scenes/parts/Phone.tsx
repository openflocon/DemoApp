import {DEVICE_RECT} from "../shots";
import {CARD_SHADOW} from "../theme";

const PAD = 12;
/** Frame px per device px on a phone `w` wide. */
export const phoneK = (w: number) => (w - 2 * PAD) / DEVICE_RECT.w;
export const phoneH = (w: number) => DEVICE_RECT.h * phoneK(w) + 2 * PAD;
/** Frame rect of a device-px rect `r` on a phone at (x, y), `w` wide. */
export const onScreen = (x: number, y: number, w: number, r: {x: number; y: number; w: number; h: number}) => {
  const k = phoneK(w);
  return {x: x + PAD + r.x * k, y: y + PAD + r.y * k, w: r.w * k, h: r.h * k};
};

/** Device frame (black bezel) at (x, y), `w` wide; `children` fill the screen. */
export const Phone: React.FC<{x: number; y: number; w: number; style?: React.CSSProperties; children: React.ReactNode}> = ({x, y, w, style, children}) => (
  <div style={{position: "absolute", left: x, top: y, width: w, height: phoneH(w), padding: PAD, boxSizing: "border-box", borderRadius: 64, background: "#0b0b10", boxShadow: CARD_SHADOW, ...style}}>
    <div style={{position: "relative", width: "100%", height: "100%", borderRadius: 52, overflow: "hidden", background: "#f8f7fc"}}>{children}</div>
  </div>
);
