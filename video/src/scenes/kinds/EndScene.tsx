import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from "remotion";
import {COLORS, REPO_URL, sans, serif} from "../theme";
import {Background} from "../parts/Background";

export const EndScene: React.FC = () => {
  const opacity = interpolate(useCurrentFrame(), [0, 12], [0, 1], {extrapolateRight: "clamp"});
  return (
    <Background>
      <AbsoluteFill style={{alignItems: "center", justifyContent: "center", opacity}}>
        <Img src={staticFile("app_icon_small.png")} style={{width: 220, height: 220, borderRadius: 48}} />
        <div style={{fontFamily: serif, fontSize: 120, lineHeight: 1, color: COLORS.ink, marginTop: 40}}>Flocon</div>
        <div style={{fontFamily: sans, fontSize: 34, color: COLORS.sub, marginTop: 28}}>Open source · Android, iOS, KMP, Flutter</div>
        <div style={{fontFamily: sans, fontSize: 32, fontWeight: 600, color: COLORS.sub, marginTop: 14}}>{REPO_URL}</div>
      </AbsoluteFill>
    </Background>
  );
};
