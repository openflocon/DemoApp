import {loadFont as loadSerif} from "@remotion/google-fonts/InstrumentSerif";
import {loadFont as loadSans} from "@remotion/google-fonts/Inter";

export const FPS = 30;
/** Per-frame zoom drift while a camera holds still. */
export const HOLD_RATE = 0.002;

export const FRAME = {w: 1080, h: 1350};
export const COLORS = {
  bgTop: "#3b2a6e",
  bgMid: "#1a1331",
  bgBottom: "#120d22",
  accent: "#ffc53d",
  ink: "#f5f0e8",
  sub: "#b9b0d0",
};
export const BACKGROUND = `linear-gradient(180deg, ${COLORS.bgTop} 0%, ${COLORS.bgMid} 45%, ${COLORS.bgBottom} 100%)`;

export const serif = loadSerif("normal", {weights: ["400"], subsets: ["latin"]}).fontFamily;
export const sans = loadSans("normal", {weights: ["400", "600", "700"], subsets: ["latin"]}).fontFamily;

export const CARD_RADIUS = 24;
export const CARD_SHADOW = "0 30px 80px rgba(0,0,0,0.45), 0 4px 16px rgba(0,0,0,0.3)";
export const HEADLINE_BOX = {top: 70, height: 170};
export const WINDOW_VIEWPORT = {x: 50, y: 260, w: 980, h: 800};
export const PROOF_CARD_W = 936;
export const XRAY_CARD_W = 560;
export const MIN_TEXT_PX = 28;
export const RUSH_TEXT_PT = 13;
export const TRANSITION_FRAMES = 12;
export const END_FRAMES = 105;
export const REPO_URL = "github.com/openflocon/Flocon";
