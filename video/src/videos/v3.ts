import {segmentsDuration, type Segment, type VideoSpec} from "../layout";

// V3 "Ask Claude about your network calls" — terminal take video/public/rushes/v3-terminal (iTerm, windowPt 843x774, scale 2)
// + Flocon take rushes/v3-flocon (windowPt 1708x1064). Times = desktop-rush ms, rects = rush px of the shot on screen.
// Terminal: 0-1.8 s unusable (failed launch, trust dialog, /Users prompts: never show); banner + prompt from 1.85 s,
// "Calling flocon N times" from ~5 s, answer (products/27.json, "price": null, cause, next steps) lands at 15.9 s, static to 40.5 s.
// Flocon: list static to 10.9 s, fast scroll 10.9-12.5 s, Filter "products/27" 14.0 s, products/27.json detail + JSON body 16.3 s.
// Device: Aurora Lamp at €0.00 the whole time, white sync flash ~2-4 s in both device rushes: held at 1.0 s (before the flash).
const HOLD = 1000;
const FLOCON = {shot: "v3-flocon", desktopPt: {w: 1708, h: 1064}, deviceHoldMs: HOLD};
const segments: Segment[] = [
  {fromMs: 0, toMs: 1500, card: "100+ calls. Which one broke this price?"}, // 0-45: opening title card
  {fromMs: 9900, toMs: 13000, ...FLOCON}, // 45-138: 100+ calls, fast scroll
  {fromMs: 0, toMs: 1500, card: "Just ask Claude Code."}, // 138-183: title card
  {fromMs: 2000, toMs: 7000, deviceHoldMs: HOLD}, // 183-333: banner + prompt, Claude starts calling flocon
  {fromMs: 9000, toMs: 12000, deviceHoldMs: HOLD}, // 333-423: "Calling flocon 5-6 times"
  {fromMs: 15600, toMs: 21000, deviceHoldMs: HOLD}, // 423-585: the answer lands (15.9 s)
  {fromMs: 13600, toMs: 20900, ...FLOCON}, // 585-804: Filter products/27, detail panel, JSON body
  {fromMs: 21000, toMs: 27500, deviceHoldMs: HOLD}, // 804-999: back to the answer, cause line
];

const W = 1002; // max readable zoom (text >= 28 px): 1002 x 835 rush px
const H = 835;

export const v3: VideoSpec = {
  id: "v3",
  shot: "v3-terminal",
  durationInFrames: segmentsDuration(segments), // 999 frames = 33.3 s (+ end card)
  rushScale: 2,
  desktopPt: {w: 843, h: 774}, // terminal window; the Flocon segments carry their own size
  deviceOffsetMs: -1008, // t0.json desktopStartMs - deviceStartMs (unused: the device is held)
  segments,
  // A zoom must end >= TRANSITION frames before a cut to the other shot (rects are in that shot's pixels): layout.test.ts.
  zooms: [
    {fromFrame: 333, toFrame: 462, rect: {x: 0, y: 130, w: W, h: H}}, // (183-333 whole terminal) prompt, "Calling flocon N times", answer start
    {fromFrame: 462, toFrame: 570, rect: {x: 436, y: 420, w: W, h: H}}, // GET …/products/27.json + "price": null
    {fromFrame: 715, toFrame: 789, rect: {x: 2410, y: 640, w: W, h: H}}, // Flocon JSON body: "title": "Aurora Lamp", "price": null
    {fromFrame: 864, toFrame: 934, rect: {x: 0, y: 440, w: W, h: H}}, // Cause: the server returned a null price…
    {fromFrame: 934, toFrame: 999, rect: {x: 684, y: 440, w: W, h: H}}, // …The error is in the API data, not in the network layer
  ],
  captions: [
    {fromFrame: 333, toFrame: 423, text: "It digs through Flocon via MCP."},
    {fromFrame: 423, toFrame: 585, text: "The exact call. The exact field."},
    {fromFrame: 585, toFrame: 804, text: "Same call in Flocon. price: null."},
    {fromFrame: 804, toFrame: 999, text: "Not a UI bug. A backend null."},
  ],
};
