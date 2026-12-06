import {interpolate, useCurrentFrame} from "remotion";
import type {TimedText} from "../spec";
import {parseMarked} from "../text";
import {COLORS, HEADLINE_BOX, serif} from "../theme";

const FADE = 10;

/** `*…*` spans in the accent colour. */
export const Marked: React.FC<{text: string}> = ({text}) => (
  <>{parseMarked(text).map((m, i) => (m.marked ? <span key={i} style={{color: COLORS.accent}}>{m.text}</span> : m.text))}</>
);

export const Headline: React.FC<{text: string; opacity?: number}> = ({text, opacity = 1}) => (
  <div
    style={{
      position: "absolute", left: 70, right: 70, top: HEADLINE_BOX.top, height: HEADLINE_BOX.height, opacity,
      display: "flex", alignItems: "center", justifyContent: "center",
      textAlign: "center", fontFamily: serif, fontSize: 76, lineHeight: 1.08, color: COLORS.ink, textWrap: "balance", whiteSpace: "pre-line",
    }}
  >
    <div>
      <Marked text={text} />
    </div>
  </div>
);

/** Headlines that cross-fade when the next one starts. */
export const TimedHeadlines: React.FC<{items: TimedText[]}> = ({items}) => {
  const frame = useCurrentFrame();
  const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
  return (
    <>
      {items.map((h, i) => {
        const next = items[i + 1]?.fromFrame;
        const fadeIn = h.fromFrame === 0 ? 1 : interpolate(frame, [h.fromFrame, h.fromFrame + FADE], [0, 1], clamp);
        const fadeOut = next === undefined ? 1 : interpolate(frame, [next, next + FADE], [1, 0], clamp);
        const opacity = Math.min(fadeIn, fadeOut);
        return opacity > 0 && <Headline key={i} text={h.text} opacity={opacity} />;
      })}
    </>
  );
};
