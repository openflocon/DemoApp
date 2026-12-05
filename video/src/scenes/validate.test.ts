import {describe, expect, it} from "vitest";
import {sample} from "./sample";
import {videoFrames, type Scene, type ScenesSpec} from "./spec";
import {validateSpec} from "./validate";
import {v1} from "./videos/v1";
import {v3} from "./videos/v3";

const END: Scene = {kind: "end", frames: 105};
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
  it("accepts the sample", () => expect(validateSpec(sample)).toEqual([]));

  it("accepts v1", () => expect(validateSpec(v1)).toEqual([]));

  it("accepts v3", () => expect(validateSpec(v3)).toEqual([]));

  it("readability: a camera rect too wide to read", () =>
    expectOnly(spec(window("v3-flocon", 10000, 12000, [{frame: 30, rect: {x: 0, y: 0, w: 3000, h: 1800}}])), "readability"));

  it("bounds: a clip past the end of its rush", () => expectOnly(spec(window("v3-flocon", 10000, 99000)), "bounds"));

  it("flash: a device time inside the sync flash", () =>
    expectOnly(
      spec({kind: "situation", frames: 105, phone: {shot: "v3-terminal", fromMs: 2000, hold: true}, message: {author: "Maya · QA", text: "Can you check?", atFrame: 18}}),
      "flash",
    ));

  it("clean: a terminal clip before the clean launch", () => expectOnly(spec(window("v3-terminal", 0, 3000)), "clean"));

  it("copy: a title of 8 words", () => expectOnly(spec({kind: "title", frames: 45, text: "One two three four five six seven eight"}), "copy"));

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
