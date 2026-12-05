import layout, {SWAY} from "./layout";

// Cards 1151 px wide, centred beside a 15 px scrollbar; the nav ends at 640.
const edges = (W, H) => {
  const L = Math.max(24, (W - 1151) / 2);
  return {W, H, L, R: W - L, nr: L + 216, nb: 640};
};

test("tiles stay in the gutters, clear of the edges, cards and each other", () => {
  for (const [w, H] of [
    [1100, 800],
    [1280, 800],
    [1366, 768],
    [1440, 900],
    [1600, 900],
    [1920, 1080],
    [2560, 1440]
  ]) {
    const e = edges(w - 15, H);
    const a = layout(e);
    const boxes = Object.entries(a)
      .filter(([id]) => id !== "mode" && id !== "cluster")
      .filter(([, [x]]) => x < e.L || x > e.R) // gutter tiles, not the rail
      .map(([id, [x, y, depth, size]]) => {
        const half = size * 0.56 + (depth === 600 ? SWAY : 2);
        return {
          id,
          x0: x - half,
          x1: x + half,
          y0: y - half - 4,
          y1: y + half + 4
        };
      });
    for (const b of boxes) {
      const left = b.x1 < e.L;
      expect(b.x0).toBeGreaterThanOrEqual(left ? 24 : e.R + 16);
      expect(b.x1).toBeLessThanOrEqual(left ? e.L - 16 : e.W - 24);
      expect(b.y0).toBeGreaterThanOrEqual(24);
      expect(b.y1).toBeLessThanOrEqual((left ? Math.min(e.nb, H) : H) - 24);
    }
    boxes.forEach((p, i) =>
      boxes.slice(i + 1).forEach(q => {
        const apart =
          p.x1 <= q.x0 || q.x1 <= p.x0 || p.y1 <= q.y0 || q.y1 <= p.y0;
        expect(apart ? "" : `${w}: ${p.id} meets ${q.id}`).toBe("");
      })
    );
    // The cluster's drawn box (see layout.js) and the rail gauge: under the
    // nav, clear of the window, the cards and each other.
    const [cx, cy, , px] = a.cluster;
    const under = [
      {
        x0: cx - 0.52 * px - 6,
        x1: cx + 0.46 * px + 6,
        y0: cy - 0.36 * px - 6,
        y1: cy + 0.4 * px + 6
      }
    ];
    if (a.gauge && a.gauge[0] < e.L + 216) {
      const [gx, gy, , gs] = a.gauge;
      const h = gs * 0.56 + 2;
      expect(under[0].x1).toBeLessThanOrEqual(gx - h);
      under.push({x0: gx - h, x1: gx + h, y0: gy - h - 4, y1: gy + h + 4});
    }
    for (const b of under) {
      // (to within float rounding: the cluster can sit exactly on a margin)
      expect(b.x0).toBeGreaterThanOrEqual(24 - 1e-9);
      expect(b.x1).toBeLessThanOrEqual(e.nr + 1e-9);
      expect(b.y0).toBeGreaterThanOrEqual(e.nb + 16 - 1e-9);
      expect(b.y1).toBeLessThanOrEqual(H - 24 + 1e-9);
    }
    const count = boxes.length;
    if (w < 1280) expect(a.mode).toBe("rail");
    if (w === 1366) expect([a.mode, count <= 6]).toEqual(["back", true]);
    if (w === 1440) expect([a.mode, count]).toEqual(["full", 10]);
    if (w >= 1920) expect(count).toBeGreaterThanOrEqual(15);
  }
});
