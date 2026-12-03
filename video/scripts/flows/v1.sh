#!/bin/zsh
# V1 "See what your app really sends" (36 s). Prep (see STORYBOARD): pm clear, open catalog, clear desktop network list.
# Usage: record.sh v1 video/scripts/flows/v1.sh   (Flocon on Network tab, list EMPTY)
source "${0:A:h}/lib.sh"
# visible taps (emulator only; prepare-stage.sh sets it too)
adb shell settings put system show_touches 1
[[ $(adb shell settings get system show_touches | tr -d '\r') == 1 ]] || print -u2 "WARN: show_touches is not on"
# Both cards are on the first catalog screen: resolve now; the Drift tap happens after scrolling back to the top.
resolve NOVA text "Nova ANC Headphones"
resolve DRIFT text "Drift Air Earbuds"
sync_marker
cue 0.5  "DEVICE: tap Nova ANC Headphones"; tap_at NOVA
cue 7.0  "DESKTOP: click products/1.json row"
cue 12.0 "DESKTOP: Response tab, scroll to body"
cue 19.0 "DESKTOP: scroll to headers"
cue 23.0 "DEVICE: back"; adb shell input keyevent KEYCODE_BACK
cue 23.4 "DEVICE: scroll page 2/3"
for i in 1 2 3 4; do adb shell input swipe 540 1800 540 600 200; sleep 0.3; done
cue 26.5 "DEVICE: fling back to the top (Drift Air Earbuds is product 3, first screen)"
for i in 1 2 3 4; do adb shell input swipe 540 700 540 2000 80; sleep 0.15; done
sleep 0.6   # let the fling settle at the top so the pre-resolved Drift coordinates are valid again
cue 28.5 "DEVICE: tap Drift Air Earbuds"; tap_at DRIFT
cue 30.5 "DESKTOP: click Filter, type 'recommendations'"
cue 36.0 "END"
