#!/bin/zsh
# V2 "Open your app's guts" (37 s). Prep: pm clear, launch, check isPremium=false, desktop DB/SQL/Preferences ready, open floconshop://cart.
source "${0:A:h}/lib.sh"
sync_marker
cue 3.5  "DEVICE: tap + on Pulse Mini Speaker"; tap_node desc "Increase"
cue 8.0  "DESKTOP: SQL tab 'orders', Run Query"
cue 13.0 "DEVICE: open Account"; adb shell am start -a android.intent.action.VIEW -d floconshop://account $PKG >/dev/null
print "t=$(elapsed) DESKTOP: click Preferences"
cue 20.5 "DESKTOP: click isPremium toggle, then cmd+Enter (Send to app)"
cue 30.5 "DESKTOP: isPremium -> false, cmd+Enter"
cue 37.0 "END"
