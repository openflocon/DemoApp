#!/bin/zsh
# V2 pickup "v2-cart": cart_items updates live, then a SQL query on orders.
# Prep: pm clear, open floconshop://cart (seed cart), Flocon on Network with the list EMPTY (the sync row is the desktop marker).
# Usage: record.sh --stop file v2-cart video/scripts/flows/v2-cart.sh
source "${0:A:h}/lib.sh"
adb shell settings put system show_touches 1
resolve PLUS desc "Increase"
sync_marker
cue 1.0  "DESKTOP: Database > shop.db > cart_items, Auto Update on"
cue 10.0 "DEVICE: tap + on the first cart item"; tap_at PLUS
cue 14.0 "DESKTOP: SQL tab: SELECT id, total, status FROM orders WHERE status != 'DELIVERED', Run"
cue 21.0 "END"
