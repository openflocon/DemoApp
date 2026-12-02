import {segmentsDuration, type Segment, type VideoSpec} from "../layout";

// V1 "See what your app really sends" — take video/public/rushes/v1 (t0.json: windowPt 1708x1064, scale 2,
// deviceOffsetMs -2984). Times below are desktop-rush ms; rects are desktop-rush pixels (pt x 2).
// Device rush: catalog until 6.3 s, sync flash 7.4 s, Nova product page from 8.6 s (tap), back 29.2 s,
// catalog scroll 30-32.9 s (then static; the rush ends at 35.8 s, hence the holds).
const segments: Segment[] = [
  {fromMs: 4500, toMs: 5600, deviceHoldMs: 5000}, // catalog before the tap (scrcpy did not encode it after the flash)
  {fromMs: 5600, toMs: 13700}, // tap Nova -> products/1.json (8.4 s), recommendations, images, products/N
  {fromMs: 13900, toMs: 20100}, // click products/1.json row (14.5 s): detail panel, Response body
  {fromMs: 23300, toMs: 26100}, // panel scrolled, Headers (21) expanded
  {fromMs: 26100, toMs: 29500}, // device back + scroll
  {fromMs: 29500, toMs: 33000, deviceHoldMs: 33500}, // page-2 rows land (30.5 s)
  {fromMs: 37700, toMs: 44700, deviceHoldMs: 33500}, // Filter "recommendations" typed (38.5-39 s)
];

// Max readable zoom (text >= 28 px): 1002 x 835 rush px. Key content kept out of the lower-right device inset.
const W = 1002;
const H = 835;

export const v1: VideoSpec = {
  id: "v1",
  shot: "v1",
  durationInFrames: segmentsDuration(segments), // 963 frames = 32.1 s (+ 2 s end card)
  rushScale: 2,
  desktopPt: {w: 1708, h: 1064},
  deviceOffsetMs: -2984,
  segments,
  zooms: [
    {fromFrame: 0, toFrame: 276, rect: {x: 800, y: 390, w: W, h: H}}, // list: method + request columns
    {fromFrame: 294, toFrame: 370, rect: {x: 2400, y: 240, w: W, h: H}}, // panel header: GET, 200, 418ms, URL
    {fromFrame: 370, toFrame: 462, rect: {x: 2420, y: 940, w: W, h: H}}, // "price": 129.9 ... seller Soniq Official
    {fromFrame: 462, toFrame: 546, rect: {x: 2410, y: 1700, w: W, h: H}}, // Headers block
    {fromFrame: 560, toFrame: 753, rect: {x: 800, y: 1120, w: W, h: H}}, // new rows (page-2, thumbs)
    {fromFrame: 753, toFrame: 850, rect: {x: 524, y: 200, w: W, h: H}}, // Filter field "recommendations"
    {fromFrame: 850, toFrame: 963, rect: {x: 910, y: 200, w: W, h: H}}, // filtered row recommendations/1.json
  ],
  captions: [
    {fromFrame: 0, toFrame: 150, text: "Tap in the app. The call shows up."},
    {fromFrame: 150, toFrame: 276, text: "Every request, live. No proxy, no cert."},
    {fromFrame: 276, toFrame: 370, text: "Status, timing, full URL."},
    {fromFrame: 370, toFrame: 462, text: "The exact JSON your app parsed."},
    {fromFrame: 462, toFrame: 546, text: "Headers too, both ways."},
    {fromFrame: 546, toFrame: 753, text: "Scroll around. Watch it fill up."},
    {fromFrame: 753, toFrame: 963, text: "Filter down to what matters."},
  ],
};
