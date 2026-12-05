import {spring, useCurrentFrame, useVideoConfig} from "remotion";
import type {XRayScene as Spec} from "../spec";
import {COLORS, FRAME, TRANSITION_FRAMES, XRAY_CARD_W} from "../theme";
import {Background} from "../parts/Background";
import {drawProgress} from "../parts/draw";
import {Headline} from "../parts/Headline";
import {Highlight} from "../parts/Highlight";
import {Phone, onScreen, phoneH, phoneK} from "../parts/Phone";
import {RushFrame} from "../parts/RushFrame";
import {WindowCard} from "../parts/WindowCard";

const TOP = 260;
const BOTTOM = FRAME.h - 40;
const PW = 400;
const PHONE = {x: 40, y: TOP + (BOTTOM - TOP - phoneH(PW)) / 2, w: PW};
const CARD_X = FRAME.w - 40 - XRAY_CARD_W;
const GAP = 24;
/** The first part lights up as the cross-fade in ends; the last one is held HOLD frames past its step. */
const LEAD = TRANSITION_FRAMES;
const HOLD = 30;

/** Phone hero; its screen regions light up one by one, each linked by a line to a snippet card of the Flocon row behind it. */
export const XRayScene: React.FC<{scene: Spec}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const step = Math.floor((scene.frames - LEAD - HOLD) / scene.parts.length);
  const parts = scene.parts.map((p, i) => {
    const k = XRAY_CARD_W / p.card.crop.w;
    const region = onScreen(PHONE.x, PHONE.y, PHONE.w, p.region);
    return {...p, i, k, region, h: p.card.crop.h * k, y: 0, at: LEAD + i * step};
  });
  // cards beside their regions, top to bottom, without overlapping, kept on screen
  let bottom = -Infinity;
  for (const p of [...parts].sort((a, b) => a.region.y - b.region.y)) {
    p.y = Math.max(p.region.y + p.region.h / 2 - p.h / 2, bottom + GAP, TOP);
    bottom = p.y + p.h;
  }
  const overflow = Math.max(0, bottom - BOTTOM);
  parts.forEach((p) => (p.y -= overflow));

  return (
    <Background>
      <Headline text={scene.headline} />
      <Phone {...PHONE}>
        <RushFrame device shot={scene.phone.shot} fromMs={scene.phone.atMs} hold k={phoneK(PW)} />
      </Phone>
      <svg style={{position: "absolute", left: 0, top: 0, width: FRAME.w, height: FRAME.h}}>
        {parts.map((p) => {
          const line = drawProgress(frame, p.at + 4);
          if (line === 0) return null;
          const a = {x: p.region.x + p.region.w, y: p.region.y + p.region.h / 2};
          const b = {x: CARD_X - 10, y: p.y + p.h / 2};
          return (
            <g key={p.i} stroke={COLORS.accent} strokeWidth={4} fill="none" strokeLinecap="round">
              <path d={`M ${a.x} ${a.y} C ${a.x + 90} ${a.y}, ${b.x - 90} ${b.y}, ${b.x} ${b.y}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - line} />
              <circle cx={a.x} cy={a.y} r={7} fill={COLORS.accent} stroke="none" />
            </g>
          );
        })}
      </svg>
      {parts.map((p) => {
        const s = spring({frame: frame - p.at - 10, fps, durationInFrames: 20, config: {damping: 200}});
        return (
          <div key={p.i}>
            <Highlight rect={p.region} from={p.at} />
            {frame >= p.at + 10 && (
              <WindowCard rect={{x: CARD_X, y: p.y, w: XRAY_CARD_W, h: p.h}} style={{opacity: s, transform: `translateX(${(1 - s) * 40}px)`}}>
                <RushFrame shot={p.card.shot} fromMs={p.card.atMs} hold crop={p.card.crop} k={p.k} />
              </WindowCard>
            )}
          </div>
        );
      })}
    </Background>
  );
};
