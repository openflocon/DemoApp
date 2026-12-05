import type {ScenesSpec} from "../spec";

// V2 "Open your app's guts": a QA needs the premium screen; flip isPremium from Flocon, then read and query the Room database live.
// v2 desktop: Preferences clean from 32.4 s (user_prefs: onboarding_done, currency, isPremium = false); isPremium → true 40.2 s,
// → false 49.35 s. v2 device: Account (paywall) settled 27.6 s, paywall gone 40.77 s, back 50.07 s, rush ends 51.17 s.
// v2-cart desktop: cart_items open with Auto Update on from 9.9 s, Pulse Mini Speaker qty 1 → 2 at 19.55 s (next 3 s poll);
// orders tab: query typed 36.4–37.5 s, Run 38.85 s, 2 rows at 39.0 s. v2-cart device: "+" tap 17.23 s, qty 2 at 17.57 s.
// Rects: desktop in rush px (3416×2128), device in device px (1080×2400), proof highlight in crop px.
// "Go Premium — €4.99/month" (x 98–814, y 746–791), later "Premium ✓"; the ellipse clears the subtitle (y 842)
const PAYWALL_TITLE = {x: 0, y: 692, w: 940, h: 140};
// The isPremium row, key (x 1242) to toggle (x 2109): 869 px is the widest readable stacked card, so both ends sit on the edges.
// A side card (≤ 445 px) can't hold the key and the toggle together.
const IS_PREMIUM = {x: 1241, y: 568, w: 869, h: 86};

export const v2: ScenesSpec = {
  id: "v2",
  scenes: [
    {kind: "title", frames: 45, text: "Testing *Premium*, again?"},
    {
      kind: "situation",
      frames: 84,
      phone: {shot: "v2", fromMs: 27700}, // Account with the paywall, static until the flip
      message: {author: "Maya · QA", text: "Can you check the premium account screen before the release?", atFrame: 18},
      circle: {atFrame: 48, rect: PAYWALL_TITLE},
    },
    {
      kind: "window",
      clips: [{shot: "v2", fromMs: 32450, toMs: 36450}],
      // the 3 user_prefs rows from the key to the toggle; "true" / "false" (x 2127) stay right of the frame
      camera: [{frame: 45, rect: {x: 1222, y: 205, w: 900, h: 735}}],
      headlines: [{fromFrame: 0, text: "Your SharedPreferences. Live."}],
    },
    {
      kind: "proof",
      frames: 108, // click on frame 52, paywall gone on frame 59
      headline: "Flip it. The app follows.",
      card: {shot: "v2", fromMs: 38470, crop: IS_PREMIUM, highlight: {x: 785, y: 14, w: 84, h: 58}},
      screen: {circle: PAYWALL_TITLE},
      arrow: true,
    },
    {
      kind: "proof",
      frames: 74, // back to false on frame 30, paywall back on frame 42, ends with the device rush
      headline: "Flip it. The app follows.",
      continues: true, // 6 s later in the rush, same layout
      card: {shot: "v2", fromMs: 48350, crop: IS_PREMIUM},
      screen: {},
    },
    {kind: "title", frames: 45, text: "Your Room database too."},
    {
      kind: "window",
      clips: [
        {shot: "v2-cart", fromMs: 14300, toMs: 20730}, // tap on frame 78, phone qty on 88, table qty on 157
        {shot: "v2-cart", fromMs: 35800, toMs: 41200, phoneHold: {shot: "v2-cart", atMs: 21050}}, // orders query typed, run, 2 rows
      ],
      camera: [
        // Run Query + Auto Update, then productId · title · qty: rows above the phone, unitPrice right of the frame
        {frame: 48, rect: {x: 1199, y: 660, w: 909, h: 742}},
        // the query line up to "status !=" ('DELIVERED' at x 2128 can't share a readable rect with "SELECT"), Run Query
        {frame: 193, rect: {x: 1205, y: 420, w: 909, h: 742}},
        // the 2 result rows, total · status (ids left of the frame: the 3 columns are 940 px, wider than a readable rect)
        {frame: 294, rect: {x: 1355, y: 760, w: 909, h: 742}},
      ],
      headlines: [{fromFrame: 0, text: "Read it. Query it. Live."}],
      phone: true,
    },
    {kind: "title", frames: 60, text: "No rebuild. No adb shell."},
    {kind: "end", frames: 105},
  ],
};
