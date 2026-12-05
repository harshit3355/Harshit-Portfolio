// Where the background objects sit: [x, y, depth, size] in CSS px for each
// id shown (ids left out are hidden), plus the mode. Pure: card edges in,
// anchors out.
//
// Tiles stand in columns down the side gutters (window edge to the cards),
// in two depth layers: front tiles, crisp, half the gutter wide (64-104 px),
// and back tiles at 0.6 of that, deeper, so the fog fades them. Each stays
// 24 px clear of the window edge and 16 px of the cards, with room for
// hover and pulses (12%), the bob and the parallax. Gutters too narrow for
// front tiles get back tiles only; too narrow for those (or a window under
// 1280 px), the rail: only the cluster and the gauge, under the nav.

export const NEAR = 600; // front tiles: the nearest layer
export const FAR = 800; // back tiles: about 35% into the fog
export const SWAY = 8; // parallax of the front layer, px (the back: 2)
const CLUSTER = 700;
const BACK_SWAY = 2;

// Each side in order of priority: the story's tools first, and in front.
const LEFT = [
  "githubactions",
  "docker",
  "argo",
  "kubernetes",
  "jenkins",
  "github",
  "ansible"
];
const RIGHT = [
  "terraform",
  "prometheus",
  "gauge",
  "helm",
  "grafana",
  "trivy",
  "nginx",
  "sonarqubeserver",
  "linux",
  "python"
];
// Who gets the front slots first (the rest by priority).
const FRONT = [
  "argo",
  "githubactions",
  "docker",
  "kubernetes",
  "prometheus",
  "gauge",
  "terraform",
  "helm"
];
const rank = id => (FRONT.includes(id) ? FRONT.indexOf(id) : 99);
export const TOOLS = [...LEFT, ...RIGHT].filter(id => id !== "gauge");

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export default function layout({W, H, L, R, nr, nb}) {
  const gutter = Math.min(L, W - R);
  const s = clamp(gutter * 0.5, 64, 104);
  const b = s * 0.6;
  const fits = (size, sway) => gutter >= size * 1.12 + 40 + 2 * sway;
  let mode = "rail";
  if (W >= 1280 && fits(s, SWAY)) mode = "full";
  else if (W >= 1280 && fits(b, BACK_SWAY)) mode = "back";
  const room = H - nb;
  const out = {mode};
  // Under the nav: 16 px below it, 24 above the window's bottom, from the
  // window's left edge to the nav's right one (21 px short of the cards).
  const y0 = nb + 16;
  const y1 = H - 24;
  let x1 = nr;
  if (mode !== "full" && room >= 2 * (64 * 0.56 + 6) + 40) {
    out.gauge = [nr - 44, (y0 + y1) / 2, CLUSTER, 64];
    x1 = nr - 44 - (64 * 0.56 + 2) - 8; // the cluster stays left of it
  }
  // The cluster as drawn spans -0.52 to 0.46 of its size across and -0.36
  // to 0.40 down (measured on screenshots), plus 6 px for sway and bob. It
  // shrinks and slides to keep that box clear; too small, it goes.
  const px = Math.min(
    mode === "full" ? clamp(room * 1.3, 260, 380) : 200,
    (x1 - 24 - 12) / 0.98,
    (y1 - y0 - 12) / 0.76
  );
  if (px >= 48)
    out.cluster = [
      clamp(L + 72, 30 + 0.52 * px, x1 - 6 - 0.46 * px),
      (y0 + y1) / 2 - 0.02 * px,
      CLUSTER,
      px
    ];
  if (mode === "rail") return out;

  // Half footprints (with the sway, and the bob on y) of the two layers.
  const front = s * 0.56 + SWAY;
  const back = b * 0.56 + BACK_SWAY;
  const cap = mode === "back" ? 3 : W >= 1580 ? 10 : 5; // 1600 less a scrollbar
  // One side: slots top to bottom, front and back alternating (back only in
  // "back" mode). Two lanes when the gutter is wide enough, the back lane
  // nearer the window edge; else one, so a back tile sits between fronts.
  const side = (ids, x0, x1, y0, y1, edgeFirst) => {
    const list = ids.filter(id => mode === "full" || id !== "gauge");
    const half = mode === "full" ? front : back;
    const top = y0 + half + 4;
    const span = Math.max(y1 - half - 4 - top, 0);
    const two = mode === "full" && x1 - x0 >= 2 * (front + back) + 12;
    const pitch =
      mode === "back"
        ? b * 1.12 + 16
        : two
        ? (s * 1.12 + 2 * SWAY + 8) / 2
        : (s + b) * 0.56 + SWAY + BACK_SWAY + 10;
    const n = Math.min(cap, list.length, Math.floor(span / pitch) + 1);
    const chosen = list.slice(0, n);
    const nFront = mode === "full" ? Math.ceil(n / 2) : 0;
    // Front slots go by rank, then each layer runs top to bottom in the
    // side's order.
    const picked = [...chosen].sort((p, q) => rank(p) - rank(q));
    const fronts = chosen.filter(id => picked.indexOf(id) < nFront);
    const backs = chosen.filter(id => !fronts.includes(id));
    const lane = k => x0 + (x1 - x0) * (edgeFirst ? k : 1 - k);
    const xf = two ? clamp(lane(0.68), x0 + front, x1 - front) : (x0 + x1) / 2;
    const xb = two ? clamp(lane(0.28), x0 + back, x1 - back) : (x0 + x1) / 2;
    for (let k = 0; k < n; k++) {
      const y = n > 1 ? top + (span * k) / (n - 1) : top + span / 2;
      const isFront = mode === "full" && k % 2 === 0;
      const id = isFront ? fronts.shift() : backs.shift();
      if (isFront) out[id] = [xf, y, NEAR, s];
      else out[id] = [xb, y, FAR, b];
    }
  };
  side(LEFT, 24, L - 16, 24, Math.min(nb, H) - 24, true);
  side(RIGHT, R + 16, W - 24, 24, H - 24, false);
  return out;
}
