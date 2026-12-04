// Turns the hero planet: slides its cloud texture sideways, as if it spins.
// The ring stays still. Without JS, or with reduced motion, the planet is
// the same SVG standing still.
(() => {
  const tex = document.getElementById('h-texp');
  if (!tex || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const TILE = 320; // the pattern's width; the noise tiles seamlessly (stitchTiles)
  const SPEED = 8;  // px per second: one full turn of the texture every 40 s
  let start;

  const step = (t) => {
    start ??= t;
    const dx = ((t - start) / 1000 * SPEED) % TILE;
    tex.setAttribute('patternTransform', `translate(${dx.toFixed(2)} 0)`);
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
})();
