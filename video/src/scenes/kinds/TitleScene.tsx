import {AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import type {TitleScene as Spec} from "../spec";
import {parseMarked} from "../text";
import {COLORS, TRANSITION_FRAMES, sans, serif} from "../theme";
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
      <AbsoluteFill style={{alignItems: "center", justifyContent: scene.columns ? "flex-start" : "center", paddingTop: scene.columns ? 230 : 0}}>
        {scene.icon && (
          <Img src={staticFile("app_icon_small.png")} style={{width: 180, height: 180, borderRadius: 40, marginBottom: 56, opacity: enter, transform: `scale(${0.9 + 0.1 * enter})`}} />
        )}
        <div
          style={{
            maxWidth: 880, textAlign: "center", fontFamily: serif, fontSize: scene.columns || scene.bullets ? 92 : 104, lineHeight: 1.05, color: COLORS.ink, textWrap: "balance", whiteSpace: "pre-line",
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
        {scene.sub && (
          <div style={{marginTop: 56, fontFamily: sans, fontWeight: 600, fontSize: 46, color: COLORS.sub, opacity: spring({frame: frame - 10, fps, durationInFrames: 14, config: {damping: 200}})}}>
            {scene.sub}
          </div>
        )}
        {scene.bullets && (
          <ul style={{
            maxWidth: 855, margin: "66px 0 0", paddingLeft: 44, fontFamily: sans, fontSize: 44,
            lineHeight: 1.4, fontWeight: 600, color: COLORS.ink, opacity: enter,
          }}>
            {scene.bullets.map((item) => <li key={item} style={{paddingLeft: 8, marginBottom: 16}}>{item}</li>)}
          </ul>
        )}
        {scene.columns && (
          <div style={{display: "flex", gap: 70, marginTop: 110, fontFamily: sans, fontSize: 44, lineHeight: 1.5}}>
            {scene.columns.map((col, c) => (
              <div key={c} style={{width: 440}}>
                {[col.heading, ...col.items].map((text, r) => {
                  // the whole list is in by ~1 s (frame 30): a row every 5 frames from frame 8
                  const p = spring({frame: frame - 8 - r * 5, fps, durationInFrames: 12, config: {damping: 200}});
                  return (
                    <div key={r} style={{color: r === 0 ? COLORS.accent : COLORS.ink, fontWeight: r === 0 ? 700 : 600, marginBottom: r === 0 ? 14 : 0, opacity: p, transform: `translateY(${(1 - p) * 16}px)`}}>
                      {text}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </AbsoluteFill>
    </Background>
  );
};
