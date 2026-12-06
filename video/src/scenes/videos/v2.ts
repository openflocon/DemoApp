import type {ScenesSpec} from "../spec";

// V2 "Reproduce a bug from the database": a customer sees a negative total; edit qty in Flocon's Database, re-open the cart, check out.
// v2-neg desktop (re-take): Database screen 20.6 s, cart_items opens 23.5 s, Volt qty edit field 27.27 s, -2 + Enter 29.3 s
// ("Row updated" toast 29.4–33.4 s), orders tab opens 40.19 s (4th row ord-3945, total -10.799999999999997), held to the end. Cursor parked below the rows.
// v2-neg device (offset -100): cart qty 2 / 2, Total €128.80 to 33.1 s (flash 11.1–12.97 s never shown), cart re-opened 33.2 s (Volt -2, €-10.80),
// Check out tap ~37.6 s, empty cart 37.97 s, Account "My orders" 39.8 s (ord-3945 · €-10.80), rush ends 41.17 s (held after).
// Rects: desktop in rush px (3416×2128), device in device px (1080×2400), proof highlight in crop px.
// qty column (x 2030), both rows (y 942, 1008); the 440 px side crop is the widest readable one, so it holds qty and unitPrice.
// qty column (x 2030); the 440 px side crop is the widest readable one, so the proof holds qty and unitPrice, the orders crop the total column.
const QTY_ROWS = {x: 1990, y: 840, w: 440, h: 200};
const TOTAL = {x: 860, y: 1795, w: 200, h: 80}; // "€-10.80"
const ORDERS_TOTAL = {x: 1990, y: 840, w: 440, h: 340}; // header … 4th row, total -10.799999999999997 (x 2032–2304)
const NEW_ORDER = {x: 40, y: 1285, w: 1000, h: 175}; // Account: ord-3945 · €-10.80 card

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
      clips: [{shot: "v2-neg", fromMs: 23300, toMs: 30900}], // cart_items opens (frame 6), edit field 27.27 s (frame 119), -2 at 29.3 s (frame 180)
      // title · qty · unitPrice (productId stays left of the frame, so the edit field has room)
      camera: [{frame: 24, rect: {x: 1400, y: 800, w: 900, h: 380}}],
      headlines: [
        {fromFrame: 0, text: "Put their data in your app."},
        {fromFrame: 110, text: "Edit a cell. *-2.*"},
      ],
    },
    {
      kind: "proof",
      frames: 130, // desktop 32.9–37.2 s, device 33.0–37.3 s: the cart re-opens at 33.2 s (frame 6), before the Check out tap
      layout: "side",
      headline: "Reproduced. *In 10 seconds.*",
      card: {shot: "v2-neg", fromMs: 32900, crop: QTY_ROWS, highlight: {x: 20, y: 146, w: 110, h: 46}},
      screen: {circle: TOTAL},
    },
    {
      kind: "window",
      clips: [{shot: "v2-neg", fromMs: 37300, toMs: 40900}], // Check out tap 37.6 s (frame 9), empty cart, Account 39.8 s (frame 75); device 37.4–41.0 s
      camera: [],
      headlines: [{fromFrame: 0, text: "Tap *Check out*."}],
      phone: true,
    },
    {
      kind: "proof",
      frames: 120,
      layout: "side",
      headline: "And it reaches your *orders*.",
      card: {shot: "v2-neg", fromMs: 41500, hold: true, crop: ORDERS_TOTAL, highlight: {x: 30, y: 278, w: 295, h: 44}},
      screen: {shot: "v2-neg", fromMs: 41100, hold: true, circle: NEW_ORDER}, // Account, held on the last frame
    },
    {kind: "title", frames: 60, text: "No rebuild. No adb shell."},
    {kind: "end", frames: 105},
  ],
};
