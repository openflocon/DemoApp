import {spring, useCurrentFrame, useVideoConfig} from "remotion";
import type {Rect} from "../camera";
import {DEVICE_RECT} from "../shots";
import {proofScreen, type ProofScene as Spec} from "../spec";
import {FRAME, PROOF_CARD_W} from "../theme";
import {Arrow} from "../parts/Arrow";
import {Background} from "../parts/Background";
import {box} from "../parts/draw";
import {Headline} from "../parts/Headline";
import {Highlight} from "../parts/Highlight";
import {Phone, onScreen, phoneH, phoneK} from "../parts/Phone";
import {RushFrame} from "../parts/RushFrame";
import {Scribble} from "../parts/Scribble";
import {WindowCard} from "../parts/WindowCard";

const X = (FRAME.w - PROOF_CARD_W) / 2;
const CARD_Y = 290;
const GAP = 90;
const BOTTOM = FRAME.h - 40;
const T = {card: 4, screen: 12, highlight: 30, circle: 38, arrow: 46};

/** Payload snippet card on top, what the phone shows below (snippet card or whole phone), linked by highlight, circle, arrow. */
export const ProofScene: React.FC<{scene: Spec}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = (from: number): React.CSSProperties => {
    const s = spring({frame: frame - from, fps, durationInFrames: 20, config: {damping: 200}});
    return {opacity: s, transform: `translateY(${(1 - s) * 40}px)`};
  };
  const {card} = scene;
  const ck = PROOF_CARD_W / card.crop.w;
  const cardRect: Rect = {x: X, y: CARD_Y, w: PROOF_CARD_W, h: card.crop.h * ck};
  const highlight = card.highlight && {x: X + card.highlight.x * ck, y: CARD_Y + card.highlight.y * ck, w: card.highlight.w * ck, h: card.highlight.h * ck};

  const screen = proofScreen(scene);
  const {crop, circle} = scene.screen;
  const top = cardRect.y + cardRect.h + GAP;
  let screenView: React.ReactNode;
  let screenRect: Rect;
  let circleRect: Rect | undefined;
  if (crop) {
    const sk = PROOF_CARD_W / crop.w;
    screenRect = {x: X, y: top, w: PROOF_CARD_W, h: crop.h * sk};
    circleRect = circle && {x: X + (circle.x - crop.x) * sk, y: top + (circle.y - crop.y) * sk, w: circle.w * sk, h: circle.h * sk};
    screenView = (
      <WindowCard rect={screenRect} style={{background: "#f8f7fc", ...enter(T.screen)}}>
        <RushFrame device shot={screen.shot} fromMs={screen.fromMs} hold={screen.hold} crop={crop} k={sk} />
      </WindowCard>
    );
  } else {
    // whole phone, as big as fits under the card
    const y = cardRect.y + cardRect.h + GAP / 2;
    const w = Math.min(500, ((BOTTOM - y - 24) * DEVICE_RECT.w) / DEVICE_RECT.h + 24);
    const x = (FRAME.w - w) / 2;
    screenRect = {x, y, w, h: phoneH(w)};
    circleRect = circle && onScreen(x, y, w, circle);
    screenView = (
      <Phone x={x} y={y} w={w} style={enter(T.screen)}>
        <RushFrame device shot={screen.shot} fromMs={screen.fromMs} hold={screen.hold} k={phoneK(w)} />
      </Phone>
    );
  }
  const a = circleRect ? {x: circleRect.x + circleRect.w, y: circleRect.y + circleRect.h / 2} : {x: screenRect.x + screenRect.w / 2, y: screenRect.y};
  const b = highlight ? {x: highlight.x + highlight.w + 14, y: highlight.y + highlight.h / 2} : {x: cardRect.x + cardRect.w / 2, y: cardRect.y + cardRect.h + 14};
  return (
    <Background>
      <Headline text={scene.headline} />
      <WindowCard rect={cardRect} style={enter(T.card)}>
        <RushFrame shot={card.shot} fromMs={card.fromMs} hold={card.hold} crop={card.crop} k={ck} />
      </WindowCard>
      {screenView}
      {highlight && <Highlight rect={highlight} from={T.highlight} />}
      {circleRect && <Scribble from={T.circle} style={box(circleRect)} />}
      {scene.arrow && <Arrow a={a} b={b} from={T.arrow} />}
    </Background>
  );
};
