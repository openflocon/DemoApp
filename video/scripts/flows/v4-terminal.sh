#!/bin/zsh
# Prep: Nova open at 4.5, with a captured GET products/1.json in Flocon.
# Usage: record.sh --window iTerm2 --stop enter v4-terminal video/scripts/flows/v4-terminal.sh
set -eu
source "${0:A:h}/lib.sh"

mock_enabled() {
  curl -fsS --max-time 2 http://127.0.0.1:9042/mcp \
    -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
    --data '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"list_network_mocks","arguments":{"packageName":"io.openflocon.demoshop","onlyEnabled":true}}}' \
    | node -e '
      const envelope = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
      const {mocks} = JSON.parse(envelope.result.content[0].text);
      const enabled = mocks.some((mock) => mock.isEnabled &&
        mock.displayName === "Nova rating 9.0" &&
        mock.method === "GET" && mock.urlPattern.includes("/products/1.json"));
      process.exitCode = enabled ? 0 : 1;
    '
}

[[ -n $(find_center text 4.5) ]] || { print -u2 "ERROR: open Nova at 4.5 before recording"; exit 1; }
if mock_enabled; then
  print -u2 "ERROR: Nova rating 9.0 is already enabled"
  exit 1
fi

sync_marker
cue 0.0 "TERMINAL: send the Nova mock prompt"
until mock_enabled; do
  (( $(now) - FLOW_T0 < 75 )) || { print -u2 "ERROR: Nova mock not enabled after 75 s"; exit 1; }
  sleep 0.5
done
cue 0.0 "MOCK enabled; DEVICE: reopen Nova"
adb shell am start -a android.intent.action.VIEW -d floconshop://catalog "$PKG" >/dev/null
resolve NOVA text "Nova ANC Headphones"
[[ -n ${COORDS[NOVA]:-} ]] || { print -u2 "ERROR: Nova missing from catalog"; exit 1; }
tap_at NOVA
for attempt in {1..5}; do
  if [[ -n $(find_center text 9.0) ]]; then
    cue 0.0 "DEVICE: Nova shows 9.0"
    wait_until $(( $(now) - FLOW_T0 + 4 ))
    cue 0.0 "END: wait for Claude's confirmation, then press Enter in the recorder"
    exit 0
  fi
done
print -u2 "ERROR: Nova did not show 9.0"
exit 1
