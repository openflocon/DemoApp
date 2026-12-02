// JXA. Finds the largest on-screen window of an app (no Accessibility permission needed).
//   osascript -l JavaScript window-rect.js rect [Owner]   -> "x,y,w,h" in points
//   osascript -l JavaScript window-rect.js id   [Owner]   -> CGWindowID (for screencapture -l)
// Owner defaults to Flocon (e.g. Terminal, iTerm2).
ObjC.import('CoreGraphics');
function run(argv) {
  const mode = argv[0] || 'rect';
  const owner = argv[1] || 'Flocon';
  const list = ObjC.deepUnwrap(ObjC.castRefToObject(
    $.CGWindowListCopyWindowInfo($.kCGWindowListOptionAll | $.kCGWindowListExcludeDesktopElements, 0)));
  const w = list
    .filter((e) => e.kCGWindowOwnerName === owner && e.kCGWindowLayer === 0 && e.kCGWindowBounds.Width > 400 && e.kCGWindowIsOnscreen)
    .sort((a, b) => b.kCGWindowBounds.Width * b.kCGWindowBounds.Height - a.kCGWindowBounds.Width * a.kCGWindowBounds.Height)[0];
  if (!w) return '';
  const b = w.kCGWindowBounds;
  return mode === 'id' ? String(w.kCGWindowNumber) : [b.X, b.Y, b.Width, b.Height].map(Math.round).join(',');
}
