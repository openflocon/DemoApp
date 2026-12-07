import {loadFont as loadSerif} from "@remotion/google-fonts/InstrumentSerif";
import {loadFont as loadSans} from "@remotion/google-fonts/Inter";

export const FPS = 30;
/** Playback rate of a held (frozen) rush frame: < 1 frame of drift over a 10 s hold. */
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
export const BACKGROUND = `radial-gradient(ellipse at 50% -10%, ${COLORS.bgTop} 0%, ${COLORS.bgMid} 55%, ${COLORS.bgBottom} 100%)`;

export const serif = loadSerif("normal", {weights: ["400"], subsets: ["latin"]}).fontFamily;
export const sans = loadSans("normal", {weights: ["400", "600", "700"], subsets: ["latin"]}).fontFamily;

export const CARD_RADIUS = 24;
/** Soft shadow + 1 px light border. */
export const CARD_SHADOW = "0 30px 80px rgba(0,0,0,0.45), 0 4px 16px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.08)";
export const HEADLINE_BOX = {top: 70, height: 170};
export const WINDOW_VIEWPORT = {x: 50, y: 260, w: 980, h: 800};
export const TRANSCRIPT_VIEWPORT = {x: 90, y: 245, w: 900, h: 620};
export const PROOF_CARD_W = 936;
/** Side-by-side proof: the whole phone on the right (phoneH(480) = 1037 px, the most that fits from y 260 to the 40 px bottom margin). */
export const PROOF_SIDE_PHONE_W = 480;
/** …and the card on the left, with 40 px margins and gap. */
export const PROOF_SIDE_CARD_W = FRAME.w - 3 * 40 - PROOF_SIDE_PHONE_W;
export const XRAY_CARD_W = 560;
export const MIN_TEXT_PX = 28;
export const RUSH_TEXT_PT = 13;
export const TRANSITION_FRAMES = 12;
export const END_FRAMES = 105;
export const REPO_URL = "github.com/openflocon/Flocon";
