import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Fog,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  ShaderMaterial,
  Shape,
  ShapePath,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer
} from "three";
import {RoomEnvironment} from "three/addons/environments/RoomEnvironment.js";
import GLYPHS from "../../data/glyphs-loop";
import arrange, {NEAR, SWAY, TOOLS} from "./layout";

/* global globalThis */

// "Delivery world": the page background (r4-direction.md, part A). Extruded
// tool tiles float in the gutters beside the cards (layout.js), a kind
// cluster sits under the nav, and glass tubes carry packets along the
// pipeline: GitHub Actions -> Docker -> Argo -> cluster -> Prometheus -> Argo.
// Behind it all: a sky with a grid floor, light pools and drifting dust.
//
// The story is the committed kind run of rollouts-plugin-metric-sequential
// (README, "Worked example"), 20 s per run, the two runs alternating:
//   0-7    build, image, the Rollout update, the canary pod turns teal
//   8.5+   Prometheus reads every 2 s; the gauge shows the e-value
//   v2, same 1% errors: stays between 0.05 and 0.12, promoted (teal spreads)
//   v3, 5% errors: 1 -> 2.3 -> 1,468 at the 3rd read, aborted (the canary
//          flashes burgundy and rolls back)
// No red or green: those mean status elsewhere on the site.
//
// Runs in loop.worker.js on an OffscreenCanvas. loopHost.js forwards size,
// layout, theme, visibility, pointer and scroll; this side raycasts and
// answers with hover, drag and open messages. start() returns the handler.

const DEG = Math.PI / 180;
const FOV = 30;
const TAN = Math.tan((FOV / 2) * DEG);
const FOCUS = 900; // the camera orbits a point this far ahead
const BASE_EL = 6 * DEG; // and looks down on it by this much
const FLOOR = -430; // the grid floor's height
const RUN = 20; // seconds per run
// Pipeline legs between object ids ("cluster" is the kind cluster).
const LEGS = [
  ["githubactions", "docker"],
  ["docker", "argo"],
  ["argo", "cluster"],
  ["cluster", "prometheus"],
  ["prometheus", "argo"]
];
// Supporting links, source first (loopHost.js has their tooltip lines): thin
// tubes, each with a packet every 6 s, the five 1.2 s apart.
const LINKS = [
  ["github", "githubactions"],
  ["docker", "trivy"],
  ["helm", "argo"],
  ["terraform", "cluster"],
  ["prometheus", "grafana"]
];
const HOP = 1.1; // seconds a supporting packet travels
const READS_A = [0.12, 0.09, 0.07, 0.05]; // README: stayed in 0.05-0.12
const READS_B = [1, 2.3, 1468]; // README: 1 -> 2.3 -> 1,468, aborted
const READ_AT = [8.5, 10.5, 12.5, 14.5];
const ABORT_AT = READ_AT[2] + 1; // the verdict reaches Argo
const PROMOTE_AT = 15.6;
const SETTLE_AT = 18.2;

// Per theme. Sky: top, horizon band, ground. Glow: the band's colour,
// amount and half height in px (else 6% of the window). Grid: colour, amount,
// and every 4th line's. Pools: tint and amount, gaussian, behind the left
// column, the right column and the cluster; or with a radius in px and a
// spot (parts of the window; none: the cluster), a smoothstep disc. Dust:
// colour, opacity from-to, size and share of the specks. Tiles: albedo
// luminance of front and back tiles (see tintTiles). Links: the supporting
// tubes' colour and opacity. Packets, pods and verdicts: site tokens.
const PALETTE = {
  dark: {
    bg: "#111113",
    sky: ["#111113", "#1b1e3d", "#121326"],
    glow: ["#9eb1ff", 0.07],
    grid: ["#9eb1ff", 0.14, 0.14],
    pools: [
      ["#9eb1ff", 0.14],
      ["#0bd8b6", 0.12],
      ["#9eb1ff", 0.16]
    ],
    fog: "#16182a",
    dust: ["#c9d3ff", 0.45, 0.45, 1, 1],
    tileY: [0.315, 0.3],
    env: 0.7,
    exposure: 0.85,
    shadow: ["#000000", 0.6],
    glass: "#c9d3ff",
    glassOpacity: 0.35,
    link: ["#c9d3ff", 0.35],
    packet: "#9eb1ff",
    pod: "#9eb1ff",
    canary: "#0bd8b6",
    abort: "#a3485a",
    slab: "#2b2e35",
    node: "#3d414a",
    panel: "#1c1e23",
    text: "#eceef2",
    muted: "#9a9ea8",
    label: "#9a9ea8"
  },
  light: {
    bg: "#e9ecf4",
    sky: ["#d9e0f2", "#e9edf7", "#dfe3ec"],
    glow: ["#c1d0ff", 0.35, 40],
    grid: ["#8da4ef", 0.22, 0.35],
    pools: [
      ["#3a5bc7", 0.1, 520, 0.12, 0.06],
      ["#a3485a", 0.08, 600, 0.96, 1],
      ["#0bd8b6", 0.07, 420]
    ],
    fog: "#e9edf7",
    dust: ["#3a5bc7", 0.22, 0.35, 0.8, 0.6],
    tileY: [0.166, 0.09],
    env: 1.1,
    exposure: 1,
    shadow: ["#1c2024", 0.1],
    glass: "#5b6fc4",
    glassOpacity: 0.35,
    link: ["#8da4ef", 0.45],
    packet: "#3a5bc7",
    pod: "#3a5bc7",
    canary: "#007f6d",
    abort: "#8f3a4b",
    slab: "#d9dae2",
    node: "#f5f5f8",
    panel: "#fbfbfd",
    text: "#1c1d21",
    muted: "#60646c",
    label: "#60646c"
  }
};

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = v => {
  const x = clamp(v, 0, 1);
  return x * x * (3 - 2 * x);
};
const pulse = (t, a, d) =>
  t >= a && t < a + d ? Math.sin((Math.PI * (t - a)) / d) : 0;
// e-value on the gauge: log scale from 0.05 to 2,000.
const LOG0 = Math.log10(0.05);
const LOG1 = Math.log10(2000);
const gaugeAt = e => clamp((Math.log10(e) - LOG0) / (LOG1 - LOG0), 0, 1);
const formatE = e =>
  e === Math.round(e) ? e.toLocaleString("en-US") : String(e);

// Linear sRGB <-> OKLCH (Ottosson's OKLab), for the tile colours: each brand
// keeps its hue, inside one lightness band and under one chroma cap.
function toOklch({r, g, b}) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    Math.hypot(A, B),
    Math.atan2(B, A)
  ];
}
// Out of the sRGB gamut, the chroma drops until it fits (the hue stays).
function setOklch(color, L, C, h) {
  for (let c = C; ; c = Math.max(0, c - 0.005)) {
    const A = c * Math.cos(h);
    const B = c * Math.sin(h);
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    color.setRGB(
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
    );
    const {r, g, b} = color;
    if (c === 0 || (Math.min(r, g, b) >= 0 && Math.max(r, g, b) <= 1)) {
      return color.setRGB(clamp(r, 0, 1), clamp(g, 0, 1), clamp(b, 0, 1));
    }
  }
}
const luminance = ({r, g, b}) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

// The sky: page colour at the top to the horizon band, then the ground; a
// grid floor fading out at the band; a glow along it; light pools. Drawn
// first, over the whole viewport, in output colours (no tone mapping).
const SKY_VERTEX = `
varying vec2 vUv;
varying vec3 vDir;
void main() {
  vUv = uv;
  vec4 p = inverse(projectionMatrix) * vec4(position.xy, 1.0, 1.0);
  vDir = (inverse(viewMatrix) * vec4(p.xyz / p.w, 0.0)).xyz;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}`;
