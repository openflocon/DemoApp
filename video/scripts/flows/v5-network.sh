# Shared V5 helpers. The Metro profile is scoped to the selected Flocon Shop.
source "${0:A:h}/lib.sh"

flocon_call() {
  local tool=$1 args=${2:-'{}'}
  local request
  request=$(node -e '
    const [name, raw, packageName] = process.argv.slice(1);
    const arguments = {...JSON.parse(raw), packageName};
    console.log(JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name,arguments}}));
  ' "$tool" "$args" "$PKG") || return
  curl -fsS --max-time 4 http://127.0.0.1:9042/mcp \
    -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
    --data "$request" | node -e '
      const {result,error} = JSON.parse(require("node:fs").readFileSync(0,"utf8"));
      if (error || result.isError) throw Error(JSON.stringify(error ?? result.content));
      console.log(result.content[0].text);
    '
}

metro_is() {
  local result
  result=$(flocon_call list_bad_network_configs) || return
  node -e '
    const {configs} = JSON.parse(process.argv[1]);
    const metro = configs.find(config => config.name === "Metro");
    process.exitCode = metro?.isEnabled === (process.argv[2] === "on") ? 0 : 1;
  ' "$result" "$1"
}

wait_for_metro() {
  local state=$1 deadline=$(( $(now) + $2 ))
  until metro_is "$state"; do
    (( $(now) < deadline )) || { print -u2 "ERROR: Metro did not turn $state"; return 1; }
    sleep 0.4
  done
}

open_shop() {
  adb shell am start -a android.intent.action.VIEW -d "floconshop://$1" "$PKG" >/dev/null
}
