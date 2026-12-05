import {spring, useCurrentFrame, useVideoConfig} from "remotion";
import {sans} from "../theme";

/** Generic chat notification (fictional teammate), popping in from frame `from`. */
export const MessageCard: React.FC<{author: string; text: string; from: number}> = ({author, text, from}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < from) return null;
  const s = spring({frame: frame - from, fps, config: {damping: 14, stiffness: 170}});
  return (
    <div
      style={{
        position: "absolute", left: 70, top: 90, width: 600, padding: "26px 30px", borderRadius: 28, boxSizing: "border-box",
        background: "#ffffff", boxShadow: "0 24px 60px rgba(0,0,0,0.35)", fontFamily: sans, color: "#1b1530",
        opacity: Math.min(1, s * 2), transform: `translateY(${(1 - s) * -40}px) scale(${0.92 + 0.08 * s})`, transformOrigin: "top left",
      }}
    >
      <div style={{display: "flex", alignItems: "center", gap: 16}}>
        <div style={{width: 56, height: 56, borderRadius: 28, background: "#7c5cff", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 26}}>
          {author[0]}
        </div>
        <div style={{fontWeight: 700, fontSize: 26}}>{author}</div>
        <div style={{fontSize: 22, color: "#8a84a0", marginLeft: "auto"}}>now</div>
      </div>
      <div style={{fontSize: 30, lineHeight: 1.3, marginTop: 14}}>{text}</div>
    </div>
  );
};