const SKY_FRAGMENT = `
uniform vec2 uSize;
uniform float uHorizonY;
uniform vec3 uSky[3];
uniform vec4 uGlow;
uniform vec4 uGrid;
uniform vec4 uPool[3];
uniform vec3 uTint[3];
uniform vec3 uMore; // band half height, 4th-line amount, disc pools (0/1)
varying vec2 vUv;
varying vec3 vDir;
float lines(vec2 g) {
  vec2 a = abs(fract(g + 0.5) - 0.5) / max(fwidth(g), 1e-4);
  return 1.0 - min(min(a.x, a.y), 1.0);
}
void main() {
  vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  float k = smoothstep(0.0, uHorizonY, px.y);
  vec3 c = mix(uSky[0], uSky[1], k * k);
  c = mix(c, uSky[2], smoothstep(uHorizonY, uSize.y * 1.2, px.y));
  vec3 d = normalize(vDir);
  float t = (${FLOOR}.0 - cameraPosition.y) / min(d.y, -1e-4);
  vec2 g = (cameraPosition.xz + d.xz * t) / 120.0;
  float line = max(uGrid.a * lines(g), uMore.y * lines(g * 0.25));
  c = mix(c, uGrid.rgb, line * (1.0 - smoothstep(900.0, 2600.0, t)));
  float h = (px.y - uHorizonY) / uMore.x;
  c = mix(c, uGlow.rgb, uGlow.a * exp(-h * h));
  for (int i = 0; i < 3; i++) {
    vec2 q = (px - uPool[i].xy) / uPool[i].z;
    float f = mix(exp(-2.0 * dot(q, q)), 1.0 - smoothstep(0.0, 1.0, length(q)), uMore.z);
    c = mix(c, uTint[i], uPool[i].w * f);
  }
  gl_FragColor = vec4(c, 1.0);
}`;

// Each setup step runs in its own task (workers have no idle callback).
const idle = () => new Promise(resolve => setTimeout(resolve));

function tileShape(size, r) {
  const h = size / 2;
  const s = new Shape();
  s.moveTo(-h + r, -h);
  s.lineTo(h - r, -h);
  s.quadraticCurveTo(h, -h, h, -h + r);
  s.lineTo(h, h - r);
  s.quadraticCurveTo(h, h, h - r, h);
  s.lineTo(-h + r, h);
  s.quadraticCurveTo(-h, h, -h, h - r);
  s.lineTo(-h, -h + r);
  s.quadraticCurveTo(-h, -h, -h + r, -h);
  return s;
}

// SVG path data (M L H V C S Q T A Z, absolute or relative) to three shapes.
// ponytail: tokenises numbers by regex, which needs separated arc flags;
// glyphs-loop.js is written that way. SVGLoader would cost 8.6 KB gzipped.
function pathShapes(d) {
  const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g);
  const path = new ShapePath();
  let i = 0;
  let cmd = "";
  let prev = "";
  let x = 0;
  let y = 0;
  let startX = 0;
  let startY = 0;
  let cx = 0; // last control point, for S and T
  let cy = 0;
  const n = () => +tokens[i++];
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase();
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;
    const type = cmd.toUpperCase();
    if (type === "M") {
      x = ox + n();
      y = oy + n();
      path.moveTo(x, y);
      startX = x;
      startY = y;
      cmd = rel ? "l" : "L"; // further pairs are lines
    } else if (type === "L") {
      x = ox + n();
      y = oy + n();
      path.lineTo(x, y);
    } else if (type === "H") {
      x = ox + n();
      path.lineTo(x, y);
    } else if (type === "V") {
      y = oy + n();
      path.lineTo(x, y);
    } else if (type === "C" || type === "S") {
      const smooth = type === "S";
      const x1 = smooth ? (/[CS]/i.test(prev) ? 2 * x - cx : x) : ox + n();
      const y1 = smooth ? (/[CS]/i.test(prev) ? 2 * y - cy : y) : oy + n();
      cx = ox + n();
      cy = oy + n();
      x = ox + n();
      y = oy + n();
      path.bezierCurveTo(x1, y1, cx, cy, x, y);
    } else if (type === "Q" || type === "T") {
      if (type === "T") {
        cx = /[QT]/i.test(prev) ? 2 * x - cx : x;
        cy = /[QT]/i.test(prev) ? 2 * y - cy : y;
      } else {
        cx = ox + n();
        cy = oy + n();
      }
      x = ox + n();
      y = oy + n();
      path.quadraticCurveTo(cx, cy, x, y);
    } else if (type === "A") {
      const [rx, ry, rot, large, sweep] = [n(), n(), n(), n(), n()];
      const ex = ox + n();
      const ey = oy + n();
      arc(path, x, y, rx, ry, rot, large, sweep, ex, ey);
      x = ex;
      y = ey;
    } else if (type === "Z") {
      x = startX;
      y = startY;
    } else {
      break;
    }
    prev = cmd;
  }
  return path.toShapes(true);
}

const angleBetween = (ux, uy, vx, vy) => {
  const cos = (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy));
  const a = Math.acos(Math.max(-1, Math.min(1, cos)));
  return ux * vy - uy * vx < 0 ? -a : a;
};

// SVG endpoint arc to three's centre form (as SVGLoader does).
function arc(path, x1, y1, rx, ry, rotation, large, sweep, x2, y2) {
  if (x1 === x2 && y1 === y2) return; // SVG: no arc (rounding makes some)
  if (!rx || !ry) {
    path.lineTo(x2, y2);
    return;
  }
  const phi = (rotation * Math.PI) / 180;
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const x1p = cos * dx + sin * dy;
  const y1p = -sin * dx + cos * dy;
  let rxa = Math.abs(rx);
  let rya = Math.abs(ry);
  const scale = (x1p * x1p) / (rxa * rxa) + (y1p * y1p) / (rya * rya);
  if (scale > 1) {
    rxa *= Math.sqrt(scale);
    rya *= Math.sqrt(scale);
  }
  const den = rxa * rxa * y1p * y1p + rya * rya * x1p * x1p;
  let q = Math.sqrt(Math.max(0, (rxa * rxa * rya * rya - den) / den));
  if (large === sweep) q = -q;
  const cxp = (q * rxa * y1p) / rya;
  const cyp = (-q * rya * x1p) / rxa;
  const ux = (x1p - cxp) / rxa;
  const uy = (y1p - cyp) / rya;
  const theta = angleBetween(1, 0, ux, uy);
  const delta =
    angleBetween(ux, uy, (-x1p - cxp) / rxa, (-y1p - cyp) / rya) %
    (2 * Math.PI);
  path.currentPath.absellipse(
    cos * cxp - sin * cyp + (x1 + x2) / 2,
    sin * cxp + cos * cyp + (y1 + y2) / 2,
    rxa,
    rya,
    theta,
    theta + delta,
    !sweep,
    phi
  );
}

