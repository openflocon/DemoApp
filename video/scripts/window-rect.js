// JXA. Finds the main Flocon Desktop window (no Accessibility permission needed).
//   osascript -l JavaScript window-rect.js        -> "x,y,w,h" in points
//   osascript -l JavaScript window-rect.js id     -> CGWindowID (for screencapture -l)
ObjC.import('CoreGraphics');
function run(argv) {
  const list = ObjC.deepUnwrap(ObjC.castRefToObject(
    $.CGWindowListCopyWindowInfo($.kCGWindowListOptionAll | $.kCGWindowListExcludeDesktopElements, 0)));
  const w = list
    .filter((e) => e.kCGWindowOwnerName === 'Flocon' && e.kCGWindowLayer === 0 && e.kCGWindowBounds.Width > 400 && e.kCGWindowIsOnscreen)
    .sort((a, b) => b.kCGWindowBounds.Width * b.kCGWindowBounds.Height - a.kCGWindowBounds.Width * a.kCGWindowBounds.Height)[0];
  if (!w) return '';
  const b = w.kCGWindowBounds;
  return argv[0] === 'id' ? String(w.kCGWindowNumber) : [b.X, b.Y, b.Width, b.Height].map(Math.round).join(',');
}
