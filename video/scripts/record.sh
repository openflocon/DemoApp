#!/bin/zsh
# Usage: record.sh <shot> <flow-script>
# Writes video/public/rushes/<shot>/{desktop.mov,device.mp4,t0.json}.
#  - desktop.mov : ONLY the Flocon Desktop window (screencapture -v -o -l<windowID>: captures that window
#                  alone, even if other apps overlap it; Retina = 2x pixels)
#  - device.mp4  : scrcpy --no-window --no-audio --record
#  - t0.json     : {desktopStartMs, deviceStartMs, rect} (epoch ms)
# The flow script drives the device with adb and prints timestamped DESKTOP cues for the operator.
set -u
zmodload zsh/datetime
HERE=${0:A:h}
SHOT=${1:?usage: record.sh <shot> <flow-script>}
FLOW=${2:?usage: record.sh <shot> <flow-script>}
OUT="$HERE/../public/rushes/$SHOT"
mkdir -p "$OUT"; rm -f "$OUT/desktop.mov" "$OUT/device.mp4"

RECT=$(osascript -l JavaScript "$HERE/window-rect.js")
WID=$(osascript -l JavaScript "$HERE/window-rect.js" id)
[[ -n "$RECT" && -n "$WID" ]] || { print -u2 "Flocon window not found (is Flocon Desktop open?)"; exit 1; }
[[ "$RECT" == "0,0,0,0" ]] && { print -u2 "bad rect"; exit 1; }
[[ "${RECT#*,*,}" == "1440,900" ]] || print -u2 "WARN: Flocon window is ${RECT#*,*,} pt, expected 1440,900 (run prepare-stage.sh / resize the window): rushScale/zooms assume 1440x900."
print "capturing Flocon window id=$WID rect=$RECT"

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

print "{\"desktopStartMs\": $DESKTOP_MS, \"deviceStartMs\": $DEVICE_MS, \"rect\": \"$RECT\"}" > "$OUT/t0.json"

# 3. flow
zsh "$FLOW"

# 4. stop cleanly (SIGINT so files are finalized)
sleep 1
kill -INT $SCAP 2>/dev/null; kill -TERM $SCRCPY 2>/dev/null  # scrcpy ignores SIGINT when backgrounded non-interactively; SIGTERM finalizes the mp4
wait $SCAP 2>/dev/null; wait $SCRCPY 2>/dev/null
rm -f "$OUT/scrcpy.log"
ls -la "$OUT"
