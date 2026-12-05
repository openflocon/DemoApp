#!/bin/zsh
# V2 "Open your app's guts" (37 s). Prep: pm clear, launch, check isPremium=false, desktop DB/SQL/Preferences ready, open floconshop://cart.
# Usage: record.sh v2 video/scripts/flows/v2.sh   (Flocon on Network, list EMPTY: the sync row is the desktop marker; the cart_items table is opened live before the + tap)
source "${0:A:h}/lib.sh"
resolve PLUS desc "Increase"
sync_marker
cue 8.0  "DEVICE: tap + on Pulse Mini Speaker"; tap_at PLUS
cue 12.0 "DESKTOP: SQL tab 'orders', Run Query"
cue 17.0 "DEVICE: open Account"; adb shell am start -a android.intent.action.VIEW -d floconshop://account $PKG >/dev/null
print "t=$(elapsed) DESKTOP: click Preferences"
cue 23.0 "DESKTOP: click isPremium toggle, then cmd+Enter (Send to app)"
cue 32.0 "DESKTOP: isPremium -> false, cmd+Enter"
cue 38.0 "END"
