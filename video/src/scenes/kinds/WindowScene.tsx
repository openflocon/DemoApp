import {Img, Sequence, staticFile, useCurrentFrame} from "remotion";
import {cameraAt, fitRect} from "../camera";
import {SHOTS, fullRectOf} from "../shots";
import {clipFrames, type WindowScene as Spec} from "../spec";
import {COLORS, sans, TRANSCRIPT_VIEWPORT, WINDOW_VIEWPORT} from "../theme";
import {Background} from "../parts/Background";
import {TimedHeadlines} from "../parts/Headline";
import {Phone, phoneK} from "../parts/Phone";
import {RushFrame} from "../parts/RushFrame";
import {Scribble} from "../parts/Scribble";
import {box} from "../parts/draw";
import {WindowCard} from "../parts/WindowCard";

const PHONE = {x: 700, y: 700, w: 330};

/** A window card under a headline; the camera (rush px) pushes in and pulls back across the clips, which play back to back. */
export const WindowScene: React.FC<{scene: Spec}> = ({scene}) => {
  const frame = useCurrentFrame();
  let start = 0;
  const clips = scene.clips.map((clip) => {
    const c = {clip, from: start, frames: clipFrames(clip)};
    start += c.frames;
    return c;
  });
  const current = clips.filter((c) => c.from <= frame).at(-1) ?? clips[0];
  const rect = cameraAt(frame, scene.camera, fullRectOf(current.clip.shot));
  const viewport = scene.transcript ? TRANSCRIPT_VIEWPORT : WINDOW_VIEWPORT;
  const {k, w, h} = fitRect(rect, viewport);
  const transcript = scene.transcript?.filter(({fromFrame}) => fromFrame <= frame).at(-1);
  const circle = scene.circle;
  return (
    <Background>
      <TimedHeadlines items={scene.headlines} />
      <WindowCard rect={{x: viewport.x + (viewport.w - w) / 2, y: viewport.y + (viewport.h - h) / 2, w, h}}>
        {clips.map(({clip, from, frames}) => (
          <Sequence key={from} from={from} durationInFrames={frames} layout="none">
            <RushFrame shot={clip.shot} fromMs={clip.fromMs} crop={rect} k={k} />
          </Sequence>
        ))}
        {circle && <Scribble from={circle.atFrame} style={box({
          x: (circle.rect.x - rect.x) * k,
          y: (circle.rect.y - rect.y) * k,
          w: circle.rect.w * k,
          h: circle.rect.h * k,
        })} />}
      </WindowCard>
      {transcript && (
        <div style={{position: "absolute", left: 90, right: 90, top: 925, fontFamily: sans, color: COLORS.ink}}>
          <div style={{
            display: "flex", alignItems: "center", gap: 14,
            fontSize: scene.transcriptLabelSize ?? 24, fontWeight: 700, letterSpacing: 1, color: COLORS.accent, marginBottom: 16,
          }}>
            {transcript.icon && <Img src={staticFile(transcript.icon)} alt="" style={{height: "0.85em", imageRendering: "pixelated"}} />}
            {transcript.label}
          </div>
          <div style={{fontSize: 42, fontWeight: 600, lineHeight: 1.2}}>
            {transcript.lines.map((line) => <div key={line}>{line}</div>)}
          </div>
        </div>
      )}
      {scene.phone && (
        <Phone {...PHONE}>
          {clips.map(({clip, from, frames}) => (
            <Sequence key={from} from={from} durationInFrames={frames} layout="none">
              {clip.phoneHold ? (
                <RushFrame device shot={clip.phoneHold.shot} fromMs={clip.phoneHold.atMs} hold k={phoneK(PHONE.w)} />
              ) : (
                <RushFrame device shot={clip.shot} fromMs={clip.fromMs - SHOTS[clip.shot].deviceOffsetMs} k={phoneK(PHONE.w)} />
              )}
            </Sequence>
          ))}
        </Phone>
      )}
    </Background>
  );
};
