// Vertex colors in GLBs are linear; authored hex palettes are sRGB.
// Light both in linear space and encode once for the display.
const sunLength = Math.hypot(0.6, 1, 0.75);
export function daylight(nx, ny, nz) {
  const length = Math.hypot(nx, ny, nz);
  const sky = ny / length;
  const sun = Math.max(0, (nx * 0.6 + ny + nz * 0.75) / (length * sunLength));
  // Broad sky fill keeps shaded faces readable; the key preserves cubic form.
  return 0.9 + 0.14 * sky + 0.32 * sun;
}
export function srgbToLinear(value) {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}
export function displayColor(value, shade = 1) {
  const lit = value * shade;
  // A gentle highlight shoulder retains color in pale fur and plaster.
  const mapped = lit <= 0.8 ? lit : 1 - 0.2 * Math.exp(-(lit - 0.8) / 0.2);
  return mapped <= 0.0031308 ? 12.92 * mapped : 1.055 * mapped ** (1 / 2.4) - 0.055;
}
