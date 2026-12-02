#!/bin/zsh
# V1 "See what your app really sends" (36 s). Prep (see STORYBOARD): pm clear, open catalog, clear desktop network list.
source "${0:A:h}/lib.sh"
sync_marker
cue 0.5  "DEVICE: tap Nova ANC Headphones"; tap_node text "Nova ANC Headphones"
cue 7.0  "DESKTOP: click products/1.json row"
cue 12.0 "DESKTOP: Response tab, scroll to body"
cue 19.0 "DESKTOP: scroll to headers"
cue 23.0 "DEVICE: back"; adb shell input keyevent KEYCODE_BACK
cue 24.0 "DEVICE: scroll page 2/3"
for i in 1 2 3 4; do swipe_up; sleep 0.8; done
cue 28.0 "DEVICE: tap Drift Air Earbuds"; tap_node text "Drift Air Earbuds"
cue 30.5 "DESKTOP: click Filter, type 'recommendations'"
cue 36.0 "END"
