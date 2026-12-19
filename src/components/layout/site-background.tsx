/**
 * Fixed viewport-persistent Midnight Aurora backdrop (CSS only, transform-only drift,
 * no canvas, video, blur filter, or JavaScript animation loop).
 */
export function SiteBackground() {
  return (
    <div
      aria-hidden="true"
      className="site-bg site-bg-base pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="site-bg-aurora animate-aurora absolute -inset-[10%]" />
      <div className="site-bg-grid absolute inset-0" />
      <div className="site-bg-vignette absolute inset-0" />
      <div className="site-bg-grain absolute inset-0" />
    </div>
  );
}
