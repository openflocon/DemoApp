import {describe, expect, it} from "vitest";
import {videoFrames, type Scene, type ScenesSpec} from "./spec";
import {validateSpec} from "./validate";
import {SCENE_SPECS} from "./videos";
import {END_FRAMES, FPS} from "./theme";

const END: Scene = {kind: "end", frames: END_FRAMES};
const spec = (...scenes: Scene[]): ScenesSpec => ({id: "v3", scenes: [...scenes, END]});
const window = (shot: "v3-flocon" | "v3-terminal", fromMs: number, toMs: number, camera: Extract<Scene, {kind: "window"}>["camera"] = []): Scene => ({
  kind: "window",
  clips: [{shot, fromMs, toMs}],
  camera,
  headlines: [{fromFrame: 0, text: "Every call. Live."}],
});

/** Expects exactly one error, naming `rule`. */
const expectOnly = (s: ScenesSpec, rule: string) => {
  const errors = validateSpec(s);
  expect(errors).toHaveLength(1);
  expect(errors[0]).toContain(rule);
};

describe("validateSpec", () => {

  it.each(SCENE_SPECS.map((s) => [s.id, s] as const))("accepts %s", (_, s) => expect(validateSpec(s)).toEqual([]));

  it.each(SCENE_SPECS.map((s) => [s.id, s] as const))("%s is at most 35 s of content plus the end card", (_, s) =>
    expect(videoFrames(s)).toBeLessThanOrEqual(35 * FPS + END_FRAMES));

  it("readability: a camera rect too wide to read", () =>
    expectOnly(spec(window("v3-flocon", 10000, 12000, [{frame: 30, rect: {x: 0, y: 0, w: 3000, h: 1800}}])), "readability"));

  // a 500 px crop reads at 48.7 px on the stacked card (936 px) but at 25 px on the side card (480 px)
  const proof = (layout?: "side", wide?: true): Scene => ({
    kind: "proof",
    frames: 90,
    headline: "Images too.",
    layout,
    card: {shot: "v3-flocon", fromMs: 20000, hold: true, crop: {x: 2470, y: 1015, w: 500, h: 285}, wide},
    screen: {shot: "v3-terminal", fromMs: 1000, hold: true},
  });

  it("readability: a side proof card too wide to read", () => expectOnly(spec(proof("side")), "readability"));

  it("readability: a wide side proof card has no text to read", () => expect(validateSpec(spec(proof("side", true)))).toEqual([]));

  it("readability: a stacked proof card reads at the full card width", () => expect(validateSpec(spec(proof()))).toEqual([]));

  it("bounds: a clip past the end of its rush", () => expectOnly(spec(window("v3-flocon", 10000, 99000)), "bounds"));

  it("flash: a device time inside the sync flash", () =>
    expectOnly(
      spec({kind: "situation", frames: 105, phone: {shot: "v3-terminal", fromMs: 2000, hold: true}, message: {author: "Maya · QA", text: "Can you check?", atFrame: 18}}),
      "flash",
    ));

  it("clean: a terminal clip before the clean launch", () => expectOnly(spec(window("v3-terminal", 0, 3000)), "clean"));

  it("copy: a title of 9 words", () => expectOnly(spec({kind: "title", frames: 45, text: "One two three four five six seven eight nine"}), "copy"));

  it("title with columns: accepted, headline rules still apply", () => {
    const columns = [{heading: "Kotlin", items: ["SQLite"]}, {heading: "Swift", items: ["Core Data"]}];
    expect(validateSpec(spec({kind: "title", frames: 75, text: "Read your *data*.", columns}))).toEqual([]);
    expectOnly(spec({kind: "title", frames: 75, text: "Read your *data.", columns}), "copy");
  });

  it("copy: an odd number of *", () => expectOnly(spec({kind: "title", frames: 45, text: "Which call broke *this price?"}), "copy"));

  it("order: camera keys not sorted by frame", () =>
    expectOnly(spec(window("v3-flocon", 10000, 12000, [{frame: 60, rect: {x: 2400, y: 900, w: 900, h: 735}}, {frame: 30, rect: "full"}])), "order"));

  it("end: the last scene is not the end card", () =>
    expectOnly({id: "v3", scenes: [{kind: "title", frames: 45, text: "Just ask Claude Code."}]}, "end"));
});

describe("videoFrames", () => {
  it("sums scenes minus the transition overlaps", () =>
    expect(
      videoFrames({
        id: "v3",
        scenes: [
          {kind: "title", frames: 45, text: "A"},
          {kind: "title", frames: 60, text: "B"},
          END,
        ],
      }),
    ).toBe(186));
});
