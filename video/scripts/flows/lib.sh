# Shared helpers for flow scripts (source from zsh). Drives the device via adb only.
# Desktop actions are NOT scripted: they are printed as cues for the operator.
zmodload zsh/datetime
PKG=io.openflocon.demoshop
FLOW_T0=0

now() { print -r -- $EPOCHREALTIME; }

# Run the sync marker (white flash + GET sync.json), then start the flow clock.
sync_marker() {
  adb shell am start -a android.intent.action.VIEW -d floconshop://sync $PKG >/dev/null
  sleep 1.5   # request + flash (200 ms) + activity teardown
  # teardown time varies: taps sent while SyncActivity still has focus are lost
  local i
  for i in {1..25}; do
    adb shell dumpsys window | grep -q 'mCurrentFocus=.*demoshop.MainActivity' && break
    sleep 0.2
  done
  sleep 1.0   # close transition still swallows input right after focus returns
  FLOW_T0=$(now)
  print "t=0.0 SYNC marker done, flow clock started"
}

# elapsed seconds since FLOW_T0
elapsed() { printf '%.1f' $(( $(now) - FLOW_T0 )); }

# wait_until <seconds since flow start>
wait_until() {
  local target=$1 d
  d=$(( target - ($(now) - FLOW_T0) ))
  (( d > 0 )) && sleep $d
  return 0
}

# cue <seconds> <message>: wait until t, print the cue for the operator
cue() { wait_until $1; print "t=$(elapsed) $2"; }

tap() { adb shell input tap $1 $2; }
swipe_up() { adb shell input swipe 540 1800 540 600 300; }

# find_center <text|desc> <value>  -> "x y" of the first node whose text (or content-desc) equals value
find_center() {
  adb exec-out uiautomator dump /dev/tty 2>/dev/null | python3 -c '
import sys,re
kind,val=sys.argv[1],sys.argv[2]
s=sys.stdin.read()
attr="text" if kind=="text" else "content-desc"
for m in re.finditer(r"<node[^>]*>",s):
    n=m.group(0)
    a=re.search(attr+r"=\"([^\"]*)\"",n); b=re.search(r"bounds=\"\[(\d+),(\d+)\]\[(\d+),(\d+)\]\"",n)
    if a and b and a.group(1)==val:
        x1,y1,x2,y2=map(int,b.groups()); print((x1+x2)//2,(y1+y2)//2); break
' "$1" "$2"
}
# Coordinates are resolved BEFORE the cue (uiautomator dump takes 1-2 s); taps then use coordinates.
typeset -A COORDS
# resolve <key> <text|desc> <value>  (run before sync_marker or well before the cue)
resolve() {
  local c; c=$(find_center "$2" "$3")
  [[ -n "$c" ]] && COORDS[$1]=$c || print -u2 "WARN: node not found: $3"
}
# tap_at <key>  (instant)
tap_at() { [[ -n "${COORDS[$1]:-}" ]] && adb shell input tap ${=COORDS[$1]} || print -u2 "WARN: no coords for $1"; }
