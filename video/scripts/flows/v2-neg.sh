#!/bin/zsh
# V2 "How is this total negative?": put a bad cart row in the app's DB from Flocon, see the negative total, check out.
# Prep: pm clear, open floconshop://cart (seed cart), Flocon on Network with the list EMPTY (the sync row is the desktop marker).
# Flocon writes with its own SQLite connection: Room is not notified, so the cart is re-opened (Catalog, then Cart) to show the edit.
# The device beats follow the desktop edit (polled in the DB), so the operator's lag can't reorder them.
# Usage: record.sh --stop file v2-neg video/scripts/flows/v2-neg.sh
source "${0:A:h}/lib.sh"
adb shell settings put system show_touches 1
resolve CATALOG text "Catalog"
resolve CART text "Cart"
resolve CHECKOUT text "Check out"
resolve ACCOUNT text "Account"
sync_marker
cue 1.0 "DESKTOP: Database > shop.db > cart_items, then edit Volt 65W Charger qty 2 -> -2 (Enter)"
volt_qty() { adb shell "run-as $PKG sqlite3 databases/shop.db 'SELECT qty FROM cart_items WHERE productId = 14'" | tr -d '\r'; }
until [[ $(volt_qty) == -2 ]]; do
  (( $(now) - FLOW_T0 > 60 )) && { print -u2 "ERROR: qty edit not seen after 60 s"; exit 1; }
  sleep 0.3
done
print "t=$(elapsed) edit seen in the DB"
sleep 2.5
print "t=$(elapsed) DEVICE: re-open the cart"; tap_at CATALOG; sleep 0.8; tap_at CART
sleep 4.0
print "t=$(elapsed) DEVICE: tap Check out"; tap_at CHECKOUT
sleep 1.5
print "t=$(elapsed) DEVICE: open Account (My orders lists the new order first) / DESKTOP: open the orders table"; tap_at ACCOUNT
sleep 7.0
print "t=$(elapsed) END"
