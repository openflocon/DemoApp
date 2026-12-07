#!/bin/zsh
# Prep: loaded catalog, empty Network, Metro inactive.
# Usage: record.sh --window iTerm2 --stop enter v5-terminal video/scripts/flows/v5-terminal.sh
set -eu
source "${0:A:h}/v5-network.sh"

fresh_catalog() {
  adb shell am start -f 0x10008000 -a android.intent.action.VIEW \
    -d floconshop://catalog "$PKG" >/dev/null
}

pulse_outcome() {
  local since_ms=$1 calls
  calls=$(flocon_call list_network_calls "{\"sinceTimestamp\":${since_ms},\"limit\":30}") || return
  node -e '
    const {calls} = JSON.parse(process.argv[1]);
    const code = (path) => calls.find(call => call.url.endsWith(path))?.httpCode;
    if (code("/products/2.json") === 503) console.log("product-error");
    if (code("/products/2.json") === 200 && code("/recommendations/2.json") === 503) console.log("missing-recommendations");
    if (code("/products/2.json") === 200 && code("/recommendations/2.json") === 200) console.log("recommendations-ok");
  ' "$calls"
}

metro_is off
sync_marker
cue 0.0 "TERMINAL: ask Claude to enable Metro"
wait_for_metro on 160
observed=""
for attempt in {1..8}; do
  cue 0.0 "DEVICE: reload Catalog, then Pulse (attempt $attempt)"
  fresh_catalog
  for check in {1..3}; do
    [[ -n $(find_center text "Pulse Mini Speaker") || -n $(find_center text Retry) ]] && break
  done
  since_ms=$(adb shell date +%s%3N | tr -d '\r')
  open_shop product/2
  for check in {1..20}; do
    observed=$(pulse_outcome "$since_ms")
    [[ -n "$observed" ]] && break
    sleep 0.4
  done
  if [[ "$observed" == missing-recommendations && -n $(find_center text "Add to cart") ]]; then
    cue 0.0 "DEVICE: Pulse loaded; recommendations returned 503"
    break
  fi
done
[[ "$observed" == missing-recommendations ]] || { print -u2 "ERROR: did not capture missing recommendations"; exit 1; }
cue 0.0 "TERMINAL: ask Claude for the calls and screen impact, then turn Metro off"
wait_for_metro off 90
cue 0.0 "END: hold Claude's final answer before stopping"
