#!/bin/zsh
# Prep: catalog open, Network list cleared, mock from the terminal take still enabled.
# Usage: record.sh --stop file v4-flocon video/scripts/flows/v4-flocon.sh
set -eu
source "${0:A:h}/lib.sh"

resolve NOVA text "Nova ANC Headphones"
[[ -n ${COORDS[NOVA]:-} ]] || { print -u2 "ERROR: Nova missing from catalog"; exit 1; }
sync_marker
cue 1.0 "DEVICE: tap Nova; DESKTOP: keep Network wide"
tap_at NOVA
for attempt in {1..5}; do
  if [[ -n $(find_center text 9.0) ]]; then
    cue 4.5 "DESKTOP: open the newest mocked products/1.json call, then Response; park the cursor"
    wait_until $(( $(now) - FLOW_T0 + 5 ))
    cue 0.0 "END: stop after the response is visible and held"
    exit 0
  fi
done
print -u2 "ERROR: Nova did not show 9.0"
exit 1
