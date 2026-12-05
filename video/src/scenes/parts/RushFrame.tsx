import {OffthreadVideo, staticFile} from "remotion";
import type {Rect} from "../camera";
import {DEVICE_RECT, fullRectOf, type ShotId} from "../shots";
import {msToFrames} from "../spec";
import {HOLD_RATE} from "../theme";

/** `crop` (rush px, default: the whole rush) of a rush at `k` frame px per rush px, live from `fromMs` or held there. */
export const RushFrame: React.FC<{shot: ShotId; device?: boolean; fromMs: number; hold?: boolean; crop?: Rect; k: number}> = ({shot, device, fromMs, hold, crop, k}) => {
  const full = device ? DEVICE_RECT : fullRectOf(shot);
  const c = crop ?? full;
  return (
    <div style={{position: "relative", width: c.w * k, height: c.h * k, overflow: "hidden"}}>
      <OffthreadVideo
        src={staticFile(`rushes/${shot}/${device ? "device.mp4" : "desktop.mov"}`)}
        trimBefore={msToFrames(fromMs)}
        playbackRate={hold ? HOLD_RATE : 1}
        muted
        style={{position: "absolute", left: -c.x * k, top: -c.y * k, width: full.w * k, height: full.h * k, maxWidth: "none"}}
      />
    </div>
  );
};
