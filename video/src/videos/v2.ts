import {segmentsDuration, type Segment, type VideoSpec} from "../layout";

// V2 "Open your app's guts" — take video/public/rushes/v2 (windowPt 1708x1064, scale 2). Times = desktop-rush ms, rects = rush px.
// Desktop: sync row 3.7 s; Database screen 15.1 s; cart_items opened 17.4 s (qty already 3); Auto Update on 19.1 s;
// SQL typed 26.87 s, Run 29.0 s (ord-5002 SHIPPED, ord-5003 PROCESSING); Preferences 32.2 s (user_prefs keys from 33.2 s);
// isPremium -> true 40.2 s, -> false 49.4 s (the toggle flips on the click frame).
// Device (device-rush s): + on Pulse Mini Speaker 15.5, qty 3 at 15.77; Account 26.67; paywall gone 40.77; paywall back 50.07; ends 51.17.
const segments: Segment[] = [
  {fromMs: 15300, toMs: 21500}, // Database screen (whole UI), cart_items opens, Auto Update on
  {fromMs: 26600, toMs: 43600}, // SQL query typed and run, click Preferences (32.2), user_prefs keys, flip to true, paywall gone
  {fromMs: 47900, toMs: 50800}, // flip back to false, paywall back
  {fromMs: 50800, toMs: 53300, deviceHoldMs: 51000}, // hold (device rush ends at 51.2 s)
];

const W = 1002; // max readable zoom (text >= 28 px): 1002 x 835 rush px
const H = 835;
const ROW = {x: 1220, y: 360, w: 984, h: 820}; // the 3 user_prefs rows, isPremium (key, BOOL, toggle, value) mid-height above the device inset

export const v2: VideoSpec = {
  id: "v2",
  shot: "v2",
  durationInFrames: segmentsDuration(segments), // 858 frames = 28.6 s (+ 3.5 s end card); whole UI on frames 0-186 and 345-465
  rushScale: 2,
  desktopPt: {w: 1708, h: 1064},
  // Measured -2367 puts the paywall change 1.8 s BEFORE each isPremium click (both flips agree within 0.1 s): the sync
  // marker misfired (SyncActivity stayed white 1.4 s). -320 = paywall changes 0.25-0.35 s after each click.
  deviceOffsetMs: -320,
  segments,
  zooms: [
    {fromFrame: 186, toFrame: 270, rect: {x: 1224, y: 400, w: 1084, h: 903}, wide: true}, // query line (15 pt text, 30 px here) + Run Query
    {fromFrame: 270, toFrame: 345, rect: {x: 1208, y: 760, w: W, h: H}}, // result rows: id, total, status
    // 345-465: whole UI while Preferences opens (keys appear at 384)
    {fromFrame: 465, toFrame: 696, rect: ROW}, // push in on isPremium: false -> true (594)
    {fromFrame: 696, toFrame: 858, rect: ROW}, // isPremium: true -> false (741)
  ],
  captions: [
    {fromFrame: 0, toFrame: 186, text: "Your app's Room DB. On your desktop."},
    {fromFrame: 186, toFrame: 351, text: "Run any SQL. No adb shell."},
    {fromFrame: 351, toFrame: 462, text: "SharedPreferences too."},
    {fromFrame: 462, toFrame: 546, text: "isPremium = false. Paywall shows."},
    {fromFrame: 546, toFrame: 602, text: "Flip it from the desktop…"},
    {fromFrame: 602, toFrame: 696, text: "…paywall gone. No rebuild, no restart."},
    {fromFrame: 696, toFrame: 858, text: "Test every state in seconds."},
  ],
};
