import {spring, useCurrentFrame, useVideoConfig} from "remotion";
import type {SituationScene as Spec} from "../spec";
import {Background} from "../parts/Background";
import {box} from "../parts/draw";
import {MessageCard} from "../parts/MessageCard";
import {Phone, onScreen, phoneK} from "../parts/Phone";
import {RushFrame} from "../parts/RushFrame";
import {Scribble} from "../parts/Scribble";

const PHONE = {x: 290, y: 190, w: 500};

/** Phone hero sliding up, a teammate's message popping in, the bug circled. */
export const SituationScene: React.FC<{scene: Spec}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rise = (1 - spring({frame, fps, durationInFrames: 24, config: {damping: 200}})) * 80;
  const {phone, message, circle} = scene;
  return (
    <Background>
      <div style={{position: "absolute", inset: 0, transform: `translateY(${rise}px)`}}>
        <Phone {...PHONE}>
          <RushFrame device shot={phone.shot} fromMs={phone.fromMs} hold={phone.hold} k={phoneK(PHONE.w)} />
        </Phone>
        {circle && <Scribble from={circle.atFrame} style={box(onScreen(PHONE.x, PHONE.y, PHONE.w, circle.rect))} />}
      </div>
      <MessageCard author={message.author} text={message.text} from={message.atFrame} />
    </Background>
  );
};
