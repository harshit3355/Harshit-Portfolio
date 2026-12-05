// Isometric projection shared by the background poster and the anatomy
// drawing: grid units of `s` px, x to the lower right, y to the lower left,
// z up.
export const COS30 = 0.866;
export const iso =
  (ox, oy, s = 28) =>
  (x, y, z = 0) =>
    [ox + (x - y) * s * COS30, oy + (x + y) * s * 0.5 - z * s];
// One decimal, no trailing ".0" (keeps the markup small).
export const num = n => String(+n.toFixed(1));
export const pts = list => list.map(p => p.map(num).join(",")).join(" ");
// Visible faces of a block, each split into two triangles (the facet look).
export function blockFacets(P, {x, y, w, d, h}) {
  const quad = {
    top: [P(x, y, h), P(x + w, y, h), P(x + w, y + d, h), P(x, y + d, h)],
    left: [
      P(x, y + d, 0),
      P(x + w, y + d, 0),
      P(x + w, y + d, h),
      P(x, y + d, h)
    ],
    right: [
      P(x + w, y, 0),
      P(x + w, y + d, 0),
      P(x + w, y + d, h),
      P(x + w, y, h)
    ]
  };
  return Object.entries(quad).map(([face, [a, b, c, e]]) => ({
    face,
    outline: pts([a, b, c, e]),
    halves: [
      {half: "a", points: pts([a, b, c])},
      {half: "b", points: pts([a, c, e])}
    ]
  }));
}
