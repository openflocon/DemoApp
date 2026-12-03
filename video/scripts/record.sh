#!/bin/zsh
# Usage: record.sh [--window <Owner>] [--stop end|enter|file] <shot> <flow-script>
#   --window  app/owner name of the window to capture (default Flocon; e.g. Terminal, iTerm2)
#   --stop    end   : stop when the flow script ends (default)
#             enter : after the flow, keep recording until Enter is pressed (long live takes, e.g. V3 terminal)
#             file  : after the flow, keep recording until the file <rushDir>/stop exists (touch it from elsewhere)
# Writes video/public/rushes/<shot>/{desktop.mov,device.mp4,t0.json}.
#  - desktop.mov : ONLY the chosen window (screencapture -v -o -l<windowID>: that window alone, even if
#                  other apps overlap it; Retina = 2x pixels)
#  - device.mp4  : scrcpy --no-window --no-audio --record, converted to 30 fps CFR (original kept as device-vfr.mp4)
#  - t0.json     : {desktopStartMs, deviceStartMs, rect, windowPt:{w,h}, scale}  (epoch ms; points; px/pt)
# Ctrl-C / kill / flow failure all end in cleanup (files finalized, background processes stopped).
set -u
zmodload zsh/datetime
HERE=${0:A:h}
OWNER=Flocon; STOP=end
while [[ ${1:-} == --* ]]; do
  case $1 in
    --window) OWNER=${2:?}; shift 2;;
    --stop) STOP=${2:?}; shift 2;;
    *) print -u2 "unknown option $1"; exit 2;;
  esac
done
SHOT=${1:?usage: record.sh [--window Owner] [--stop end|enter|file] <shot> <flow-script>}
FLOW=${2:?usage: record.sh [--window Owner] [--stop end|enter|file] <shot> <flow-script>}
OUT="$HERE/../public/rushes/$SHOT"
mkdir -p "$OUT"; rm -f "$OUT/desktop.mov" "$OUT/device.mp4" "$OUT/stop"

SCRCPY=""; SCAP=""; FLOWPID=""; CLEANED=0
cleanup() {
  (( CLEANED )) && return; CLEANED=1
  trap '' INT TERM
  [[ -n "$FLOWPID" ]] && kill -TERM $FLOWPID 2>/dev/null
  [[ -n "$SCAP" ]] && kill -INT $SCAP 2>/dev/null
  # scrcpy ignores SIGINT when backgrounded non-interactively; SIGTERM finalizes the mp4
  [[ -n "$SCRCPY" ]] && kill -TERM $SCRCPY 2>/dev/null
  [[ -n "$SCAP" ]] && wait $SCAP 2>/dev/null
  [[ -n "$SCRCPY" ]] && wait $SCRCPY 2>/dev/null
  rm -f "$OUT/scrcpy.log" "$OUT/stop"
  # scrcpy writes variable frame rate (only changed frames); Remotion seeks it inaccurately (~1 s off on static stretches).
  # Keep the original as device-vfr.mp4 and give the template a 30 fps CFR copy (same timestamps).
  if [[ -s "$OUT/device.mp4" ]]; then
    mv "$OUT/device.mp4" "$OUT/device-vfr.mp4"
    ffmpeg -v error -y -i "$OUT/device-vfr.mp4" -vf fps=30 -fps_mode cfr -c:v libx264 -crf 16 -preset fast -pix_fmt yuv420p "$OUT/device.mp4" \
      || mv "$OUT/device-vfr.mp4" "$OUT/device.mp4"
  fi
  if [[ -s "$OUT/desktop.mov" && -s "$OUT/t0.json" ]]; then
    local pxw; pxw=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$OUT/desktop.mov" 2>/dev/null)
    node -e '
      const fs=require("fs"),p=process.argv[1],t=JSON.parse(fs.readFileSync(p));
      const px=Number(process.argv[2])||0; if(px&&t.windowPt) t.scale=Math.round(px/t.windowPt.w*100)/100;
      fs.writeFileSync(p,JSON.stringify(t,null,2)+"\n")' "$OUT/t0.json" "$pxw"
  fi
  ls -la "$OUT"
}
trap cleanup EXIT
trap 'print -u2 "interrupted"; exit 130' INT TERM

RECT=$(osascript -l JavaScript "$HERE/window-rect.js" rect "$OWNER")
WID=$(osascript -l JavaScript "$HERE/window-rect.js" id "$OWNER")
[[ -n "$RECT" && -n "$WID" ]] || { print -u2 "$OWNER window not found (is it open and visible?)"; exit 1; }
WPT=${RECT#*,*,}; PTW=${WPT%,*}; PTH=${WPT#*,}
[[ "$OWNER" == Flocon && "$WPT" != "1440,900" ]] && print -u2 "NOTE: $OWNER window is ${PTW}x${PTH} pt; set desktopPt to this in video/src/videos/*.ts (template follows desktopPt x scale)."
print "capturing $OWNER window id=$WID rect=$RECT"

ms() { printf '%d' $(( EPOCHREALTIME * 1000 )); }

# 1. device first: scrcpy needs ~1 s before the first frame is written
scrcpy --no-window --no-audio --no-control --record="$OUT/device.mp4" >"$OUT/scrcpy.log" 2>&1 &
SCRCPY=$!
for i in {1..50}; do [[ -s "$OUT/device.mp4" ]] && break; sleep 0.1; done
DEVICE_MS=$(ms)

# 2. desktop window only
screencapture -x -o -v -l"$WID" "$OUT/desktop.mov" &
SCAP=$!
sleep 1
DESKTOP_MS=$(ms)

print "{\"desktopStartMs\": $DESKTOP_MS, \"deviceStartMs\": $DEVICE_MS, \"rect\": \"$RECT\", \"windowPt\": {\"w\": $PTW, \"h\": $PTH}, \"scale\": 2}" > "$OUT/t0.json"

# 3. flow (a failing flow still goes through cleanup)
# run in background + wait, so a trapped INT/TERM interrupts immediately (zsh defers traps while a foreground child runs)
zsh "$FLOW" & FLOWPID=$!
wait $FLOWPID
FLOWPID=""

# 4. optional extended stop
case $STOP in
  enter) print "Flow done. Recording continues: press Enter to stop."; read -r _ < /dev/tty;;
  file)  print "Flow done. Recording continues until $OUT/stop exists."; while [[ ! -e "$OUT/stop" ]]; do sleep 0.5; done;;
esac
sleep 1
exit 0
