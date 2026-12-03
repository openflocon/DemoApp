import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from "remotion";
import {loadFont} from "@remotion/google-fonts/Inter";

const {fontFamily} = loadFont("normal", {weights: ["700"], subsets: ["latin"]});

export const END_CARD_FRAMES = 105; // 3.5 s at 30 fps
export const REPO_URL = "github.com/openflocon/Flocon";

export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 12], [0, 1], {extrapolateRight: "clamp"});
  return (
    <AbsoluteFill
      style={{backgroundColor: "#0f1115", alignItems: "center", justifyContent: "center", opacity, fontFamily}}
    >
      <Img src={staticFile("app_icon_small.png")} style={{width: 220, height: 220, borderRadius: 48}} />
      <div style={{color: "white", fontSize: 64, fontWeight: 700, marginTop: 40}}>Flocon</div>
      <div style={{color: "#9aa4b2", fontSize: 36, fontWeight: 700, marginTop: 16}}>{REPO_URL}</div>
    </AbsoluteFill>
  );
};
