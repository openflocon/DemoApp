#!/bin/zsh
# Prepares the stage for filming. Makes NO macOS system-setting change.
HERE=${0:A:h}
X=${X:-0}; Y=${Y:-40}; W=1440; H=900

echo "== Flocon Desktop window =="
if osascript -e "tell application \"System Events\" to tell process \"Flocon\" to set {position, size} of window 1 to {$X, $Y, $W, $H}" 2>/dev/null; then
  echo "window set to ${W}x${H} at ($X,$Y) via AppleScript"
else
  echo "AppleScript needs Accessibility permission (denied): window NOT resized."
  echo "Resize it manually to ${W}x${H} pt (or grant Accessibility to your terminal and re-run)."
fi
echo "current Flocon window rect (x,y,w,h in points): $(osascript -l JavaScript "$HERE/window-rect.js" rect)"

echo "== Reminder: enable Do Not Disturb (Focus) manually before filming =="

echo "== Android demo mode (clean status bar) =="
adb shell settings put global sysui_demo_allowed 1
bc() { adb shell am broadcast -a com.android.systemui.demo "$@" >/dev/null; }
bc -e command enter
bc -e command clock -e hhmm 0941
bc -e command battery -e level 100 -e plugged false
bc -e command network -e wifi show -e level 4 -e fully true
bc -e command network -e mobile hide -e sims 0
bc -e command notifications -e visible false
bc -e command status -e volume hidden -e bluetooth hide -e location hide
adb shell cmd uimode night no
adb shell settings put system show_touches 1
echo "emulator: show taps = $(adb shell settings get system show_touches | tr -d '\r') (1 = on)"
echo "emulator: demo mode on (09:41), light theme"
