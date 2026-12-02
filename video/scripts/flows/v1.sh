#!/bin/zsh
# V1 "See what your app really sends" (36 s). Prep (see STORYBOARD): pm clear, open catalog, clear desktop network list.
# Usage: record.sh v1 video/scripts/flows/v1.sh   (Flocon on Network tab, list EMPTY)
source "${0:A:h}/lib.sh"
resolve NOVA text "Nova ANC Headphones"
sync_marker
cue 0.5  "DEVICE: tap Nova ANC Headphones"; tap_at NOVA
cue 7.0  "DESKTOP: click products/1.json row"
cue 12.0 "DESKTOP: Response tab, scroll to body"
cue 19.0 "DESKTOP: scroll to headers"
cue 23.0 "DEVICE: back"; adb shell input keyevent KEYCODE_BACK
cue 23.4 "DEVICE: scroll page 2/3"
for i in 1 2 3 4; do adb shell input swipe 540 1800 540 600 200; sleep 0.3; done
resolve DRIFT text "Drift Air Earbuds"   # screen is static now; coordinates ready before the 28.0 cue
cue 28.0 "DEVICE: tap Drift Air Earbuds"; tap_at DRIFT
cue 30.5 "DESKTOP: click Filter, type 'recommendations'"
cue 36.0 "END"
