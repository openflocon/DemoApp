#!/bin/zsh
# V1b "What's behind this screen?" (scenes cut). Prep: pm clear, open catalog, Flocon on Network with the list EMPTY.
# Usage: record.sh --stop file v1b video/scripts/flows/v1b.sh
# Device: product page top (situation, ~1–6 s), then scrolled to the end: photo + title/price/seller + "You may also like" (x-ray, proofs).
source "${0:A:h}/lib.sh"
adb shell settings put system show_touches 1
resolve NOVA text "Nova ANC Headphones"
sync_marker
cue 1.0  "DEVICE: tap Nova ANC Headphones"; tap_at NOVA
cue 6.0  "DEVICE: scroll to 'You may also like'"; adb shell input swipe 540 1800 540 500 700
cue 9.0  "DESKTOP: click products/1.json row (Response body)"
cue 15.0 "DESKTOP: click recommendations/1.json row"
cue 21.0 "DESKTOP: click images/1.jpg row (image preview)"
cue 27.0 "END"
