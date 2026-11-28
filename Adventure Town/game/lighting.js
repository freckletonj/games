// Vertex colors in GLBs are linear; authored hex palettes are sRGB.
// Light both in linear space and encode once for the display.
export const sunDirection = [0.6, 1, 0.75].map(
  (v) => v / Math.hypot(0.6, 1, 0.75),
);
export function daylight(nx, ny, nz) {
  const length = Math.hypot(nx, ny, nz);
  const sky = ny / length;
  const sun = Math.max(
    0,
    (nx * sunDirection[0] + ny * sunDirection[1] + nz * sunDirection[2]) /
      length,
  );
  // Sky fill keeps shade readable; a stronger sun gives cubic faces depth.
  return 0.67 + 0.16 * sky + 0.62 * sun;
}
export function srgbToLinear(value) {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}
export function displayColor(value, shade = 1) {
  const lit = value * shade;
  // A gentle highlight shoulder retains color in pale fur and plaster.
  const mapped = lit <= 0.8 ? lit : 1 - 0.2 * Math.exp(-(lit - 0.8) / 0.2);
  return mapped <= 0.0031308
    ? 12.92 * mapped
    : 1.055 * mapped ** (1 / 2.4) - 0.055;
}
