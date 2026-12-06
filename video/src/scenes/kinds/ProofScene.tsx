import {spring, useCurrentFrame, useVideoConfig} from "remotion";
import type {Rect} from "../camera";
import {DEVICE_RECT} from "../shots";
import {proofScreen, type ProofScene as Spec} from "../spec";
import {FRAME, PROOF_CARD_W, PROOF_SIDE_CARD_W, PROOF_SIDE_PHONE_W} from "../theme";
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
/** Side layout: 40 px margins, phone and card centred under the headline. */
const SIDE = {top: 260, margin: 40};

/**
 * Payload snippet card and what the phone shows (snippet card or whole phone), linked by highlight, circle, arrow.
 * Stacked: card on top, phone below, arrow from the phone to the card. Side: card left, whole phone right, arrow from the card to the phone.
 */
export const ProofScene: React.FC<{scene: Spec}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = (from: number): React.CSSProperties => {
    const s = spring({frame: frame - from, fps, durationInFrames: 20, config: {damping: 200}});
    return {opacity: s, transform: `translateY(${(1 - s) * 40}px)`};
  };
  const {card} = scene;
  const side = scene.layout === "side";
  const ck = (side ? PROOF_SIDE_CARD_W : PROOF_CARD_W) / card.crop.w;
  const cardH = card.crop.h * ck;

  const screen = proofScreen(scene);
  const {crop, circle} = scene.screen;
  const wholePhone = (x: number, y: number, w: number) => (
    <Phone x={x} y={y} w={w} style={enter(T.screen)}>
      <RushFrame device shot={screen.shot} fromMs={screen.fromMs} hold={screen.hold} k={phoneK(w)} />
    </Phone>
  );
  let cardRect: Rect;
  let screenView: React.ReactNode;
  let screenRect: Rect;
  let circleRect: Rect | undefined;
  if (side) {
    const w = PROOF_SIDE_PHONE_W;
    const x = FRAME.w - SIDE.margin - w;
    const y = SIDE.top + (BOTTOM - SIDE.top - phoneH(w)) / 2;
    screenRect = {x, y, w, h: phoneH(w)};
    cardRect = {x: SIDE.margin, y: y + (phoneH(w) - cardH) / 2, w: PROOF_SIDE_CARD_W, h: cardH};
    circleRect = circle && onScreen(x, y, w, circle);
    screenView = wholePhone(x, y, w);
  } else {
    cardRect = {x: X, y: CARD_Y, w: PROOF_CARD_W, h: cardH};
    const top = cardRect.y + cardRect.h + GAP;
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
      screenView = wholePhone(x, y, w);
    }
  }
  const highlight = card.highlight && {x: cardRect.x + card.highlight.x * ck, y: cardRect.y + card.highlight.y * ck, w: card.highlight.w * ck, h: card.highlight.h * ck};

  let arrow: React.ReactNode = null;
  if (scene.arrow && side) {
    // card → circle (or phone), an S from the card's right edge to the circle's left edge
    const target = circleRect ?? screenRect;
    const b = {x: target.x - 14, y: target.y + target.h / 2};
    const a = highlight
      ? {x: highlight.x + highlight.w + 14, y: highlight.y + highlight.h / 2}
      : {x: cardRect.x + cardRect.w + 14, y: Math.min(Math.max(b.y, cardRect.y + 40), cardRect.y + cardRect.h - 40)};
    const mid = (a.x + b.x) / 2;
    arrow = <Arrow a={a} b={b} from={T.arrow} controls={[{x: mid, y: a.y}, {x: mid, y: b.y}]} />;
  } else if (scene.arrow === "left" && circleRect && highlight) {
    const a = {x: circleRect.x - 12, y: circleRect.y + circleRect.h / 2};
    const b = {x: highlight.x - 12, y: highlight.y + highlight.h / 2};
    const x = Math.max(12, Math.min(a.x, b.x) - 78);
    arrow = <Arrow a={a} b={b} from={T.arrow} controls={[{x, y: a.y}, {x, y: b.y}]} />;
  } else if (scene.arrow) {
    const a = circleRect ? {x: circleRect.x + circleRect.w, y: circleRect.y + circleRect.h / 2} : {x: screenRect.x + screenRect.w / 2, y: screenRect.y};
    const b = highlight ? {x: highlight.x + highlight.w + 14, y: highlight.y + highlight.h / 2} : {x: cardRect.x + cardRect.w / 2, y: cardRect.y + cardRect.h + 14};
    arrow = <Arrow a={a} b={b} from={T.arrow} />;
  }
  return (
    <Background>
      <Headline text={scene.headline} />
      <WindowCard rect={cardRect} style={enter(T.card)}>
        <RushFrame shot={card.shot} fromMs={card.fromMs} hold={card.hold} crop={card.crop} k={ck} />
      </WindowCard>
      {screenView}
      {highlight && <Highlight rect={highlight} from={T.highlight} />}
      {circleRect && <Scribble from={T.circle} style={box(circleRect)} />}
      {arrow}
    </Background>
  );
};
