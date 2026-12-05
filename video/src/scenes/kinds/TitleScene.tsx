import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from "remotion";
import type {TitleScene as Spec} from "../spec";
import {parseMarked} from "../text";
import {COLORS, TRANSITION_FRAMES, serif} from "../theme";
import {Background} from "../parts/Background";
import {Scribble} from "../parts/Scribble";

/** Punctuation right after a circled span goes inside the circle ("*this price*?" circles "this price?"). */
const PUNCT = /^[?!.,:;]+/;

/** One serif sentence, centred; `*…*` words get the hand-drawn circle once the fade-in is done. */
export const TitleScene: React.FC<{scene: Spec}> = ({scene}) => {
  const frame = useCurrentFrame();
  const marks = parseMarked(scene.text);
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, durationInFrames: 20, config: {damping: 200}});
  return (
    <Background>
      <AbsoluteFill style={{alignItems: "center", justifyContent: "center"}}>
        <div
          style={{
            maxWidth: 880, textAlign: "center", fontFamily: serif, fontSize: 104, lineHeight: 1.05, color: COLORS.ink, textWrap: "balance", whiteSpace: "pre-line",
            opacity: enter, transform: `translateY(${(1 - enter) * 24}px)`,
          }}
        >
          {marks.map((m, i) =>
            m.marked ? (
              <span key={i} style={{position: "relative", display: "inline-block"}}>
                {m.text + (marks[i + 1]?.text.match(PUNCT)?.[0] ?? "")}
                <Scribble from={TRANSITION_FRAMES + 2} style={{left: "-0.38em", top: "-0.13em", width: "calc(100% + 0.76em)", height: "calc(100% + 0.39em)"}} />
              </span>
            ) : (
              (marks[i - 1]?.marked ? m.text.replace(PUNCT, "") : m.text)
            ),
          )}
        </div>
      </AbsoluteFill>
    </Background>
  );
};
