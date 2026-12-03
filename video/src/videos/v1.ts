import {segmentsDuration, type Segment, type VideoSpec} from "../layout";

// V1 "See what your app really sends" — main take video/public/rushes/v1 (t0.json: windowPt 1708x1064, scale 2,
// deviceOffsetMs -2957) + desktop pickup rushes/v1-headers (Headers expanded). Times = desktop-rush ms; rects = rush px (pt x 2).
// Main desktop beats: sync row 6.7 s, products/1.json 12.1 s, more rows to 14.1 s, row clicked -> panel 17.0 s,
// panel nudged 25.8 s, page-2 rows 35.4-36.1 s, products/3 + recommendations/3 41.1-42.6 s, Filter typed 44.6 s.
// Device (desktop = device - 2.957; scene changes on the 30 fps CFR device.mp4): catalog 11.43 s, Nova card pressed 13.50 s,
// Nova page 13.70 s (image 14.2 s), back 33.93 s, scroll 34.6-35.7 s, flings to the top 37.03/38.20 s, Drift card pressed
// 41.57 s, Drift page 42.50 s; the device rush ends at 44.9 s.
// Pickup: Headers expanded ~12.5 s, scrolled to the 21 headers 13.7 s, static to 22 s.
const segments: Segment[] = [
  {fromMs: 9400, toMs: 11500}, // catalog, Nova card pressed (device 13.50 s = desktop 10.94), page opens (13.70 s)
  {fromMs: 12000, toMs: 24500}, // cut the page-load wait: resume 0.3 s before products/1.json lands; rows; panel opens (17.0 s)
  {fromMs: 14000, toMs: 16800, shot: "v1-headers", deviceHoldMs: 20000}, // pickup: 21 headers; device held on the Nova page
  {fromMs: 30000, toMs: 33500}, // device back + scroll
  {fromMs: 35000, toMs: 36500}, // page-2 rows land
  {fromMs: 37800, toMs: 39300}, // Drift card pressed (device 41.57 s)
  {fromMs: 40800, toMs: 43000, deviceHoldMs: 44000}, // products/3, recommendations/3 land; device on the Drift page
  {fromMs: 44200, toMs: 50000, deviceHoldMs: 44000}, // Filter "recommendations" -> 2 rows
];

// Max readable zoom (text >= 28 px): 1002 x 835 rush px. Key content kept out of the lower-right device inset.
const W = 1002;
const H = 835;

export const v1: VideoSpec = {
  id: "v1",
  shot: "v1",
  durationInFrames: segmentsDuration(segments), // 957 frames = 31.9 s (+ 3.5 s end card); frames 0-75 show the whole UI before the first zoom
  rushScale: 2,
  desktopPt: {w: 1708, h: 1064},
  deviceOffsetMs: -2557, // measured -2957; device delayed 0.4 s so JSON rows land with the screen (user call)
  segments,
  zooms: [
    {fromFrame: 75, toFrame: 213, rect: {x: 800, y: 390, w: W, h: H}}, // list: method + request columns
    {fromFrame: 222, toFrame: 300, rect: {x: 2400, y: 240, w: W, h: H}}, // panel header: GET, 200, 261ms, URL
    {fromFrame: 300, toFrame: 438, rect: {x: 2420, y: 940, w: W, h: H}}, // "price": 129.9 ... seller "Soniq Official"
    {fromFrame: 438, toFrame: 522, rect: {x: 2410, y: 1210, w: W, h: H}}, // pickup: Headers 21 + rows (cache-control, content-type...)
    {fromFrame: 529, toFrame: 783, rect: {x: 0, y: 0, w: 1708 * 2, h: 1064 * 2}, wide: true}, // zoom out: the whole Flocon UI while rows fill up
    {fromFrame: 783, toFrame: 870, rect: {x: 524, y: 200, w: W, h: H}}, // Filter field "recommendations"
    {fromFrame: 870, toFrame: 957, rect: {x: 480, y: 190, w: 1500, h: 1250}, wide: true}, // zoom out: filter field + recommendations/1.json and /3.json
  ],
  captions: [
    {fromFrame: 0, toFrame: 105, text: "Tap in the app. The call shows up."},
    {fromFrame: 105, toFrame: 213, text: "Every request, live. No proxy, no cert."},
    {fromFrame: 213, toFrame: 300, text: "Status, timing, full URL."},
    {fromFrame: 300, toFrame: 438, text: "The exact JSON your app parsed."},
    {fromFrame: 438, toFrame: 522, text: "Headers too, both ways."},
    {fromFrame: 522, toFrame: 783, text: "Scroll around. Watch it fill up."},
    {fromFrame: 783, toFrame: 957, text: "Filter down to what matters."},
  ],
};
