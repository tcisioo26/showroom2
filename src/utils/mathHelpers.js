export const MathHelpers = {
  lerp: (start, end, t) => start * (1 - t) + end * t,

  damp: (current, target, lambda, dt) => {
    const alpha = 1 - Math.exp(-lambda * dt);
    return current + (target - current) * alpha;
  },

  clamp: (value, min, max) => Math.min(Math.max(value, min), max),

  smoothstep: (edge0, edge1, x) => {
    const t = MathHelpers.clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  },

  distance: (a, b) => Math.sqrt(
    (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2
  ),

  degToRad: (deg) => deg * (Math.PI / 180),

  radToDeg: (rad) => rad * (180 / Math.PI),

  randomRange: (min, max) => Math.random() * (max - min) + min,
};