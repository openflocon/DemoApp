import type {VideoSpec} from "../layout";

// Placeholder spec: replace shot, zooms and captions once rushes are recorded.
export const v1: VideoSpec = {
  id: "v1",
  shot: "placeholder",
  durationInFrames: 270,
  rushScale: 2,
  desktopPt: {w: 1708, h: 1064}, // t0.json windowPt of the recorded Flocon window
  deviceOffsetMs: 0,
  zooms: [
    {fromFrame: 60, toFrame: 140, rect: {x: 300, y: 200, w: 900, h: 750}},
    {fromFrame: 170, toFrame: 240, rect: {x: 1200, y: 600, w: 900, h: 750}},
  ],
  captions: [
    {fromFrame: 10, toFrame: 90, text: "TODO"},
    {fromFrame: 120, toFrame: 240, text: "TODO"},
  ],
};
