import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from "remotion";
import {loadFont} from "@remotion/google-fonts/Inter";
import {EndCard, END_CARD_FRAMES} from "./EndCard";
import {FPS, captionAt, zoomAt, type Rect, type VideoSpec} from "./layout";

const {fontFamily} = loadFont("normal", {weights: ["700"], subsets: ["latin"]});

export type Format = "4x5" | "16x9";

export const DIMENSIONS: Record<Format, {width: number; height: number}> = {
  "4x5": {width: 1080, height: 1350},
  "16x9": {width: 1920, height: 1080},
};

const DEVICE_W = 380;
const DEVICE_H = Math.round((DEVICE_W * 2400) / 1080);
const MARGIN = 30;

export const totalFrames = (spec: VideoSpec) => spec.durationInFrames + END_CARD_FRAMES;

const Main: React.FC<{spec: VideoSpec; format: Format}> = ({spec, format}) => {
  const frame = useCurrentFrame();
  const {width, height} = DIMENSIONS[format];
  const is45 = format === "4x5";
  // Desktop area: top 1080x900 in 4:5; left 1440x900 (+ caption band below) in 16:9.
  const area = is45 ? {w: 1080, h: 900} : {w: 1440, h: 900};
  const desktopPx = {w: 1440 * spec.rushScale, h: 900 * spec.rushScale};
  const full: Rect = {x: 0, y: 0, w: desktopPx.w, h: desktopPx.h};
  const r = zoomAt(frame, spec.zooms, full);
  const k = Math.min(area.w / r.w, area.h / r.h);
  const left = (area.w - r.w * k) / 2 - r.x * k;
  const top = (area.h - r.h * k) / 2 - r.y * k;

  const caption = captionAt(frame, spec.captions);
  const offsetFrames = Math.round((spec.deviceOffsetMs / 1000) * FPS);

  const deviceStyle: React.CSSProperties = {
    position: "absolute",
    width: DEVICE_W,
    height: DEVICE_H,
    boxSizing: "border-box",
    borderRadius: 40,
    overflow: "hidden",
    boxShadow: "0 12px 40px rgba(0,0,0,0.5)",
    border: "4px solid #1f2430",
    right: MARGIN,
    bottom: is45 ? MARGIN : 180 + (900 - DEVICE_H) / 2,
  };

  const captionStyle: React.CSSProperties = {
    position: "absolute",
    left: is45 ? MARGIN : 0,
    bottom: is45 ? MARGIN : 0,
    width: is45 ? width - DEVICE_W - MARGIN * 3 : width,
    height: is45 ? undefined : 180,
    minHeight: is45 ? 120 : undefined,
    boxSizing: "border-box",
    padding: "20px 28px",
    display: "flex",
    alignItems: "center",
    borderRadius: is45 ? 24 : 0,
    backgroundColor: "rgba(10,12,16,0.82)",
    color: "white",
    fontFamily,
    fontWeight: 700,
    fontSize: 44,
    lineHeight: 1.2,
  };

  const deviceSrc = staticFile(`rushes/${spec.shot}/device.mp4`);
  return (
    <AbsoluteFill style={{backgroundColor: "#0f1115"}}>
      <div style={{position: "absolute", left: 0, top: 0, width: area.w, height: area.h, overflow: "hidden"}}>
        <OffthreadVideo
          src={staticFile(`rushes/${spec.shot}/desktop.mov`)}
          muted
          style={{position: "absolute", left, top, width: desktopPx.w * k, height: desktopPx.h * k, maxWidth: "none"}}
        />
      </div>
      <div style={deviceStyle}>
        {offsetFrames >= 0 ? (
          <Sequence from={offsetFrames} layout="none">
            <OffthreadVideo src={deviceSrc} muted style={{width: "100%", height: "100%", objectFit: "cover"}} />
          </Sequence>
        ) : (
          <OffthreadVideo
            src={deviceSrc}
            trimBefore={-offsetFrames}
            muted
            style={{width: "100%", height: "100%", objectFit: "cover"}}
          />
        )}
      </div>
      {caption && <div style={captionStyle}>{caption}</div>}
    </AbsoluteFill>
  );
};

export const PromoVideo: React.FC<{spec: VideoSpec; format: Format}> = ({spec, format}) => (
  <AbsoluteFill>
    <Sequence durationInFrames={spec.durationInFrames}>
      <Main spec={spec} format={format} />
    </Sequence>
    <Sequence from={spec.durationInFrames} durationInFrames={END_CARD_FRAMES}>
      <EndCard />
    </Sequence>
  </AbsoluteFill>
);
