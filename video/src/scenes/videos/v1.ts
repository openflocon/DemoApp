import type {ScenesSpec} from "../spec";

// V1 "See what your app really sends": what is behind the Nova product page? Every part comes from a call, filmed live in Flocon.
// v1b device: catalog to the Nova tap (9.8 s), product page loading 10.0 s, loaded 10.33 s, photo 10.73 s, scrolled to
// "You may also like" 14.5–15.5 s, static after (rush ends 16.07 s).
// v1b desktop: products/1.json row 8.76 s, recommendations/1.json + images/1.jpg 9.67 s, 7 more rows by 10.5 s;
// detail open: products/1.json body ~18–24 s, recommendations/1.json ~26–31 s, images/1.jpg preview ~32–41 s.
// Rects: desktop in rush px (3416×2128), device in device px (1080×2400), proof highlights in crop px.
const PAGE = {shot: "v1b", atMs: 13000} as const; // product page top: photo, title, €129.90, "Sold by Soniq Official"
const SCROLLED = {shot: "v1b", atMs: 15900} as const; // scrolled: photo bottom, title · price · seller, "You may also like"
const LIST_MS = 13000; // every row landed, no detail open
// Request cell of list row i (row boxes from x 1368, y 503 + 72 i). recommendations/1.json's text (x 1384–1904) is exactly
// the widest readable x-ray crop (520 px), so its card starts flush on the text.
const row = (i: number, x = 1368) => ({x, y: 503 + 72 * i, w: 520, h: 62});

export const v1: ScenesSpec = {
  id: "v1",
  scenes: [
    {kind: "title", frames: 54, text: "What's *behind* this screen?"},
    {
      kind: "situation",
      frames: 120,
      phone: {shot: "v1b", fromMs: 11900}, // the loaded page, then the scroll to "You may also like"
      message: {author: "Alex · Backend", text: "Which calls feed the product page?", atFrame: 18},
    },
    {
      kind: "xray",
      frames: 240, // a part every 2 s, the last one held 1 s
      headline: "Every part comes from a call.",
      phone: SCROLLED,
      parts: [
        {region: {x: 16, y: 440, w: 1048, h: 418}, card: {shot: "v1b", atMs: LIST_MS, crop: row(2)}}, // photo ← images/1.jpg
        {region: {x: 30, y: 905, w: 720, h: 470}, card: {shot: "v1b", atMs: LIST_MS, crop: row(0)}}, // title · price · seller ← products/1.json
        {region: {x: 30, y: 1578, w: 1034, h: 650}, card: {shot: "v1b", atMs: LIST_MS, crop: row(1, 1384)}}, // "You may also like" ← recommendations/1.json
      ],
    },
    {
      kind: "window",
      clips: [{shot: "v1b", fromMs: 7700, toMs: 13200}], // catalog, Nova tap (8.6 s desktop), the rows land 8.76–10.5 s
      // Request column, rows products/1.json … images/22.jpg (sync.json above, out); texts end left of the phone.
      camera: [{frame: 72, rect: {x: 1340, y: 497, w: 908, h: 741}}],
      headlines: [{fromFrame: 0, text: "Live, as you tap."}],
      phone: true,
    },
    {
      kind: "proof",
      frames: 150,
      headline: "Exactly what came back.",
      // products/1.json body, "title" … "seller" "name"; "price": 129.9 highlighted
      card: {shot: "v1b", fromMs: 21000, hold: true, crop: {x: 2475, y: 1057, w: 830, h: 521}, highlight: {x: 52, y: 81, w: 197, h: 40}},
      // title, rating, €129.90, stock, "Sold by Soniq Official"
      screen: {shot: PAGE.shot, fromMs: PAGE.atMs, hold: true, crop: {x: 0, y: 1618, w: 1080, h: 412}, circle: {x: 20, y: 1775, w: 340, h: 105}},
      arrow: true,
    },
    {
      kind: "proof",
      frames: 120,
      headline: "*Recommendations* too.",
      // the whole recommendations/1.json body, "productIds": [8, 15, 22, 29] highlighted
      card: {shot: "v1b", fromMs: 27000, hold: true, crop: {x: 2450, y: 1033, w: 860, h: 362}, highlight: {x: 45, y: 80, w: 245, h: 242}},
      // "You may also like" and its three products
      screen: {shot: SCROLLED.shot, fromMs: SCROLLED.atMs, hold: true, crop: {x: 0, y: 1582, w: 1080, h: 640}, circle: {x: 20, y: 1588, w: 400, h: 60}},
      arrow: true,
    },
    {
      kind: "proof",
      frames: 120,
      headline: "*Images* too.",
      layout: "side",
      // the images/1.jpg preview (600 px square at 2592, 960) and a 15 px margin; no highlight, its tint turns the grey photo olive
      card: {shot: "v1b", fromMs: 38000, hold: true, crop: {x: 2577, y: 945, w: 630, h: 630}, wide: true},
      // the whole phone on the product page top, the photo circled
      screen: {shot: PAGE.shot, fromMs: PAGE.atMs, hold: true, circle: {x: 60, y: 430, w: 1010, h: 1090}},
      arrow: true,
    },
    {kind: "title", frames: 60, text: "No proxy. No certificate."},
    {kind: "end", frames: 105},
  ],
};
