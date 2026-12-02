#!/bin/zsh
# V3 Flocon take (Network tab, list with the 100+ calls). Device stays on product 27.
source "${0:A:h}/lib.sh"
adb shell am start -a android.intent.action.VIEW -d floconshop://product/27 $PKG >/dev/null
sleep 2
sync_marker
cue 0.0  "DESKTOP: fast scroll of the Network list (0-3 s)"
cue 6.0  "DESKTOP: click products/27.json row, Response tab (price: null next to title)"
cue 14.0 "END"
