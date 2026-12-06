// Usage: node video/scripts/sync-check.mjs <rushDir>
// Measures, in each rush, the instant of the sync marker (floconshop://sync):
//  - device.mp4 : the first white flash (>= WHITE_YAVG, a rise over the previous, darker frame; SyncActivity is
//                 black first, but that phase is not always encoded), searched only in the first SEARCH_S seconds
//  - desktop.mov: first frame where the Flocon window changes (new `sync.json` row; Network tab, list emptied
//                 before the take), (the FIRST change after 0.3 s, no later than 1.5 s after the device flash: the desktop must be idle with an emptied list before the take), via ffmpeg scene scores
// deviceOffsetMs = desktopSync - deviceSync (ms), written to t0.json (epoch start times are NOT used:
// they are not first-frame times). It is only a first estimate: on the v1b / v2-neg takes it came out ~1-2 s too
// negative. Set `deviceOffsetMs` in SHOTS (src/scenes/shots.ts) by hand from a causal event (see the comments there).
// Known bias: Flocon renders/captures the row ~FLOCON_LAG_MS after the flash (flash is fired when the response
// lands); deviceOffsetMs includes it on purpose, so the tap-to-row delay in the final cut matches the footage.
// Prints OK when both markers were detected, FAIL otherwise.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const FLOCON_LAG_MS = 300;
const dir = resolve(process.argv[2] ?? '');
const WHITE_YAVG = Number(process.env.WHITE_YAVG ?? 233);
const SCENE_THR = Number(process.env.SCENE_THR ?? 0.002);
const SEARCH_S = Number(process.env.SEARCH_S ?? 20);

function frames(file, vf, key) {
  // returns [{t, v}] parsed from metadata=print output
  const out = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-t', String(SEARCH_S), '-an', '-vf', `${vf},metadata=print:key=${key}:file=-`, '-fps_mode', 'passthrough', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout;
  const res = [];
  let t = null;
  for (const line of out.split('\n')) {
    const m = line.match(/pts_time:([\d.]+)/);
    if (m) t = Number(m[1]);
    const k = line.match(/=([\d.]+)$/);
    if (k && t !== null) { res.push({ t, v: Number(k[1]) }); t = null; }
  }
  return res;
}

const dev = frames(join(dir, 'device.mp4'), 'scale=108:-2,signalstats', 'lavfi.signalstats.YAVG');
// The flash must be a rise: the previous frame is darker (SyncActivity is black first, but under load scrcpy
// often does not encode the black phase, so only require the previous frame to be >= 3 YAVG darker).
const flash = dev.find((f, i) => i > 0 && f.t <= SEARCH_S && f.v >= WHITE_YAVG && dev[i - 1].v <= f.v - 3);
const desk = frames(join(dir, 'desktop.mov'), 'scale=360:-2,select=gte(scene\\,0)', 'lavfi.scene_score');
const change = flash && desk.find((f) => f.t > 0.3 && f.t <= flash.t + 1.5 && f.v >= SCENE_THR);

const t0Path = join(dir, 't0.json');
const t0 = JSON.parse(readFileSync(t0Path, 'utf8'));
if (!flash || !change) {
  console.log(`FAIL: device flash ${flash ? flash.t.toFixed(3) + 's' : 'not found'}, desktop change ${change ? change.t.toFixed(3) + 's' : 'not found'}`);
  console.log(`(device max YAVG ${Math.max(...dev.map((f) => f.v)).toFixed(1)}, desktop max scene ${Math.max(...desk.map((f) => f.v)).toFixed(4)}; tune WHITE_YAVG / SCENE_THR; is the Network list empty?)`);
  process.exit(1);
}
const deviceOffsetMs = Math.round((change.t - flash.t) * 1000);
writeFileSync(t0Path, JSON.stringify({ ...t0, deviceOffsetMs }, null, 2) + '\n');
console.log(`device flash at ${flash.t.toFixed(3)} s, desktop sync row at ${change.t.toFixed(3)} s`);
console.log(`deviceOffsetMs = ${deviceOffsetMs} (written to t0.json). Known Flocon render/capture lag included: ~${FLOCON_LAG_MS} ms`);
console.log('CAVEAT: this measure is often ~2 s too negative; set deviceOffsetMs in shots.ts by hand from a causal event, not from this value.');
console.log('OK');
