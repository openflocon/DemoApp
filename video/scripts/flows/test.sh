#!/bin/zsh
# ~8 s test take: sync marker, open catalog, open a product.
source "${0:A:h}/lib.sh"
adb shell am start -a android.intent.action.VIEW -d floconshop://catalog $PKG >/dev/null
sleep 2.5
sync_marker
cue 1.0 "DEVICE: tap Nova ANC Headphones"; tap_node text "Nova ANC Headphones"
cue 6.0 "END"
