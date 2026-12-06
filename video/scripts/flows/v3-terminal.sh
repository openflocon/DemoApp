#!/bin/zsh
# V3 "Ask Claude" - TERMINAL take (device rush kept: static product 27 screen at the end of prep).
# Prep: pm clear, launch, clear Flocon list, BROWSE_ALL (>=100 calls), open floconshop://product/27,
#       Claude Code open in a clean Terminal window (large font, dark, ~80 cols, MCP Flocon connected).
# Take 1 (terminal, runs until Claude's answer is complete, then press Enter):
#   video/scripts/record.sh --window Terminal --stop enter v3-terminal video/scripts/flows/v3-terminal.sh
# Take 2 (Flocon, list scroll 0-3 s then products/27.json detail):
#   video/scripts/record.sh v3-flocon video/scripts/flows/v3-flocon.sh
# NOTE: the terminal rush has no sync row (device flash only): sync-check.mjs can't set deviceOffsetMs; shots.ts uses -1008, set by hand.
source "${0:A:h}/lib.sh"
adb shell am start -a android.intent.action.VIEW -d floconshop://product/27 $PKG >/dev/null
sleep 2
sync_marker
cue 0.5 "TERMINAL: type the prompt exactly: The product 'Aurora Lamp' shows €0.00. Find the call that caused it."
cue 3.0 "TERMINAL: press Enter (prompt sent)"
cue 8.0 "TERMINAL: no action; keep recording until Claude's answer is complete, then press Enter in THIS terminal tab (record.sh)"
