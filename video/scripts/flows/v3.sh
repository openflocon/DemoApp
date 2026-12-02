#!/bin/zsh
# V3 "Ask Claude" (40 s). Prep: pm clear, launch, clear desktop list, BROWSE_ALL (>=100 calls), then product 27 open.
source "${0:A:h}/lib.sh"
adb shell am start -a android.intent.action.VIEW -d floconshop://product/27 $PKG >/dev/null
sleep 2
sync_marker
cue 0.0  "DESKTOP: fast scroll of the Network list (0-3 s)"
cue 3.0  "TERMINAL: type the prompt exactly, press Enter"
cue 8.0  "TERMINAL: no action, keep recording until Claude's answer is complete"
cue 40.0 "AFTER ANSWER: DESKTOP click products/27.json row, Response tab"
