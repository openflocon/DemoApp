import {fitRect, type Rect} from "./camera";
import {DEVICE_RECT, SHOTS, fullRectOf, type ShotId} from "./shots";
import {clipFrames, framesToMs, proofScreen, sceneFrames, type ScenesSpec} from "./spec";
import {wordCount} from "./text";
import {MIN_TEXT_PX, PROOF_CARD_W, PROOF_SIDE_CARD_W, RUSH_TEXT_PT, TRANSCRIPT_VIEWPORT, WINDOW_VIEWPORT, XRAY_CARD_W} from "./theme";

type Span = [number, number];

/** Every rule a spec breaks, one message each, prefixed by the rule name (empty = valid). */
export const validateSpec = (spec: ScenesSpec): string[] => {
  const errors: string[] = [];
  spec.scenes.forEach((scene, i) => {
    const err = (rule: string, msg: string) => errors.push(`${rule}: scene ${i} (${scene.kind}) ${msg}`);
    const shotOf = (shot: ShotId) => SHOTS[shot];
    const durMs = framesToMs(sceneFrames(scene));
    const span = (fromMs: number, hold?: boolean): Span => [fromMs, hold ? fromMs : fromMs + durMs];

    const readable = (what: string, shot: ShotId, k: number) => {
      const s = shotOf(shot);
      const px = k * RUSH_TEXT_PT * s.scale;
      if (px < MIN_TEXT_PX) err("readability", `${what}: rush text ${px.toFixed(1)} px < ${MIN_TEXT_PX} px`);
    };
    const inside = (what: string, r: Rect, area: Rect) => {
      if (r.w <= 0 || r.h <= 0 || r.x < area.x || r.y < area.y || r.x + r.w > area.x + area.w || r.y + r.h > area.y + area.h)
        err("bounds", `${what} ${JSON.stringify(r)} outside ${area.w}×${area.h}`);
    };
    const desktop = (what: string, shot: ShotId, [a, b]: Span) => {
      const s = shotOf(shot);
      if (a < 0 || b > s.desktopMs || a > b) err("bounds", `${what} ${a}–${b} ms outside the ${shot} desktop rush (0–${s.desktopMs} ms)`);
      if (s.cleanFromMs !== undefined && a < s.cleanFromMs) err("clean", `${what} starts at ${a} ms, before ${shot} is clean (${s.cleanFromMs} ms)`);
    };
    const device = (what: string, shot: ShotId, [a, b]: Span) => {
      const s = shotOf(shot);
      if (a < 0 || b > s.deviceMs || a > b) err("bounds", `${what} ${a}–${b} ms outside the ${shot} device rush (0–${s.deviceMs} ms)`);
      if (s.flashMs && a <= s.flashMs[1] && b >= s.flashMs[0]) err("flash", `${what} ${a}–${b} ms meets the ${shot} sync flash (${s.flashMs.join("–")} ms)`);
    };
    const copy = (text: string) => {
      const n = wordCount(text);
      if (n > 8) err("copy", `"${text}" has ${n} words (max 8)`);
      if ((text.match(/\*/g) ?? []).length % 2 === 1) err("copy", `"${text}" has an odd number of *`);
    };

    switch (scene.kind) {
      case "title":
        copy(scene.text);
        if (scene.sub) copy(scene.sub);
        break;
      case "situation":
        device("phone", scene.phone.shot, span(scene.phone.fromMs, scene.phone.hold));
        if (scene.circle) inside("circle", scene.circle.rect, DEVICE_RECT);
        break;
      case "window": {
        scene.headlines.forEach((h) => copy(h.text));
        const starts: number[] = [];
        scene.clips.reduce((start, c, j) => {
          starts.push(start);
          desktop(`clip ${j}`, c.shot, [c.fromMs, c.toMs]);
          if (scene.phone) {
            if (c.phoneHold) device(`clip ${j} phone`, c.phoneHold.shot, [c.phoneHold.atMs, c.phoneHold.atMs]);
            else {
              const off = shotOf(c.shot)?.deviceOffsetMs ?? 0;
              device(`clip ${j} phone`, c.shot, [c.fromMs - off, c.toMs - off]);
            }
          }
          return start + clipFrames(c);
        }, 0);
        const {circle} = scene;
        if (circle) {
          const clip = scene.clips[Math.max(0, starts.filter((start) => start <= circle.atFrame).length - 1)];
          if (clip && shotOf(clip.shot)) inside("circle", circle.rect, fullRectOf(clip.shot));
        }
        const viewport = scene.transcript ? TRANSCRIPT_VIEWPORT : WINDOW_VIEWPORT;
        scene.camera.forEach((key, j) => {
          if (j > 0 && key.frame <= scene.camera[j - 1].frame) err("order", `camera key ${j} (frame ${key.frame}) not after key ${j - 1} (frame ${scene.camera[j - 1].frame})`);
          if (key.rect === "full") return;
          const clip = scene.clips[Math.max(0, starts.filter((s) => s <= key.frame).length - 1)];
          if (!clip || !shotOf(clip.shot)) return;
          inside(`camera key ${j}`, key.rect, fullRectOf(clip.shot));
          if (!key.wide) readable(`camera key ${j}`, clip.shot, fitRect(key.rect, viewport).k);
        });
        break;
      }
      case "proof": {
        copy(scene.headline);
        const {card} = scene;
        desktop("card", card.shot, span(card.fromMs, card.hold));
        if (shotOf(card.shot)) inside("card crop", card.crop, fullRectOf(card.shot));
        if (!card.wide) readable("card", card.shot, (scene.layout === "side" ? PROOF_SIDE_CARD_W : PROOF_CARD_W) / card.crop.w);
        if (card.highlight) inside("highlight", card.highlight, {x: 0, y: 0, w: card.crop.w, h: card.crop.h});
        const screen = proofScreen(scene);
        device("screen", screen.shot, span(screen.fromMs, screen.hold));
        if (scene.screen.crop) inside("screen crop", scene.screen.crop, DEVICE_RECT);
        if (scene.screen.circle) inside("circle", scene.screen.circle, DEVICE_RECT);
        break;
      }
      case "xray":
        copy(scene.headline);
        device("phone", scene.phone.shot, [scene.phone.atMs, scene.phone.atMs]);
        scene.parts.forEach(({region, card}, j) => {
          inside(`part ${j} region`, region, DEVICE_RECT);
          desktop(`part ${j} card`, card.shot, [card.atMs, card.atMs]);
          if (shotOf(card.shot)) inside(`part ${j} crop`, card.crop, fullRectOf(card.shot));
          readable(`part ${j} card`, card.shot, XRAY_CARD_W / card.crop.w);
        });
        break;
      case "end":
        break;
    }
  });
  const last = spec.scenes.at(-1);
  if (last?.kind !== "end") errors.push(`end: the last scene is ${last ? last.kind : "missing"}, not end`);
  return errors;
};
