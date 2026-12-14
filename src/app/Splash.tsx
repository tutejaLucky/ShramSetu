/** Same loading screen as index.html (its styles live there), so the hand-over from HTML to React does not flicker. */
export function Splash() {
  return (
    <div className="ss-splash" role="status" aria-label="Loading Shram Setu">
      <div className="ss-logo"><img src="/brand-art-192.webp" alt="" width="104" height="104" /></div>
      <div className="ss-name"><b>Shram Setu</b><span>श्रम सेतु · Panel</span></div>
      <div className="ss-bar"><i /></div>
    </div>
  );
}
