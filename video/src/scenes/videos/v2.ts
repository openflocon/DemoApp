import type {ScenesSpec} from "../spec";

// V2 "Reproduce a bug from the database": a customer sees a negative total; edit qty in Flocon's Database, re-open the cart, check out.
// v2-neg desktop (re-take): Database screen 20.6 s, cart_items opens 23.5 s, Volt qty edit field 27.27 s, -2 + Enter 29.3 s
// ("Row updated" toast 29.4–33.4 s), orders tab opens 40.19 s (4th row ord-3945, total -10.799999999999997), held to the end. Cursor parked below the rows.
// v2-neg device (offset -100): cart qty 2 / 2, Total €128.80 to 33.1 s (flash 11.1–12.97 s never shown), cart re-opened 33.2 s (Volt -2, €-10.80),
// Check out tap ~37.6 s, empty cart 37.97 s, Account "My orders" 39.8 s (ord-3945 · €-10.80), rush ends 41.17 s (held after).
// Rects: desktop in rush px (3416×2128), device in device px (1080×2400), proof highlight in crop px.
// qty column (x 2030); the 440 px side crop is the widest readable one: the proof shows qty only, the orders crop the total column.
const QTY_ROWS = {x: 1990, y: 840, w: 440, h: 200};
const TOTAL = {x: 860, y: 1795, w: 200, h: 80}; // "€-10.80"
const ORDERS_TOTAL = {x: 1990, y: 840, w: 440, h: 340}; // header … 4th row, total -10.799999999999997 (x 2032–2304)
const NEW_ORDER = {x: 760, y: 1322, w: 290, h: 100}; // Account: "€-10.80" of the ord-3945 card (a row-wide ellipse would cross the card's text)

export const v2: ScenesSpec = {
  id: "v2",
  scenes: [
    {kind: "title", frames: 75, text: "A weird state. How do you *reproduce* it?"},
    {
      kind: "situation",
      frames: 84,
      phone: {shot: "v2-neg", fromMs: 14000}, // the cart, Total €128.80, no taps (flash 11.1–12.97 s)
      message: {author: "Sam · QA", text: "A customer sees a negative total. Can you reproduce?", atFrame: 18},
    },
    {kind: "title", frames: 75, icon: true, text: "Just use *Flocon*.", sub: "Mobile SDKs: Android · iOS · Flutter"},
    {
      kind: "title",
      frames: 135, // 4.5 s: the lists are in by frame ~35, then held so they are read (user note)
      text: "Read and edit your app's *data*.",
      columns: [
        {heading: "Kotlin", items: ["SQLite", "SharedPreferences", "DataStore"]},
        {heading: "Swift", items: ["Core Data", "UserDefaults", "Keychain"]},
      ],
    },
    {
      kind: "window",
      clips: [{shot: "v2-neg", fromMs: 20800, toMs: 30900}], // Database screen (frame 0), shop.db expands ~22.3 s, cart_items opens 23.5 s (frame 81), rows ~24.2 s, edit field 27.27 s (frame 194), -2 at 29.3 s (frame 255)
      // title · qty · unitPrice (productId stays left of the frame, so the edit field has room)
      camera: [{frame: 132, rect: {x: 1400, y: 800, w: 900, h: 380}}], // wide on the whole Database screen first (user note), push-in at 25.2 s
      headlines: [
        {fromFrame: 0, text: "Straight into the *database*."},
        {fromFrame: 185, text: "Edit a cell. *-2.*"},
      ],
    },
    {
      kind: "proof",
      frames: 143, // desktop 32.9–37.67 s, device 33.0–37.77 s: cart re-opens 33.2 s (frame 6), Check out tap ~37.6 s (frame 138), cut before the cart empties (37.97 s)
      layout: "side",
      headline: "Reproduced. *In 10 seconds.*",
      card: {shot: "v2-neg", fromMs: 32900, crop: QTY_ROWS, highlight: {x: 20, y: 146, w: 110, h: 46}},
      screen: {circle: TOTAL},
    },
    {
      kind: "proof",
      frames: 120,
      layout: "side",
      headline: "Reproduce every *state*.",
      card: {shot: "v2-neg", fromMs: 41500, hold: true, crop: ORDERS_TOTAL, highlight: {x: 30, y: 278, w: 295, h: 44}},
      screen: {shot: "v2-neg", fromMs: 41100, hold: true, circle: NEW_ORDER}, // Account, held on the last frame
    },
    {kind: "title", frames: 60, text: "No rebuild. No adb shell."},
    {kind: "end", frames: 105},
  ],
};
