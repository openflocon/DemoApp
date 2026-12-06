import fs from "node:fs";
import {describe, expect, it} from "vitest";
import {MOVE_FRAMES, cameraAt, fitRect} from "./camera";
import {SHOTS, fullRectOf} from "./shots";
import {parseMarked, wordCount} from "./text";

describe("text", () => {
  it("parseMarked splits marked spans", () => {
    expect(parseMarked("Which call broke *this price*?")).toEqual([
      {text: "Which call broke ", marked: false},
      {text: "this price", marked: true},
      {text: "?", marked: false},
    ]);
  });
  it("wordCount ignores marks", () => expect(wordCount("The API sends *null*.")).toBe(4));
});

describe("camera", () => {
  const full = {x: 0, y: 0, w: 3416, h: 2128};
  const r = {x: 2400, y: 900, w: 900, h: 735};
  it("is full before the first key", () => expect(cameraAt(59, [{frame: 60, rect: r}], full)).toEqual(full));
  it("reaches the key after MOVE_FRAMES", () => expect(cameraAt(60 + MOVE_FRAMES, [{frame: 60, rect: r}], full)).toEqual(r));
  it("moves strictly between", () => {
    const m = cameraAt(72, [{frame: 60, rect: r}], full);
    expect(m.w).toBeLessThan(full.w);
    expect(m.w).toBeGreaterThan(r.w);
  });
  it("a 'full' key pulls back", () => expect(cameraAt(200, [{frame: 60, rect: r}, {frame: 150, rect: "full"}], full)).toEqual(full));
  it("an interrupted move continues from where the camera was", () => {
    const keys = [{frame: 60, rect: r}, {frame: 72, rect: "full" as const}];
    expect(cameraAt(72, keys, full)).toEqual(cameraAt(72, [keys[0]], full));
  });
  it("fitRect contains", () => expect(fitRect({x: 0, y: 0, w: 1960, h: 800}, {w: 980, h: 800}).k).toBeCloseTo(0.5));
});

describe("shots", () => {
  it("registry matches every t0.json", () => {
    for (const [id, s] of Object.entries(SHOTS)) {
      const t0 = JSON.parse(fs.readFileSync(`public/rushes/${id}/t0.json`, "utf8"));
      expect(s!.pt).toEqual(t0.windowPt);
      expect(s!.scale).toBe(t0.scale);
    }
  });
  it("fullRectOf is the window in pixels", () => expect(fullRectOf("v2-neg")).toEqual({x: 0, y: 0, w: 3416, h: 2128}));
});