// A rounded square extruded and bevelled, centred on z.
function squareSlab(size, radius, depth, bevel, segments) {
  const geometry = new ExtrudeGeometry(tileShape(size, radius), {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: segments,
    curveSegments: 8
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

// SVG y runs down: mirror, then put the triangle winding back.
function mirrorY(geometry) {
  geometry.scale(1, -1, 1);
  for (const name of ["position", "normal"]) {
    const a = geometry.attributes[name].array;
    for (let i = 0; i < a.length; i += 9) {
      for (let k = 0; k < 3; k++) {
        const swap = a[i + 3 + k];
        a[i + 3 + k] = a[i + 6 + k];
        a[i + 6 + k] = swap;
      }
    }
  }
}

// Geometries into one (one draw call), each part with an optional flat
// vertex colour.
function merge(parts) {
  const flat = parts.map(({geometry}) =>
    geometry.index ? geometry.toNonIndexed() : geometry
  );
  const count = flat.reduce((n, g) => n + g.attributes.position.count, 0);
  const position = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  let at = 0;
  flat.forEach((g, i) => {
    const n = g.attributes.position.count;
    position.set(g.attributes.position.array, at * 3);
    normal.set(g.attributes.normal.array, at * 3);
    const c = parts[i].color;
    if (c) for (let k = 0; k < n; k++) color.set([c.r, c.g, c.b], (at + k) * 3);
    at += n;
    g.dispose();
    parts[i].geometry.dispose();
  });
  const merged = new BufferGeometry();
  merged.setAttribute("position", new Float32BufferAttribute(position, 3));
  merged.setAttribute("normal", new Float32BufferAttribute(normal, 3));
  if (parts[0].color) {
    merged.setAttribute("color", new Float32BufferAttribute(color, 3));
  }
  merged.computeBoundingSphere();
  return merged;
}

// A brand tile with the logo extruded about 3 units out of its face.
function toolGeometry(slug) {
  const tile = squareSlab(52, 13, 8, 2.2, 4); // faces at z = +-6.2
  const glyph = new ExtrudeGeometry(pathShapes(GLYPHS[slug].path), {
    depth: 2.6,
    bevelEnabled: true,
    bevelThickness: 0.35,
    bevelSize: 0.25,
    bevelSegments: 1,
    curveSegments: 6
  });
  glyph.translate(-12, -12, 0);
  glyph.scale(1.3, 1.3, 1);
  mirrorY(glyph);
  glyph.translate(0, 0, 6.2);
  const tileVertices = tile.attributes.position.count;
  const geometry = merge([{geometry: tile}, {geometry: glyph}]);
  geometry.addGroup(0, tileVertices, 0); // tile material
  geometry.addGroup(tileVertices, Infinity, 1); // glyph material
  return geometry;
}

// White radial gradient on transparent; materials tint it.
function radialTexture(size, stops) {
  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext("2d");
  const h = size / 2;
  const g = ctx.createRadialGradient(h, h, 0, h, h, h);
  stops.forEach(([at, alpha]) =>
    g.addColorStop(at, `rgba(255,255,255,${alpha})`)
  );
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

// Workers don't see the page's fonts, so Geist Mono is loaded here (from the
// HTTP cache, as index.html declares it); without it, any monospace.
async function loadFont() {
  try {
    const face = new FontFace(
      "Geist Mono",
      'url("/fonts/geist-mono-latin-var.woff2")',
      {weight: "100 900"}
    );
    globalThis.fonts.add(await face.load());
  } catch (error) {
    // the fallback font will do
  }
}
const MONO = '"Geist Mono", ui-monospace, monospace';

function labelTexture(text) {
  const canvas = new OffscreenCanvas(128, 32);
  const ctx = canvas.getContext("2d");
  ctx.font = `600 22px ${MONO}`;
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 4, 17);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

// The gauge face: a 240-degree log dial with the abort zone from 20 up; the
// run (then its verdict) on top; under the dial, clear of the needle, the
// e-value and its label. Sized to read at about 70 px. The needle is a
// separate mesh.
const DIAL_Y = 118;
const FACE = 66; // world units, on a 70-unit panel
function drawGauge(ctx, {e, top, tone, theme}) {
  const angle = v => (150 + 240 * v) * DEG;
  const cx = 128;
  const cy = DIAL_Y;
  const r = 74;
  ctx.clearRect(0, 0, 256, 256);
  ctx.lineCap = "round";
  ctx.lineWidth = 14;
  ctx.strokeStyle = `${theme.muted}55`;
  ctx.beginPath();
  ctx.arc(cx, cy, r, angle(0), angle(1));
  ctx.stroke();
  ctx.strokeStyle = theme.abort;
  ctx.beginPath();
  ctx.arc(cx, cy, r, angle(gaugeAt(20)), angle(1));
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = tone;
  ctx.font = `700 26px ${MONO}`;
  ctx.fillText(top, cx, 26);
  ctx.fillStyle = theme.text;
  ctx.font = `700 56px ${MONO}`;
  ctx.fillText(formatE(e), cx, 206);
  ctx.fillStyle = theme.muted;
  ctx.font = `600 40px ${MONO}`; // 9 px or more at the smallest gauge
  ctx.fillText("e-value", cx, 250);
}

export default function start(
  {canvas, width, height, dpr, dark, hidden, paused, layout},
  gl
) {
  let W = width;
  let H = height;
  let ratio = dpr;
  let given = layout; // card edges, measured by the host
  let theme = dark ? PALETTE.dark : PALETTE.light;
  let dead = false;
  let running = false; // set once the first frame is drawn
  let frozen = false;
  let idleStopped = false;
  let isHidden = hidden;
  let isPaused = paused;
  let raf = 0;
  let lastRender = 0;
  let lastTick = 0;
  let time = 0; // seconds of story played
  let lastInput = performance.now();
  let slow = 0; // times the frame rate fell short
  let windowStart = 0;
  let windowFrames = 0;

  // Ours runs before three's own listener, which would log. The host ends
  // the worker and the poster comes back.
  canvas.addEventListener("webglcontextlost", event => {
    event.stopImmediatePropagation();
    fail();
  });
  // ponytail: nothing is disposed; the host's worker.terminate() frees it all.
  const renderer = new WebGLRenderer({canvas, context: gl, antialias: true});
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  // Back layers fade about 40% into the page colour.
  scene.fog = new Fog(0x000000, 0.6 * FOCUS, 1.4 * FOCUS);
  const camera = new PerspectiveCamera(FOV, 1, 10, 9000);
  // The camera at rest: everything is placed through it.
  const base = new PerspectiveCamera(FOV, 1, 10, 9000);
  base.position.set(0, FOCUS * Math.sin(BASE_EL), FOCUS * Math.cos(BASE_EL));
  base.lookAt(0, 0, 0);
  // One rig for both themes: a warm-neutral key and the room's fill.
  const key = new DirectionalLight(0xfff4e8, 1.2);
  // High enough that no tile face mirrors it into the camera (no washed-out
  // faces), and every tile faces the same way, so all are lit alike.
  key.position.set(-0.25, 1.2, 1);
  scene.add(key);

  // Farthest: the sky, the grid floor and the light pools (one draw).
  const pools = [new Vector4(), new Vector4(), new Vector4()];
  const sky = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms: {
        uSize: {value: new Vector2()},
        uHorizonY: {value: 0},
        uSky: {value: [new Color(), new Color(), new Color()]},
        uGlow: {value: new Vector4()},
        uGrid: {value: new Vector4()},
        uPool: {value: pools},
        uTint: {value: [new Color(), new Color(), new Color()]},
        uMore: {value: new Vector3()}
      },
      vertexShader: SKY_VERTEX,
      fragmentShader: SKY_FRAGMENT,
      depthTest: false,
      depthWrite: false
    })
  );
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  scene.add(sky);
  const skyU = sky.material.uniforms;

  const physical = params =>
    new MeshPhysicalMaterial({
      roughness: 0.35,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.15,
      ...params
    });
  const faceCanvas = new OffscreenCanvas(256, 256);
  const faceCtx = faceCanvas.getContext("2d");
  const faceTexture = new CanvasTexture(faceCanvas);
  faceTexture.colorSpace = SRGBColorSpace;
  const mat = {
    glass: physical({transparent: true, depthWrite: false, roughness: 0.06}),
    slab: physical({roughness: 0.5}),
    node: physical({roughness: 0.45}),
    pods: physical({roughness: 0.3}),
    panel: physical({roughness: 0.4}),
    glyph: physical({
      metalness: 0.15,
      emissive: 0xffffff,
      emissiveIntensity: 0.25,
      // Logos stay pure white, also on the fogged back tiles.
      toneMapped: false,
      fog: false
    }),
    ink: physical({
      color: 0x1c2024, // the dark glyph on yellow tiles
      metalness: 0.15,
      toneMapped: false,
      fog: false
    }),
    label: new MeshBasicMaterial({transparent: true, toneMapped: false}),
    // The dial stays sharp: no fog on its face.
    face: new MeshBasicMaterial({
      map: faceTexture,
      transparent: true,
      toneMapped: false,
      fog: false
    }),
    needle: new MeshBasicMaterial({toneMapped: false, fog: false}),
    packet: new MeshBasicMaterial({toneMapped: false}),
    shadow: new MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      depthWrite: false,
      map: radialTexture(64, [
        [0, 1],
        [0.45, 0.5],
        [1, 0]
      ])
    }),
    glow: new PointsMaterial({
      size: 80,
      map: radialTexture(64, [
        [0, 1],
        [0.25, 0.45],
        [1, 0]
      ]),
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      toneMapped: false,
      fog: false // fog would add the page colour
    })
  };
  mat.dust = new PointsMaterial({
    size: 5, // about 2.5 px at the focus
    map: mat.glow.map,
    vertexColors: true, // white, with each speck's opacity
    transparent: true,
    depthWrite: false,
    toneMapped: false
  });
  // Supporting tubes: one mesh, each link's opacity in its vertices' alpha.
  mat.link = physical({
    transparent: true,
    depthWrite: false,
    roughness: 0.06,
    vertexColors: true
  });

  // Mid: the tool objects, and the gauge beside Prometheus. Each has a
  // group (placed, facing the camera) and a body (idle yaw, pulses).
  const objects = {};
  const pickable = [];
  const placeholder = new BoxGeometry(1, 1, 1);
  TOOLS.forEach((id, i) => {
    const group = new Group();
    const tile = physical({
      metalness: 0.15,
      // A softer coat: the room's lights glint on the bevels without
      // washing a whole face out (which would sink the glyph contrast).
      clearcoat: 0.4,
      clearcoatRoughness: 0.25,
      sheen: 0.001, // the hover rim; never 0, so no shader switch
      sheenColor: 0xffffff,
      sheenRoughness: 0.35
    });
    const body = new Mesh(placeholder, [tile, mat.glyph]);
    body.userData = {id, group};
    group.add(body);
    scene.add(group);
    pickable.push(body);
    objects[id] = {
      group,
      body,
      tile,
      phase: i * 1.9,
      period: 7 + (i % 3) * 1.7
    };
  });
  const panel = new Mesh(squareSlab(70, 14, 5, 1.5, 3), mat.panel);
  panel.userData.id = "gauge";
  const face = new Mesh(new PlaneGeometry(FACE, FACE), mat.face);
  face.position.z = 4.3;
  const needleGeometry = new BoxGeometry(3, 18, 1.2);
  needleGeometry.translate(0, 6, 0);
  const needle = new Mesh(needleGeometry, mat.needle);
  needle.position.set(0, FACE / 2 - (DIAL_Y / 256) * FACE, 5.2); // dial centre
  const gaugeBody = new Group();
  gaugeBody.add(panel, face, needle);
  const gaugeGroup = new Group();
  gaugeGroup.add(gaugeBody);
  scene.add(gaugeGroup);
  pickable.push(panel);
  panel.userData.group = gaugeGroup;
  objects.gauge = {group: gaugeGroup, body: gaugeBody, phase: 4, period: 9};
  const SHADOWED = [...TOOLS, "gauge"];
  const shadows = new InstancedMesh(
    new PlaneGeometry(1, 1),
    mat.shadow,
    SHADOWED.length
  );
  scene.add(shadows);

  // Near: the kind cluster, a slab with 3 x 3 nodes, 4 slots a node and 27
  // pods, tilted toward the camera. `spin` takes the drag.
  const cluster = new Group();
  const tilt = new Group();
  tilt.rotation.x = 0.5;
  const spin = new Group();
  cluster.add(tilt);
  tilt.add(spin);
  scene.add(cluster);
  const slabGeometry = squareSlab(136, 16, 10, 2.5, 3);
  slabGeometry.rotateX(-Math.PI / 2);
  slabGeometry.translate(0, -7.5, 0); // top at 0
  const slab = new Mesh(slabGeometry, mat.slab);
  const nodeGeometry = squareSlab(34, 7, 6, 1.5, 2);
  nodeGeometry.rotateX(-Math.PI / 2);
  nodeGeometry.translate(0, 4.5, 0); // on the slab, top at 9
  const nodes = new InstancedMesh(nodeGeometry, mat.node, 9);
  const pods = new InstancedMesh(new BoxGeometry(9, 9, 9), mat.pods, 27);
  const label = new Mesh(new PlaneGeometry(44, 11), mat.label);
  label.position.set(-30, -3.8, 70.7);
  const clusterShadow = new Mesh(new PlaneGeometry(1, 1), mat.shadow);
  clusterShadow.rotation.x = -Math.PI / 2;
  clusterShadow.position.y = -16;
  clusterShadow.scale.setScalar(240);
  spin.add(slab, nodes, pods, label, clusterShadow);
  // Instances move every frame; a cached bounding sphere would cull them.
  shadows.frustumCulled = nodes.frustumCulled = pods.frustumCulled = false;
  slab.userData.id = nodes.userData.id = "cluster";
  pods.userData.id = "pod";
  [slab, nodes, pods].forEach(mesh => (mesh.userData.group = cluster));
  pickable.push(slab, nodes, pods);
  const dummy = new Object3D();
  const slots = [];
  [-44, 0, 44].forEach(x =>
    [-44, 0, 44].forEach(z => {
      dummy.position.set(x, 0, z);
      dummy.updateMatrix();
      nodes.setMatrixAt(slots.length / 4, dummy.matrix);
      [
        [-8.2, -8.2],
        [8.2, -8.2],
        [-8.2, 8.2],
        [8.2, 8.2]
      ].forEach(([dx, dz]) => slots.push(new Vector3(x + dx, 13.5, z + dz)));
    })
  );
  // Pods fill 3 slots a node; the 4th is where a failed pod comes back.
  const podSlot = Array.from(
    {length: 27},
    (_, i) => Math.floor(i / 3) * 4 + (i % 3)
  );
  // The canary: the front node's front pod (the spin turns the slab 45 deg).
  const CANARY = podSlot.findIndex(s => slots[s].x < -40 && slots[s].z > 50);
  for (let i = 0; i < 27; i++) pods.setColorAt(i, new Color());

  // The pipeline: glass tubes (rebuilt with the layout), packets, glows.
  const tubes = new Mesh(new BufferGeometry(), mat.glass);
  scene.add(tubes);
  let curves = [];
  const packets = new InstancedMesh(
    new IcosahedronGeometry(1, 1),
    mat.packet,
    4
  );
  for (let i = 0; i < 4; i++) packets.setColorAt(i, new Color());
  packets.frustumCulled = false;
  scene.add(packets);
  const links = new Mesh(new BufferGeometry(), mat.link);
  const sparks = new InstancedMesh(packets.geometry, mat.packet, 2);
  for (let i = 0; i < 2; i++) sparks.setColorAt(i, new Color());
  sparks.frustumCulled = false;
  scene.add(links, sparks);
  let shown = []; // [link index, curve, first vertex, vertex count]
  const linkO = LINKS.map(() => 0); // eased opacities
  const fired = LINKS.map(() => -9); // when a hover sent a packet
  const GLOWS = 6; // 0-3 packets, 4 the canary, 5 a failing pod
  const glowGeometry = new BufferGeometry();
  glowGeometry.setAttribute(
    "position",
    new Float32BufferAttribute(new Float32Array(GLOWS * 3), 3)
  );
  glowGeometry.setAttribute(
    "color",
    new Float32BufferAttribute(new Float32Array(GLOWS * 3), 3)
  );
  const glows = new Points(glowGeometry, mat.glow);
  glows.frustumCulled = false;
  scene.add(glows);

  // Dust: specks drifting up through the depth, fogged with distance. Each
  // is [x, y] as parts of the window, a depth and a speed (window heights
  // a second).
  const dust = Array.from({length: 300}, () => [
    Math.random(),
    Math.random() * 1.1 - 0.05,
    560 + Math.random() * 640,
    0.006 + Math.random() * 0.012,
    Math.random() // where its opacity sits in the theme's range
  ]);
  const dustGeometry = new BufferGeometry();
  dustGeometry.setAttribute(
    "position",
    new Float32BufferAttribute(new Float32Array(dust.length * 3), 3)
  );
  dustGeometry.setAttribute(
    "color",
    new Float32BufferAttribute(new Float32Array(dust.length * 4).fill(1), 4)
  );
  const dustPoints = new Points(dustGeometry, mat.dust);
  dustPoints.frustumCulled = false;
  scene.add(dustPoints);

  // Layout: anchors in CSS px (the free space around the cards), each with
  // a depth and an on-screen size.
  const fwd = new Vector3();
  const right = new Vector3();
  const up = new Vector3();
  const ppu = depth => H / (2 * depth * TAN); // CSS px per world unit
  const place = (sx, sy, depth, target = new Vector3()) =>
    target
      .copy(base.position)
      .addScaledVector(fwd, depth)
      .addScaledVector(right, ((sx / W) * 2 - 1) * depth * TAN * (W / H))
      .addScaledVector(up, (1 - (sy / H) * 2) * depth * TAN);
  // Card edges (measured by the host, else a guess) for layout.js.
  let edges = null;
  function anchors() {
    const g = given || {};
    const L = g.L > 0 ? g.L : Math.max(24, (W - 1200) / 2 + 24);
    edges = {
      W,
      H,
      L,
      R: g.R > L ? g.R : W - L,
      nr: g.nr > L ? g.nr : L + 216, // the nav's right edge
      nb: g.nb > 0 ? g.nb : 640 // and its bottom
    };
    return arrange(edges);
  }
  let tubeRadius = 1;
  let wide = true; // tiles in the gutters (else the rail layout)
  let clusterPx = 300;
  let packetRadius = 2;
  const endOf = id => (id === "cluster" ? cluster.position : objects[id].home);
  function layoutScene() {
    base.aspect = camera.aspect = W / H;
    base.updateProjectionMatrix();
    camera.updateProjectionMatrix();
    base.updateMatrixWorld();
    base.getWorldDirection(fwd);
    right.setFromMatrixColumn(base.matrixWorld, 0);
    up.setFromMatrixColumn(base.matrixWorld, 1);
    const a = anchors();
    wide = a.mode === "full";
    skyU.uSize.value.set(W, H);
    SHADOWED.forEach(id => {
      const o = objects[id];
      o.group.visible = Boolean(a[id]);
      if (!a[id]) return;
      const [sx, sy, depth, px] = a[id];
      o.px = px;
      o.home = place(sx, sy, depth);
      o.unit = 1 / ppu(depth); // world units per CSS px
      o.size = px * o.unit;
      o.group.position.copy(o.home);
      o.group.scale.setScalar(o.size / (id === "gauge" ? 73 : 56));
      o.group.quaternion.copy(base.quaternion); // facing the viewer
      o.back = depth > NEAR;
      // Turned a little toward the page centre, so the bevels show.
      o.yaw = (sx < W / 2 ? 1 : -1) * 16 * DEG;
    });
    // A window too short for the cluster gets none (and no tubes).
    cluster.visible = Boolean(a.cluster);
    if (a.cluster) {
      const [cx, cy, depth, px] = a.cluster;
      clusterPx = px;
      cluster.position.copy(place(cx, cy, depth));
      cluster.scale.setScalar(px / (196 * ppu(depth)));
      const toCamera = base.position.clone().sub(cluster.position);
      cluster.rotation.set(0, Math.atan2(toCamera.x, toCamera.z), 0);
    }
    tintTiles();
    tubeRadius = 2 / ppu(850);
    packetRadius = 3.5 / ppu(850);
    links.visible = tubes.visible = wide && cluster.visible;
    shown = [];
    if (!tubes.visible) {
      curves = [];
      return;
    }
    // Legs bow away from the camera; those that cross the page dive behind
    // the cards.
    const leg = ([from, to]) => {
      const p0 = endOf(from).clone();
      const p3 = endOf(to).clone();
      const cross = Math.sign(p0.x) !== Math.sign(p3.x);
      const bow = (k, d) =>
        p0
          .clone()
          .lerp(p3, k)
          .addScaledVector(fwd, d)
          .addScaledVector(up, cross ? -90 : 0);
      return new CatmullRomCurve3([
        p0,
        bow(0.3, cross ? 380 : 90),
        bow(0.7, cross ? 380 : 90),
        p3
      ]);
    };
    curves = LEGS.map(leg);
    tubes.geometry.dispose();
    tubes.geometry = merge(
      curves.map(curve => ({
        geometry: new TubeGeometry(curve, 72, tubeRadius, 8, false)
      }))
    );
    // Supporting links where both ends are shown, 0.45 of the main tubes.
    let at = 0;
    const parts = [];
    LINKS.forEach((pair, i) => {
      if (!pair.every(id => id === "cluster" || objects[id].group.visible))
        return;
      const curve = leg(pair);
      const geometry = new TubeGeometry(curve, 48, tubeRadius * 0.45, 6, false);
      shown.push([i, curve, at, geometry.index.count]);
      at += geometry.index.count;
      parts.push({geometry});
    });
    links.geometry.dispose();
    links.geometry = parts.length ? merge(parts) : new BufferGeometry();
    links.geometry.setAttribute(
      "color",
      new Float32BufferAttribute(new Float32Array(at * 4).fill(1), 4)
    );
    linkO.fill(-1); // write the opacities on the next frame
  }

  // Tiles: each brand's hue, chroma 0.14 at most, at one albedo luminance
  // per theme and layer, so the rendered faces land near OKLCH L 0.62 with
  // the white glyphs at 3:1 or more. Back tiles allow for the fog (in light,
  // it lightens them). Yellows (brand lighter than L 0.75: Linux) keep their
  // own face and get a dark glyph. Reds keep the brand hue at HSL saturation
  // 0.55-0.7 and are only darkened: lifted to the band, they turn pink.
  function tintTiles() {
    TOOLS.forEach(id => {
      const o = objects[id];
      const c = o.tile.color.set(GLYPHS[id].hex);
      const [L, chroma, h] = toOklch(c);
      o.body.material[1] = L > 0.75 ? mat.ink : mat.glyph;
      if (L > 0.75) return;
      const y = theme.tileY[o.back ? 1 : 0];
      let l = 0.9;
      if (chroma > 0.1 && h > 0 && h < 33 * DEG) {
        c.getHSL(hsl, SRGBColorSpace);
        const s = clamp(hsl.s, 0.55, 0.7);
        l = hsl.l;
        do c.setHSL(hsl.h, s, l, SRGBColorSpace);
        while (luminance(c) > y && (l -= 0.005) > 0.1);
        return;
      }
      do setOklch(c, l, Math.min(chroma, 0.14), h);
      while (luminance(c) > y && (l -= 0.005) > 0.2);
    });
  }

  // Shader uniforms take output (sRGB) values.
  const out = (target, hex) => target.copy(tmp.set(hex).convertLinearToSRGB());
  function paint() {
    const t = theme;
    renderer.setClearColor(t.bg, 1);
    scene.fog.color.set(t.fog);
    scene.environmentIntensity = t.env;
    renderer.toneMappingExposure = t.exposure;
    t.sky.forEach((hex, i) => out(skyU.uSky.value[i], hex));
    [skyU.uGlow, skyU.uGrid].forEach((u, i) => {
      const [hex, amount] = i ? t.grid : t.glow;
      u.value.set(...out(tmp2, hex).toArray(), amount);
    });
    t.pools.forEach(([hex, amount], i) => {
      out(skyU.uTint.value[i], hex);
      pools[i].w = amount;
    });
    skyU.uMore.value.set(0, t.grid[2], t.pools[0][2] ? 1 : 0);
    const [speck, lo, hi, size, share] = t.dust;
    mat.dust.color.set(speck);
    mat.dust.size = 5 * size;
    const alpha = dustGeometry.attributes.color;
    dust.forEach((p, i) => alpha.setW(i, lo + p[4] * (hi - lo)));
    alpha.needsUpdate = true;
    dustGeometry.setDrawRange(0, Math.round(dust.length * share));
    mat.shadow.color.set(t.shadow[0]);
    mat.shadow.opacity = t.shadow[1];
    mat.glass.color.set(t.glass);
    mat.glass.opacity = t.glassOpacity;
    mat.link.color.set(t.link[0]);
    linkO.fill(-1);
    mat.slab.color.set(t.slab);
    mat.node.color.set(t.node);
    mat.panel.color.set(t.panel);
    mat.label.color.set(t.label);
    mat.needle.color.set(t.text);
    tintTiles();
    faceKey = ""; // redraw the gauge face
  }

  // Interaction state.
  const raycaster = new Raycaster();
  const ndc = new Vector2();
  const pointer = {x: 0, y: 0, bg: false, seen: false};
  const look = {x: 0, y: 0}; // eased parallax, -1..1
  let scrollAim = 0;
  let scrollNow = 0;
  let hot = null; // hovered id ("pod" for a pod)
  let hotPod = -1;
  let tipAt = [0, 0];
  let drag = null;
  let dragMoved = false;
  let spinAngle = 0;
  let spinVel = 0;
  let failing = null; // {pod, t0, to, moved}
  let ranks = null;
  let ranksRun = -1;
  let faceKey = "";
  let needleAt = gaugeAt(1);
  const kick = {}; // click pulses, decaying

  function pick(x, y) {
    ndc.set((x / W) * 2 - 1, 1 - (y / H) * 2);
    raycaster.setFromCamera(ndc, camera);
    const shown = pickable.filter(mesh => mesh.userData.group.visible);
    const hit = raycaster.intersectObjects(shown, false)[0];
    return hit ? {id: hit.object.userData.id, pod: hit.instanceId} : null;
  }

  const tmp = new Color();
  const tmp2 = new Color();
  const hsl = {};
  const v3 = new Vector3();
  const glowAt = (i, position, color, strength) => {
    glowGeometry.attributes.position.setXYZ(
      i,
      position.x,
      position.y,
      position.z
    );
    tmp2.set(color).multiplyScalar(strength);
    glowGeometry.attributes.color.setXYZ(i, tmp2.r, tmp2.g, tmp2.b);
  };
  const screenOf = position => {
    v3.copy(position).project(camera);
    return [((v3.x + 1) / 2) * W, ((1 - v3.y) / 2) * H];
  };

  function update(dt) {
    const t = time % RUN;
    const run = Math.floor(time / RUN);
    const runB = run % 2 === 1;
    const reads = runB ? READS_B : READS_A;
    const k = 1 - Math.exp(-dt * 4);

    // Camera: parallax toward the pointer while it is over the background
    // (back to rest within about 600 ms), sized so the front tiles move
    // SWAY px at most and the layers behind them less; tilt with the scroll
    // (6 deg over the page).
    const aim = pointer.bg && !isPaused;
    const settle = 1 - Math.exp(-dt * 5);
    look.x += ((aim ? pointer.x : 0) - look.x) * settle;
    look.y += ((aim ? pointer.y : 0) - look.y) * settle;
    scrollNow += (scrollAim - scrollNow) * k;
    const swing = SWAY / ((H / (2 * TAN)) * ((FOCUS - NEAR) / NEAR));
    const yaw = look.x * swing;
    const el = BASE_EL - look.y * swing + scrollNow * 6 * DEG;
    const r = FOCUS;
    camera.position.set(
      r * Math.sin(yaw) * Math.cos(el),
      r * Math.sin(el),
      r * Math.cos(yaw) * Math.cos(el)
    );
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    // Sky: the horizon band where the grid fades out; the pools behind the
    // two columns and the cluster, drifting on about a minute's cycle.
    const {L, R, nb} = edges;
    skyU.uHorizonY.value = screenOf(
      v3.set(camera.position.x, FLOOR, camera.position.z - 2350)
    )[1];
    skyU.uMore.value.x = theme.glow[2] || 0.06 * H;
    const drift = (i, x, y, radius) =>
      pools[i].set(
        x + Math.sin(time * 0.105 + i * 2.1) * W * 0.03,
        y + Math.cos(time * 0.084 + i * 1.3) * H * 0.04,
        radius,
        pools[i].w
      );
    const [p0, p1, p2] = theme.pools;
    if (p0[2]) {
      drift(0, p0[3] * W, p0[4] * H, p0[2]);
      drift(1, p1[3] * W, p1[4] * H, p1[2]);
      drift(2, ...screenOf(cluster.position), p2[2]);
    } else {
      drift(0, L / 2, Math.min(nb, H) * 0.45, H * 0.42);
      drift(1, (R + W) / 2, H * 0.5, H * 0.42);
      drift(2, ...screenOf(cluster.position), H * 0.35);
    }

    // Dust rises and wraps round.
    const specks = dustGeometry.attributes.position;
    dust.forEach((p, i) => {
      p[1] -= p[3] * dt;
      if (p[1] < -0.05) p[1] += 1.1;
      place(p[0] * W, p[1] * H, p[2], v3);
      specks.setXYZ(i, v3.x, v3.y, v3.z);
    });
    specks.needsUpdate = true;

    // Story beats as pulses (0..1).
    const verdicts = reads.map((_, i) => pulse(t, READ_AT[i] + 1, 0.4));
    const beat = {
      githubactions: pulse(t, 0, 0.6),
      docker: pulse(t, 2.4, 0.5),
      argo: Math.max(...verdicts),
      kubernetes: pulse(t, 6.8, 0.5),
      prometheus: Math.max(...reads.map((_, i) => pulse(t, READ_AT[i], 0.4)))
    };
    beat.gauge = beat.prometheus;
    SHADOWED.forEach((id, i) => {
      const o = objects[id];
      if (!o.group.visible) {
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        shadows.setMatrixAt(i, dummy.matrix);
        return;
      }
      kick[id] = (kick[id] || 0) * (1 - k);
      o.hover =
        (o.hover || 0) +
        ((hot === id ? 1 : 0) - (o.hover || 0)) * Math.min(1, k * 2);
      const h = o.hover;
      const bob = Math.sin((time / o.period) * 2 * Math.PI + o.phase) * 4;
      o.group.position.copy(o.home);
      o.group.position.y += (bob + h * 8) * o.unit;
      const idleYaw =
        id === "gauge"
          ? 0
          : Math.sin((time / (o.period * 1.6)) * 2 * Math.PI + o.phase) *
            12 *
            DEG;
      o.body.rotation.y = (o.yaw + idleYaw) * (1 - h);
      // Argo turns once for the Rollout update.
      if (id === "argo") o.body.rotation.y += 2 * Math.PI * ease(t - 4.4);
      o.body.scale.setScalar(
        1 + 0.08 * Math.max(beat[id] || 0, kick[id]) + 0.04 * h
      );
      if (o.tile) {
        o.tile.sheen = 0.001 + 0.9 * h;
        o.tile.emissive.setScalar(0.05 * h);
      }
      // Contact shadow: a soft disc under the object, smaller as it rises.
      const spread = 1.15 - 0.2 * ((bob + 4) / 8) - 0.1 * h;
      dummy.position.copy(o.home);
      dummy.position.y -= o.size * 0.72;
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(o.size * spread, o.size * spread, 1);
      dummy.updateMatrix();
      shadows.setMatrixAt(i, dummy.matrix);
    });
    dummy.rotation.set(0, 0, 0);
    shadows.instanceMatrix.needsUpdate = true;

    // Gauge: the e-value is 1 until the first read.
    let e = 1;
    reads.forEach((value, i) => {
      if (t >= READ_AT[i]) e = value;
    });
    let top = runB ? "v3 · 5% errors" : "v2 · 1% errors";
    let tone = theme.muted;
    if (runB && t >= READ_AT[2] + 0.4) {
      top = "v3 · aborted";
      tone = theme.abort;
    } else if (!runB && t >= PROMOTE_AT) {
      top = "v2 · promoted";
      tone = theme.canary;
    }
    const next = [e, top, theme.bg].join("|");
    if (next !== faceKey) {
      faceKey = next;
      drawGauge(faceCtx, {e, top, tone, theme});
      faceTexture.needsUpdate = true;
    }
    needleAt += (gaugeAt(e) - needleAt) * Math.min(1, k * 1.5);
    needle.rotation.z = -(needleAt - 0.5) * 240 * DEG;

    // Cluster: the drag, then a spring back with the release speed.
    if (!drag) {
      spinVel += (-28 * spinAngle - 6 * spinVel) * dt;
      spinAngle = clamp(spinAngle + spinVel * dt, -25 * DEG, 25 * DEG);
    }
    spin.rotation.y = Math.PI / 4 + spinAngle;
    cluster.updateMatrixWorld(true);

    // Pods: indigo; the canary teal from 7 s; v2 promotes (teal spreads by
    // distance), v3 flashes burgundy and rolls back. A clicked pod fails
    // and comes back on another node.
    const pod = tmp.set(theme.pod);
    const teal = new Color(theme.canary);
    const abort = new Color(theme.abort);
    if (!runB && t >= PROMOTE_AT && ranksRun !== run) {
      const from = slots[podSlot[CANARY]];
      const order = podSlot
        .map((s, i) => [slots[s].distanceTo(from), i])
        .sort((p, q) => p[0] - q[0]);
      ranks = [];
      order.forEach(([, i], n) => (ranks[i] = n));
      ranksRun = run;
    }
    const c = new Color();
    for (let i = 0; i < 27; i++) {
      c.copy(pod);
      let y = 0;
      let s = 1;
      if (i === CANARY && t >= 7) {
        c.copy(teal);
        if (runB && t >= ABORT_AT) {
          const flash =
            t < ABORT_AT + 0.9 && Math.floor((t - ABORT_AT) / 0.3) % 2 === 0;
          c.copy(t < ABORT_AT + 0.9 ? (flash ? abort : teal) : abort);
          if (t >= ABORT_AT + 0.9)
            c.lerp(pod, ease((t - ABORT_AT - 0.9) / 0.6));
        }
      } else if (!runB && t >= PROMOTE_AT && ranks) {
        c.lerp(teal, ease((t - PROMOTE_AT - ranks[i] * 0.07) / 0.3));
      }
      if (!runB && t >= SETTLE_AT) c.lerp(pod, ease((t - SETTLE_AT) / 1.6));
      if (failing && failing.pod === i) {
        const f = time - failing.t0;
        if (f < 0.5) {
          c.copy(abort);
          y = -7 * ease(f / 0.5);
          s = 1 - 0.4 * ease(f / 0.5);
        } else if (f < 0.65) {
          s = 0;
        } else {
          if (!failing.moved) {
            podSlot[i] = failing.to;
            failing.moved = true;
            ranksRun = -1;
          }
          const rise = ease((f - 0.65) / 0.75);
          y = -6 * (1 - rise);
          s = rise;
          c.copy(teal).lerp(pod, rise);
        }
        if (f >= 1.5) failing = null;
      }
      if (hot === "pod" && hotPod === i) c.lerp(tmp2.set("#ffffff"), 0.3);
      dummy.position.copy(slots[podSlot[i]]);
      dummy.position.y += y;
      dummy.scale.setScalar(Math.max(s, 0.001));
      dummy.updateMatrix();
      pods.setMatrixAt(i, dummy.matrix);
      pods.setColorAt(i, c);
    }
    pods.instanceMatrix.needsUpdate = true;
    pods.instanceColor.needsUpdate = true;

    // Packets along the tubes, each with a glow.
    let n = 0;
    const emit = (leg, a, b, color) => {
      if (t < a || t >= b || n >= 4 || !curves[leg]) return;
      const p = curves[leg].getPointAt((t - a) / (b - a));
      dummy.position.copy(p);
      dummy.scale.setScalar(packetRadius);
      dummy.updateMatrix();
      packets.setMatrixAt(n, dummy.matrix);
      packets.setColorAt(n, tmp2.set(color));
      glowAt(n, p, color, 0.9);
      n++;
    };
    emit(0, 0.4, 2.4, theme.packet);
    emit(1, 2.6, 4.4, theme.packet);
    emit(2, 5.2, 7, theme.packet);
    reads.forEach((value, i) => {
      emit(3, READ_AT[i] - 1, READ_AT[i], theme.canary);
      emit(
        4,
        READ_AT[i],
        READ_AT[i] + 1,
        runB && value >= 20 ? theme.abort : theme.canary
      );
    });
    packets.count = n;
    packets.instanceMatrix.needsUpdate = true;
    packets.instanceColor.needsUpdate = true;
    for (let i = n; i < 4; i++) glowAt(i, v3.set(0, 0, 0), "#000000", 0);

    // Supporting links: a packet each 6 s (none starting in the abort beat)
    // in the source tile's colour at 70% saturation, one more on hover. The
    // hovered tile's link rises to 0.9, the others dim to 0.15 (about 300
    // ms either way).
    const own = shown.find(([i]) => LINKS[i].includes(hot));
    const colors = links.geometry.attributes.color;
    let m = 0;
    shown.forEach(([i, curve, first, count]) => {
      const aim = !own ? theme.link[1] : own[0] === i ? 0.9 : 0.15;
      const o =
        linkO[i] < 0 || !dt ? aim : linkO[i] + (aim - linkO[i]) * k * 2.5;
      if (Math.abs(o - linkO[i]) > 1e-3) {
        for (let v = first; v < first + count; v++) colors.setW(v, o);
        colors.needsUpdate = true;
      }
      linkO[i] = o;
      const start = time - ((((time - i * 1.2) % 6) + 6) % 6);
      const ts = start % RUN;
      const calm =
        Math.floor(start / RUN) % 2 === 0 ||
        ts < READ_AT[2] ||
        ts >= ABORT_AT + 1.5;
      [calm ? time - start : HOP, time - fired[i]].forEach(age => {
        if (age < 0 || age >= HOP || m > 1) return;
        dummy.position.copy(curve.getPointAt(age / HOP));
        dummy.scale.setScalar(packetRadius * 0.6);
        dummy.updateMatrix();
        sparks.setMatrixAt(m, dummy.matrix);
        objects[LINKS[i][0]].tile.color.getHSL(hsl);
        sparks.setColorAt(m++, tmp2.setHSL(hsl.h, hsl.s * 0.7, hsl.l));
      });
    });
    sparks.count = m;
    sparks.instanceMatrix.needsUpdate = true;
    sparks.instanceColor.needsUpdate = true;
    const canaryLit = t >= 7 && !(runB && t >= ABORT_AT + 1.5);
    spin.localToWorld(v3.copy(slots[podSlot[CANARY]]));
    glowAt(
      4,
      v3,
      runB && t >= ABORT_AT ? theme.abort : theme.canary,
      canaryLit ? 0.8 : 0
    );
    if (failing) {
      const f = time - failing.t0;
      spin.localToWorld(v3.copy(slots[podSlot[failing.pod]]));
      glowAt(
        5,
        v3,
        f < 0.5 ? theme.abort : theme.canary,
        f < 0.5 || f > 0.65 ? 0.9 : 0
      );
    } else {
      glowAt(5, v3.set(0, 0, 0), "#000000", 0);
    }
    glowGeometry.attributes.position.needsUpdate = true;
    glowGeometry.attributes.color.needsUpdate = true;

    // Hover: raycast only where the host says the pointer is over the
    // background, never through a card.
    scene.updateMatrixWorld();
    let id = null;
    if (drag) id = "cluster";
    else if (pointer.bg && pointer.seen && !isPaused) {
      const hit = pick(pointer.px, pointer.py);
      if (hit) {
        id = hit.id;
        hotPod = id === "pod" ? hit.pod : -1;
      }
    }
    // Tooltip anchor: the object's screen centre and half size.
    let at = tipAt;
    if (id === "pod") {
      at = [
        ...screenOf(spin.localToWorld(v3.copy(slots[podSlot[hotPod]]))),
        10
      ];
    } else if (id === "cluster") {
      at = [...screenOf(cluster.position), clusterPx * 0.3];
    } else if (id) {
      at = [...screenOf(objects[id].group.position), objects[id].px / 2];
    }
    if (id !== hot || Math.hypot(at[0] - tipAt[0], at[1] - tipAt[1]) > 1.5) {
      const mine = shown.find(([i]) => LINKS[i].includes(id));
      if (mine && id !== hot) fired[mine[0]] = time;
      hot = id;
      tipAt = at;
      globalThis.postMessage({
        type: "hover",
        id,
        x: at[0],
        y: at[1],
        r: at[2],
        link: mine ? mine[0] : -1
      });
    }
  }

  function resize() {
    if (!W || !H) return;
    renderer.setPixelRatio(slow ? 1 : Math.min(ratio, 1.5));
    renderer.setSize(W, H, false);
    layoutScene();
  }

  function draw(dt = 0) {
    update(dt);
    renderer.render(scene, camera);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    // Frame-rate guard: frames averaging over 30 ms for 2 s drop the pixel
    // ratio to 1; a second time freezes the scene on its current frame.
    windowFrames++;
    if (now - windowStart >= 2000) {
      if ((now - windowStart) / windowFrames > 30) {
        slow++;
        if (slow === 1) {
          resize();
        } else {
          frozen = true;
          stop();
          return;
        }
      }
      windowStart = now;
      windowFrames = 0;
    }
    // 30 fps cap.
    if (now - lastRender < 32) return;
    const step = Math.min(now - (lastTick || now), 100) / 1000;
    lastTick = now;
    lastRender = now;
    const before = time;
    time += step;
    // 60 s with no input: finish this run, then stop.
    if (
      now - lastInput > 60000 &&
      Math.floor(time / RUN) !== Math.floor(before / RUN)
    ) {
      time = Math.floor(time / RUN) * RUN;
      draw();
      idleStopped = true;
      stop();
      return;
    }
    draw(step);
  }

  function go() {
    if (
      dead ||
      frozen ||
      raf ||
      isHidden ||
      isPaused ||
      idleStopped ||
      !running
    )
      return;
    lastTick = 0;
    lastRender = 0;
    windowStart = performance.now();
    windowFrames = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function fail() {
    if (dead) return;
    dead = true;
    stop();
    globalThis.postMessage("fail");
  }

  function failPod(i) {
    if (failing || i === undefined) return;
    const node = Math.floor(podSlot[i] / 4);
    const free = [];
    for (let s = 0; s < slots.length; s++) {
      if (Math.floor(s / 4) !== node && !podSlot.includes(s)) free.push(s);
    }
    failing = {
      pod: i,
      t0: time,
      to: free[Math.floor(Math.random() * free.length)]
    };
  }

  async function init() {
    paint();
    resize();
    await idle();
    const pmrem = new PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    scene.environment = pmrem.fromScene(room, 0.04).texture;
    // Turned so the room's lowest light panel is behind the scene: the
    // tile faces mirror only walls, never a panel that would wash them out.
    scene.environmentRotation.y = Math.PI;
    room.dispose();
    pmrem.dispose();
    for (const id of TOOLS) {
      await idle();
      objects[id].body.geometry = toolGeometry(id);
    }
    await loadFont();
    mat.label.map = labelTexture("kind");
    await renderer.compileAsync(scene, camera);
    if (dead) return;
    running = true;
    draw();
    globalThis.postMessage("ready");
    go();
  }
  init().catch(fail);

  const redraw = () => {
    if (running && !raf) draw();
  };
  const input = () => {
    lastInput = performance.now();
    if (idleStopped) {
      idleStopped = false;
      go();
    }
  };
  return message => {
    if (dead) return;
    const {type} = message;
    if (type === "size") {
      W = message.width;
      H = message.height;
      ratio = message.dpr;
      given = message.layout;
      resize();
      redraw();
    } else if (type === "theme") {
      theme = message.dark ? PALETTE.dark : PALETTE.light;
      paint();
      redraw();
    } else if (type === "hidden") {
      isHidden = message.hidden;
      if (isHidden) stop();
      else go();
    } else if (type === "paused") {
      isPaused = message.paused;
      drag = null;
      if (isPaused) {
        stop();
        redraw(); // one still frame, with the hover cleared
      } else {
        go();
      }
    } else if (type === "scroll") {
      scrollAim = message.p;
      input();
    } else if (type === "pointer") {
      pointer.x = clamp((message.x / W) * 2 - 1, -1, 1);
      pointer.y = clamp((message.y / H) * 2 - 1, -1, 1);
      pointer.px = message.x;
      pointer.py = message.y;
      pointer.bg = message.bg;
      pointer.seen = true;
      if (drag) {
        const now = performance.now();
        const angle = clamp(
          drag.a0 + (message.x - drag.x0) * 0.005,
          -25 * DEG,
          25 * DEG
        );
        spinVel = (angle - spinAngle) / Math.max((now - drag.t) / 1000, 0.016);
        spinAngle = angle;
        drag.t = now;
        if (Math.abs(message.x - drag.x0) > 4) dragMoved = true;
      }
      input();
    } else if (type === "down" && !isPaused) {
      input();
      const hit = pick(message.x, message.y);
      dragMoved = false;
      if (hit && (hit.id === "cluster" || hit.id === "pod")) {
        drag = {x0: message.x, a0: spinAngle, t: performance.now()};
        globalThis.postMessage({type: "drag", on: true});
      }
    } else if (type === "up") {
      if (drag) {
        drag = null;
        globalThis.postMessage({type: "drag", on: false});
      }
    } else if (type === "click" && !isPaused) {
      input();
      if (dragMoved) {
        dragMoved = false;
        return;
      }
      const hit = pick(message.x, message.y);
      if (!hit) return;
      if (hit.id === "githubactions") {
        time = (Math.floor(time / RUN) + 1) * RUN; // "Run pipeline"
        kick.githubactions = 1;
      } else if (hit.id === "prometheus" || hit.id === "gauge") {
        kick.prometheus = kick.gauge = 1;
      } else if (hit.id === "pod") {
        failPod(hit.pod);
      } else if (hit.id !== "cluster") {
        kick[hit.id] = 1;
        globalThis.postMessage({type: "open", id: hit.id});
      }
    }
  };
}
