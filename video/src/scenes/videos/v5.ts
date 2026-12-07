import type {ScenesSpec} from "../spec";

const DESKTOP = "v5-desktop" as const;
const RETRY = {x: 413, y: 1458, w: 253, h: 137};

export const v5: ScenesSpec = {
  id: "v5",
  scenes: [
    {kind: "title", frames: 75, text: "Does your app survive a *bad network*?"},
    {
      kind: "situation",
      frames: 78,
      phone: {shot: DESKTOP, fromMs: 25000, hold: true},
      message: {author: "Maya · QA", text: "Pulse won't open on the subway. Can you reproduce it?", atFrame: 12},
      circle: {atFrame: 20, rect: RETRY},
    },
    {kind: "title", frames: 60, icon: true, text: "Just use *Flocon*.", sub: "Mobile SDKs: Android · iOS · Flutter"},
    {
      kind: "title",
      frames: 90,
      text: "Let's add some\n*bad network conditions*.",
      bullets: ["Add 2.2–2.8 s to every request", "30% of requests return HTTP 503"],
    },
    {
      kind: "window",
      clips: [{shot: DESKTOP, fromMs: 12600, toMs: 20400}],
      // Follow the list down to Metro before its real toggle at frame 143, then pan to the settings.
      camera: [
        {frame: 90, rect: {x: 350, y: 370, w: 860, h: 628}},
        {frame: 123, rect: {x: 360, y: 775, w: 830, h: 345}},
        {frame: 167, rect: {x: 1965, y: 869, w: 790, h: 236}},
      ],
      headlines: [
        {fromFrame: 0, text: "Choose a *network profile*."},
        {fromFrame: 123, text: "Turn on the *Metro profile*."},
      ],
      circle: {atFrame: 189, rect: {x: 1990, y: 987, w: 700, h: 78}},
    },
    {
      kind: "proof",
      frames: 141,
      layout: "side",
      headline: "The request fails. *What does the app do?*",
      card: {
        shot: DESKTOP,
        fromMs: 36000,
        hold: true,
        crop: {x: 2408, y: 386, w: 424, h: 85},
        highlight: {x: 99, y: 9, w: 196, h: 57},
      },
      screen: {fromMs: 22300, circle: RETRY},
      arrow: true,
    },
    {kind: "title", frames: 66, text: "Or just ask *Claude Code*."},
    {
      kind: "window",
      clips: [
        {shot: "v5-terminal", fromMs: 19500, toMs: 23200},
        {shot: "v5-terminal", fromMs: 28000, toMs: 31000},
      ],
      camera: [],
      headlines: [{fromFrame: 0, text: "Turn it on via *MCP*."}],
      transcript: [
        {fromFrame: 0, label: "Prompt", lines: ["Use Flocon MCP to enable the Metro profile", "for Flocon Shop."]},
        {fromFrame: 111, label: "Claude + Flocon", lines: ["The Metro profile is on for Flocon Shop."]},
      ],
    },
    {kind: "title", frames: 72, text: "Test the *connection* your users get."},
    {kind: "end", frames: 105},
  ],
};
