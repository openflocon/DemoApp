// Usage: node video/scripts/sync-check.mjs <rushDir>
// Measures, in each rush, the instant of the sync marker:
//  - device.mp4 : first frame that is (almost) pure white (the 200 ms white flash of floconshop://sync)
//  - desktop.mov: first frame where the Flocon window changes (new `sync.json` row, Network tab with an emptied list), within +/-1.5 s of the expected time, via ffmpeg scene scores
// deviceOffsetMs = desktopSync - deviceSync (ms): the template starts the device video that much later.
// Prints OK if the measured offset agrees with the t0 epochs within 100 ms, else the measured offset. Writes deviceOffsetMs to t0.json.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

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

// device: white flash. Downscale first for speed; use a vfr-safe pass-through.
const dev = frames(join(dir, 'device.mp4'), 'scale=108:-2,signalstats', 'lavfi.signalstats.YAVG');
const flash = dev.find((f) => f.v >= WHITE_YAVG);
// desktop: first scene change near where t0 says the flash should be (+/- 1.5 s), so earlier traffic is ignored
const desk = frames(join(dir, 'desktop.mov'), 'scale=360:-2,select=gte(scene\\,0)', 'lavfi.scene_score');
const t0 = JSON.parse(readFileSync(join(dir, 't0.json'), 'utf8'));
const expected = flash ? flash.t + (t0.deviceStartMs - t0.desktopStartMs) / 1000 : 0;
const change = desk.find((f) => f.t > 0.3 && Math.abs(f.t - expected) <= 1.5 && f.v >= SCENE_THR);

const t0Path = join(dir, 't0.json');
if (!flash || !change) {
  console.log(`FAIL: device flash ${flash ? flash.t.toFixed(3) + 's' : 'not found'}, desktop change ${change ? change.t.toFixed(3) + 's' : 'not found'}`);
  console.log(`(device max YAVG ${Math.max(...dev.map((f) => f.v)).toFixed(1)}, desktop max scene ${Math.max(...desk.map((f) => f.v)).toFixed(4)}; tune WHITE_YAVG / SCENE_THR)`);
  process.exit(1);
}
const deviceOffsetMs = Math.round((change.t - flash.t) * 1000);
const t0Residual = Math.round(change.t * 1000 + t0.desktopStartMs - (flash.t * 1000 + t0.deviceStartMs));
writeFileSync(t0Path, JSON.stringify({ ...t0, deviceOffsetMs }, null, 2) + '\n');
console.log(`device flash at ${flash.t.toFixed(3)} s, desktop sync row at ${change.t.toFixed(3)} s`);
console.log(`deviceOffsetMs = ${deviceOffsetMs} (written to t0.json); residual vs t0 epochs = ${t0Residual} ms`);
// deviceOffsetMs is the correction the template applies (it absorbs the different recording start-up times).
// The check itself: the offset measured on the footage must agree with the one the t0 epochs predict (< 100 ms),
// otherwise t0 alone cannot be trusted and the measured deviceOffsetMs must be applied.
console.log(Math.abs(t0Residual) < 100 ? 'OK' : `OFFSET: measured deviceOffsetMs=${deviceOffsetMs} ms differs from the t0-predicted one by ${t0Residual} ms (apply deviceOffsetMs in the template)`);
