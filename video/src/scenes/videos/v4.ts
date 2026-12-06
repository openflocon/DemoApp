import type {ScenesSpec} from "../spec";

const NOVA = {shot: "v4-terminal", fromMs: 47400, hold: true} as const;
const RATING = {x: 43, y: 1714, w: 116, h: 58};

export const v4: ScenesSpec = {
  id: "v4",
  scenes: [
    {kind: "title", frames: 48, text: "How do you *reproduce* this?"},
    {
      kind: "situation",
      frames: 78,
      phone: NOVA,
      message: {author: "Maya · QA", text: "Nova shows 9 stars out of 5. Can you reproduce it?", atFrame: 12},
      circle: {atFrame: 18, rect: RATING},
    },
    {kind: "title", frames: 60, icon: true, text: "Just use *Flocon*\n+ *Claude Code*.", sub: "Mobile SDKs: Android · iOS · Flutter"},
    {
      kind: "window",
      clips: [
        {shot: "v4-terminal", fromMs: 34350, toMs: 40050}, // submit the prompt, then Flocon starts calling tools
        {shot: "v4-terminal", fromMs: 41800, toMs: 49300}, // tool calls continue, confirmation lands at 45.89 s
      ],
      camera: [{frame: 105, rect: {x: 0, y: 282, w: 890, h: 480}}],
      headlines: [{fromFrame: 0, text: "Ask Claude to *mock* the response."}],
    },
    {
      kind: "window",
      clips: [{shot: "v4-flocon", fromMs: 5400, toMs: 10600}], // the mocked GET lands at 6.62 s
      camera: [{frame: 105, rect: {x: 1295, y: 325, w: 890, h: 430}}],
      headlines: [{fromFrame: 0, text: "Open the product *again*."}],
    },
    {
      kind: "proof",
      frames: 96,
      layout: "side",
      headline: "Same product. *Nine stars.*",
      card: {
        shot: "v4-flocon",
        fromMs: 40000,
        hold: true,
        crop: {x: 2490, y: 1135, w: 420, h: 166},
        highlight: {x: 36, y: 83, w: 179, h: 37},
      },
      // Live catalog-to-product transition; the 9.0 is visible before the circle is drawn.
      screen: {shot: NOVA.shot, fromMs: 45500, circle: RATING},
      arrow: true,
    },
    {
      kind: "proof",
      frames: 111,
      headline: "The mocked *rating* makes it through.",
      card: {
        shot: "v4-flocon",
        fromMs: 40000,
        hold: true,
        crop: {x: 2490, y: 1010, w: 520, h: 292},
        highlight: {x: 36, y: 208, w: 179, h: 37},
      },
      screen: {...NOVA, crop: {x: 22, y: 1560, w: 756, h: 222}, circle: RATING},
      arrow: "left",
    },
    {kind: "title", frames: 72, text: "Reproduce it *without a rebuild*."},
    {kind: "end", frames: 105},
  ],
};
