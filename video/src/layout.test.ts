import {describe, expect, it} from "vitest";
import {captionAt, zoomAt, type Rect} from "./layout";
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
      for (const z of spec.zooms) {
        expect((1080 / z.rect.w) * 13 * spec.rushScale).toBeGreaterThanOrEqual(28);
        expect(Math.abs(z.rect.w / z.rect.h - 1080 / 900)).toBeLessThan(0.01);
      }
    });
  }
});
