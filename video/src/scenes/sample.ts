import type {ScenesSpec} from "./spec";

// Living fixture (studio + validator): one scene of each kind from the v3-terminal, v3-flocon and v2 rushes. Not a deliverable.
// Rush facts: v3-terminal device = Aurora Lamp at €0.00 (flash 1267-4133 ms), desktop clean from 1850 ms, answer lands 15.9 s;
// v3-flocon desktop at 20 s = products/27.json detail with the JSON body; v2 desktop user_prefs rows from 33.2 s, isPremium -> true 40.2 s.
const LAMP = {shot: "v3-terminal", atMs: 1000} as const;
const JSON_BODY_MS = 20000;

export const sample: ScenesSpec = {
  id: "v3",
  scenes: [
    {kind: "title", frames: 45, text: "Which call broke\n*this price*?"},
    {
      kind: "situation",
      frames: 105,
      phone: {shot: LAMP.shot, fromMs: LAMP.atMs, hold: true},
      message: {author: "Maya · QA", text: "Aurora Lamp shows €0.00 in prod 😬 Can you check?", atFrame: 18},
      circle: {atFrame: 45, rect: {x: 0, y: 1755, w: 320, h: 150}},
    },
    {
      kind: "window",
      clips: [
        {shot: "v3-terminal", fromMs: 1850, toMs: 7000}, // banner + prompt, Claude starts calling flocon
        {shot: "v3-terminal", fromMs: 15600, toMs: 21000}, // the answer lands (15.9 s)
      ],
      camera: [
        {frame: 60, rect: {x: 0, y: 130, w: 900, h: 735}}, // prompt + "Called flocon N times"
        {frame: 190, rect: {x: 566, y: 430, w: 900, h: 735}}, // https://…/products/27.json + "price": null
        {frame: 280, rect: "full"},
      ],
      headlines: [
        {fromFrame: 0, text: "Just ask *Claude Code*."},
        {fromFrame: 160, text: "It digs through Flocon for you."},
      ],
    },
    {
      kind: "window",
      clips: [{shot: "v2", fromMs: 36000, toMs: 43600}], // user_prefs rows, isPremium flipped at 40.2 s
      camera: [{frame: 60, rect: {x: 1220, y: 380, w: 900, h: 735}}],
      headlines: [{fromFrame: 0, text: "Flip it. *The app follows.*"}],
      phone: true,
    },
    {
      kind: "proof",
      frames: 150,
      headline: "€0.00 on screen. *null* in the API.",
      card: {shot: "v3-flocon", fromMs: JSON_BODY_MS, hold: true, crop: {x: 2470, y: 995, w: 550, h: 305}, highlight: {x: 50, y: 142, w: 182, h: 38}},
      screen: {shot: LAMP.shot, fromMs: LAMP.atMs, hold: true, crop: {x: 0, y: 1560, w: 1080, h: 330}, circle: {x: 20, y: 1765, w: 270, h: 125}},
      arrow: true,
    },
    {
      kind: "proof",
      frames: 150,
      headline: "Flip it. *The app follows.*",
      card: {shot: "v2", fromMs: 38500, crop: {x: 1226, y: 392, w: 869, h: 264}, highlight: {x: 4, y: 182, w: 861, h: 78}},
      screen: {}, // the whole phone, synced to the card
    },
    {
      kind: "xray",
      frames: 150,
      headline: "Every part comes from a call.",
      phone: LAMP,
      parts: [
        {region: {x: 30, y: 1552, w: 450, h: 172}, card: {shot: "v3-flocon", atMs: JSON_BODY_MS, crop: {x: 2510, y: 1056, w: 500, h: 86}}}, // brand + title
        {region: {x: 30, y: 1768, w: 270, h: 116}, card: {shot: "v3-flocon", atMs: JSON_BODY_MS, crop: {x: 2510, y: 1134, w: 500, h: 88}}}, // price
      ],
    },
    {kind: "end", frames: 105},
  ],
};
