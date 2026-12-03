import {describe, expect, it} from "vitest";
import {captionAt, fullRect, layoutSegments, rushMsAt, segmentShot, segmentsDuration, zoomAt, type Rect} from "./layout";
import {v1} from "./videos/v1";
import {v2} from "./videos/v2";
import {v3} from "./videos/v3";

const full: Rect = {x: 0, y: 0, w: 2880, h: 1800};
const zooms = [
  {fromFrame: 100, toFrame: 200, rect: {x: 100, y: 100, w: 1080, h: 900}},
];

describe("zoomAt", () => {
  it("returns full before the first zoom", () => {
    expect(zoomAt(0, zooms, full)).toEqual(full);
  });
  it("returns exactly rect in the middle of a zoom", () => {
    expect(zoomAt(150, zooms, full)).toEqual(zooms[0].rect);
  });
});

describe("captionAt", () => {
  const caps = [
    {fromFrame: 0, toFrame: 30, text: "a"},
    {fromFrame: 60, toFrame: 90, text: "b"},
  ];
  it("returns null between captions", () => {
    expect(captionAt(45, caps)).toBeNull();
  });
  it("returns text inside a caption", () => {
    expect(captionAt(10, caps)).toBe("a");
  });
});

describe("readability", () => {
  for (const spec of [v1, v2, v3]) {
    it(`${spec.id}: zooms keep text >= 28px and desktop aspect`, () => {
      expect(spec.zooms.length).toBeGreaterThan(0);
      for (const z of spec.zooms.filter((z) => !z.wide)) {
        expect((1080 / z.rect.w) * 13 * spec.rushScale).toBeGreaterThanOrEqual(28);
        expect(Math.abs(z.rect.w / z.rect.h - 1080 / 900)).toBeLessThan(0.01);
      }
    });
  }
});

describe("fullRect", () => {
  it("follows desktopPt x rushScale", () => {
    expect(fullRect({desktopPt: {w: 1708, h: 1064}, rushScale: 2})).toEqual({x: 0, y: 0, w: 3416, h: 2128});
    const f = fullRect({desktopPt: {w: 1440, h: 900}, rushScale: 2});
    expect(zoomAt(0, zooms, f)).toEqual(f);
  });
  it("every spec declares its window size", () => {
    for (const s of [v1, v2, v3]) expect(fullRect(s).w).toBe(s.desktopPt.w * s.rushScale);
  });
});

describe("segments", () => {
  const segs = [
    {fromMs: 1000, toMs: 2000},
    {fromMs: 5000, toMs: 5500, deviceHoldMs: 300},
  ];
  it("lays segments back to back in output frames", () => {
    expect(layoutSegments(segs).map((s) => [s.startFrame, s.frames, s.rushFrame])).toEqual([
      [0, 30, 30],
      [30, 15, 150],
    ]);
    expect(segmentsDuration(segs)).toBe(45);
  });
  it("maps output frames to rush time across a cut", () => {
    expect(rushMsAt(0, segs)).toBe(1000);
    expect(rushMsAt(29, segs)).toBe(1967);
    expect(rushMsAt(30, segs)).toBe(5000);
  });
  it("rejects empty segments", () => {
    expect(() => layoutSegments([{fromMs: 10, toMs: 10}])).toThrow();
  });
  it("v1 duration follows its segments (30-45 s with the end card)", () => {
    expect(v1.durationInFrames).toBe(segmentsDuration(v1.segments!));
    const s = (v1.durationInFrames + 60) / 30;
    expect(s).toBeGreaterThanOrEqual(30);
    expect(s).toBeLessThanOrEqual(45);
  });
});

describe("pickup segments", () => {
  it("play another shot's desktop rush", () => {
    expect(segmentShot({shot: "v1"}, {fromMs: 0, toMs: 1000})).toBe("v1");
    expect(segmentShot({shot: "v1"}, {fromMs: 0, toMs: 1000, shot: "v1-headers", deviceHoldMs: 0})).toBe("v1-headers");
  });
  it("require a device hold", () => {
    expect(() => layoutSegments([{fromMs: 0, toMs: 1000, shot: "v1-headers"}])).toThrow(/deviceHoldMs/);
  });
  it("v1 uses the headers pickup", () => {
    expect(v1.segments!.some((s) => s.shot === "v1-headers")).toBe(true);
  });
});
