import type {ScenesSpec} from "../spec";

// V3 "Ask Claude about your network calls": a QA reports €0.00, 100+ calls to dig through, Claude Code finds products/27.json via Flocon's MCP.
// v3-terminal desktop (rush px 1686×1548): prompt sent and "Forging…" from 1.85 s, "Calling flocon…" 5.0 s, "3 times" 7.0 s, "6 times" 9.5 s,
// the whole answer lands at once at 16.03 s, static after. Text starts at x 38; the prompt (y 337) ends at x 988, wider than a readable rect.
// v3-flocon desktop: list static to 10.9 s, scroll 10.9–12.5 s; products/27.json detail with the JSON body at 20 s.
// Devices: Aurora Lamp at €0.00, held at 1.0 s (before the sync flash).
const LAMP = {shot: "v3-terminal", atMs: 1000} as const;
// Widest readable terminal rect (text ≥ 28 px), y 250–930: below the banner, above the "Sautéed for 14s" line.
const READABLE = {y: 250, w: 908, h: 680};

export const v3: ScenesSpec = {
  id: "v3",
  scenes: [
    {kind: "title", frames: 54, text: "Which call broke\n*this price*?"},
    {
      kind: "situation",
      frames: 120,
      phone: {shot: LAMP.shot, fromMs: LAMP.atMs, hold: true},
      message: {author: "Maya · QA", text: "Aurora Lamp shows €0.00 in prod 😬 Can you check?", atFrame: 18},
      circle: {atFrame: 48, rect: {x: 0, y: 1755, w: 320, h: 150}},
    },
    {
      kind: "window",
      clips: [{shot: "v3-flocon", fromMs: 9400, toMs: 12700}], // the list, then the scroll (10.9–12.5 s)
      camera: [],
      headlines: [{fromFrame: 0, text: "*100+ calls.* Good luck."}],
    },
    {kind: "title", frames: 75, icon: true, text: "Just use *Flocon*\n+ *Claude Code*.", sub: "Mobile SDKs: Android · iOS · Flutter"},
    {
      kind: "window",
      clips: [
        {shot: "v3-terminal", fromMs: 1850, toMs: 7100}, // prompt sent, "Calling flocon 3 times…"
        {shot: "v3-terminal", fromMs: 15400, toMs: 21250}, // "6 times", the answer lands (16.03 s = frame 177)
      ],
      // Anchored on the text's left margin so lines run off the right edge. "price": null (x 1117–1297) and the URL's end
      // (x 1445) can't share a readable rect with it: the proof scene shows them.
      camera: [
        {frame: 66, rect: {x: 31, ...READABLE}}, // the prompt up to "caused", then "The call that caused the €0.00 is GET https://…", "Cause: … a null price"
        {frame: 290, rect: "full"}, // the whole answer
      ],
      headlines: [
        {fromFrame: 0, text: "It digs through *Flocon* for you."},
        {fromFrame: 186, text: "The exact call. *The exact field.*"},
      ],
    },
    {
      kind: "proof",
      frames: 150,
      headline: "€0.00 on screen. *null* in the API.",
      // "id" … "stock" of the products/27.json body, "price": null highlighted
      card: {shot: "v3-flocon", fromMs: 20000, hold: true, crop: {x: 2470, y: 1015, w: 550, h: 285}, highlight: {x: 50, y: 122, w: 182, h: 38}},
      // brand, title, rating, €0.00 (above "In stock")
      screen: {shot: LAMP.shot, fromMs: LAMP.atMs, hold: true, crop: {x: 0, y: 1530, w: 1080, h: 365}, circle: {x: 20, y: 1765, w: 270, h: 125}},
      arrow: true,
    },
    {kind: "title", frames: 66, text: "Not a UI bug.\nA *backend null*."},
    {kind: "title", frames: 96, text: "Built-in *MCP server*.\nClaude Code\nplugin included."}, // 3.2 s (user note: read longer)
    {kind: "end", frames: 105},
  ],
};
