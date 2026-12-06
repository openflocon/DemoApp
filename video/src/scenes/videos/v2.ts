import type {ScenesSpec} from "../spec";

// V2 "Reproduce a bug from the database": a customer sees a negative total; edit qty in Flocon's Database, re-open the cart, check out.
// v2-neg desktop: Database screen from 19.0 s, cart_items opens 21.89 s, qty cell of Volt 65W Charger editable 25.58 s, -2 + Enter 27.6 s
// ("Row updated" toast 27.64–31.6 s), orders tab opens 38.44 s (4th row ord-29885, total -10.799999999999997), held to the end.
// v2-neg device: cart qty 2 / 2, Total €128.80 to 30.9 s (flash 11.4–13.87 s never shown), Catalog tap 30.97 s, Cart again 31.33 s
// (Volt qty -2, Total €-10.80), Check out tap ~35.9 s, "Your cart is empty" 36.3 s, rush ends 37.4 s (desktop 37.2 s).
// Rects: desktop in rush px (3416×2128), device in device px (1080×2400), proof highlight in crop px.
// qty column (x 2030), both rows (y 942, 1008); the 440 px side crop is the widest readable one, so it holds qty and unitPrice.
const QTY_ROWS = {x: 1990, y: 840, w: 440, h: 200};
const TOTAL = {x: 860, y: 1795, w: 200, h: 80}; // "€-10.80"

export const v2: ScenesSpec = {
  id: "v2",
  scenes: [
    {kind: "title", frames: 45, text: "How is this total *negative*?"},
    {
      kind: "situation",
      frames: 84,
      phone: {shot: "v2-neg", fromMs: 14000}, // the cart, Total €128.80, no taps (flash ends 13.87 s)
      message: {author: "Sam · QA", text: "A customer sees a negative total. Can you reproduce?", atFrame: 18},
    },
    {
      kind: "window",
      clips: [{shot: "v2-neg", fromMs: 21600, toMs: 29200}], // cart_items opens (frame 9), qty edit field 25.58 s (frame 119), -2 at 27.6 s (frame 180)
      // result rows, title · qty · unitPrice (productId stays left of the frame, so the edit field has room)
      camera: [{frame: 24, rect: {x: 1400, y: 800, w: 900, h: 380}}],
      headlines: [
        {fromFrame: 0, text: "Put their data in your app."},
        {fromFrame: 110, text: "Edit a cell. *-2.*"},
      ],
    },
    {
      kind: "proof",
      frames: 135, // desktop 31.0–35.5 s: Catalog tap (30.97 s device = frame 0), Cart again frame 15
      layout: "side",
      headline: "Reproduced. *In 10 seconds.*",
      card: {shot: "v2-neg", fromMs: 31000, crop: QTY_ROWS, highlight: {x: 20, y: 146, w: 110, h: 46}},
      screen: {circle: TOTAL},
    },
    {
      kind: "window",
      clips: [
        {shot: "v2-neg", fromMs: 35400, toMs: 37200}, // Check out tap 36.1 s (frame 21), empty cart 36.5 s; device rush ends 37.4 s
        {shot: "v2-neg", fromMs: 37200, toMs: 41200, phoneHold: {shot: "v2-neg", atMs: 37300}}, // orders opens 38.44 s (frame 97), phone held on the empty cart
      ],
      camera: [{frame: 48, rect: {x: 1560, y: 862, w: 900, h: 580}}], // date · total · status of the 4 orders, rows above the phone
      headlines: [{fromFrame: 0, text: "And it reaches your *orders*."}],
      phone: true,
    },
    {kind: "title", frames: 60, text: "No rebuild. No adb shell."},
    {kind: "end", frames: 105},
  ],
};
