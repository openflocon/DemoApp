import {Sequence, useCurrentFrame} from "remotion";
import {cameraAt, fitRect} from "../camera";
import {SHOTS, fullRectOf} from "../shots";
import {clipFrames, type WindowScene as Spec} from "../spec";
import {WINDOW_VIEWPORT as VP} from "../theme";
import {Background} from "../parts/Background";
import {TimedHeadlines} from "../parts/Headline";
import {Phone, phoneK} from "../parts/Phone";
import {RushFrame} from "../parts/RushFrame";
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
  const {k, w, h} = fitRect(rect, VP);
  return (
    <Background>
      <TimedHeadlines items={scene.headlines} />
      <WindowCard rect={{x: VP.x + (VP.w - w) / 2, y: VP.y + (VP.h - h) / 2, w, h}}>
        {clips.map(({clip, from, frames}) => (
          <Sequence key={from} from={from} durationInFrames={frames} layout="none">
            <RushFrame shot={clip.shot} fromMs={clip.fromMs} crop={rect} k={k} />
          </Sequence>
        ))}
      </WindowCard>
      {scene.phone && (
        <Phone {...PHONE}>
          {clips.map(({clip, from, frames}) => (
            <Sequence key={from} from={from} durationInFrames={frames} layout="none">
              {clip.phoneHold ? (
                <RushFrame device shot={clip.phoneHold.shot} fromMs={clip.phoneHold.atMs} hold k={phoneK(PHONE.w)} />
              ) : (
                <RushFrame device shot={clip.shot} fromMs={clip.fromMs - SHOTS[clip.shot]!.deviceOffsetMs} k={phoneK(PHONE.w)} />
              )}
            </Sequence>
          ))}
        </Phone>
      )}
    </Background>
  );
};
