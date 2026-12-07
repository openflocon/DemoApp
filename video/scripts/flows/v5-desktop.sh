#!/bin/zsh
# Prep: loaded catalog, empty Network, Metro inactive.
# Usage: record.sh --stop file v5-desktop video/scripts/flows/v5-desktop.sh
set -eu
source "${0:A:h}/v5-network.sh"

require_error() {
  local pulse
  for attempt in {1..8}; do
    pulse=$(find_center text "Pulse Mini Speaker")
    [[ -n "$pulse" ]] || { print -u2 "ERROR: Pulse missing from Catalog"; return 1; }
    cue 0.0 "DEVICE: tap Pulse (attempt $attempt)"
    adb shell input tap ${=pulse}
    for check in {1..4}; do
      if [[ -n $(find_center text "Unable to load this product.") ]]; then
        cue 0.0 "DESKTOP: highlight the failed Pulse GET and duration; park the cursor"
        return 0
      fi
      if [[ -n $(find_center text "Add to cart") ]]; then
        adb shell input keyevent KEYCODE_BACK
        break
      fi
    done
  done
  print -u2 "ERROR: no Pulse error in this take"
  return 1
}

metro_is off
sync_marker
cue 0.0 "DESKTOP: open Bad network; hold wide, then enable Metro"
wait_for_metro on 45
cue 0.0 "DESKTOP: close the panel to show Network"
require_error
wait_until $(( $(now) - FLOW_T0 + 5 ))
cue 0.0 "END: stop after the failed call and Retry are held"
