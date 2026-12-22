// Builds src/data/architecture.json, the Architecture drawer's diagrams.
// Each project's diagram is the first ```mermaid block of its README (the
// local clone beside this repo, else GitHub through gh), or
// content/anatomy-sources/<repo>.mmd for the tools whose README has none.
// The flowchart is parsed (only the subset below; anything else fails),
// laid out with dagre in the README's direction and in TB for phones, and
// written with names and summaries from src/portfolio.js.
// Run it locally after a README diagram or portfolio.js changes, and commit
// the JSON: Netlify has no sibling repos.
// Usage: node scripts/build-architecture.js   (gh signed in, for the AWS labs)
const {execFileSync} = require("child_process");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const dagre = require("@dagrejs/dagre");

const ROOT = path.join(__dirname, "..");
const SIBLINGS = path.join(ROOT, "..");
const MMD_DIR = path.join(SIBLINGS, "content", "anatomy-sources");
const OUT = path.join(ROOT, "src", "data", "architecture.json");

// The picker's groups, in order; the first project is the drawer's default.
const GROUPS = {
  Tools: [
    "rollouts-plugin-metric-sequential",
    "vpa-recommender-oom-budget",
    "sigverify-conformance",
    "kql-cutover",
    "privatelink-dns-lint",
    "argocd-crd-health",
    "keda-scaler-wait-slo",
    "kubectl-hpa-tune",
    "budgetproof",
    "azure-whatif-filter"
  ],
  Reliability: [
    "chaos-witness",
    "faultweaver",
    "burn-sentry",
    "canary-tribunal",
    "orpheus-rollback"
  ],
  Security: [
    "policy-synapse",
    "hephaestus-ledger",
    "aegis-nexus",
    "argus-evidence",
    "ariadne-thread",
    "cassandra-upgrade",
    "chronos-keys",
    "janus-gate",
    "penelope-loom"
  ],
  Platform: [
    "aws-ecs-platform-blueprint",
    "aws-ecs-terraform",
    "terracog",
    "titan-fleet",
    "carbon-oracle",
    "midas-lens"
  ]
};

// Repos that aren't on the Projects page: a one-line summary quoted from the
// README (check-anatomy.js finds each one there).
const SUMMARIES = {
  "argus-evidence":
    "Evaluate each control every hour of the audit period, from configuration history and activity logs, with three outcomes (verified, violated, unknown), and package the result in a hash-chained bundle an auditor can re-derive.",
  "ariadne-thread":
    "Model the collector configuration as a dataflow graph, propagate field-level sensitivity labels through each processor's semantics, report every label that reaches a backend as an exposure path, and check those paths against canary values pushed through an emulated pipeline.",
  "burn-sentry":
    "Page on the probability that the burn rate exceeds the threshold, not on the observed ratio.",
  "canary-tribunal":
    "Decide promote / rollback / continue with a confidence sequence that stays valid under repeated looks, shifted and widened by the judge's bias as measured on a small human-labelled calibration set, and gated by guardrails on latency, cost and refusal rate.",
  "cassandra-upgrade":
    "Diff the library's public API between the old and new version, keep only the changes your application can actually reach, check each call site against the new signature and against what your tests execute, and score the break risk of the update for this application.",
  "chronos-keys":
    "Plan the rotation from the consumers' declared refresh behaviour (add the new version, wait until it is accepted, move consumers in a safe order, wait out caches, then revoke) and estimate the breakage before running it.",
  "janus-gate":
    "JANUS GATE computes a Federated Trust Reachability Set (FTRS) for GitHub Actions tokens against AWS IAM role trust policies, Microsoft Entra federated identity credentials and GCP workload identity providers.",
  "midas-lens":
    "Split the cost delta into volume, model mix, tokens per request and price, detect where each factor shifted, and match each shift to the change in the change log that could have caused it.",
  "orpheus-rollback":
    "Type every change in a release by how it can be reversed and what it is coupled to, decide whether rolling back is safe, safe only with extra steps, or unsafe, and emit the ordered plan.",
  "penelope-loom":
    "Type every tool's effect, refuse compensable calls that have no registered compensation, hold irreversible calls until the plan commits, key every call for idempotency, and unwind completed steps in reverse when the plan fails."
};

const HUES = ["orange", "teal", "cyan", "sky", "violet", "plum", "pink"];

// A node gets a tool's glyph (src/data/glyphs.js) only when its title is
// that tool, a version, plan or CLI call aside: "Prometheus", "RDS
// PostgreSQL 16", "terraform show -json"; not "Failed: Rollout aborts".
const GLYPH_RULES = [
  ["prometheus", /^Prometheus$/],
  ["terraform", /^terraform( plan| show -json)?$/i],
  ["kubernetes", /^(Kubernetes|K8s)$/],
  ["argo", /^Argo (CD|Rollouts)\b/],
  ["githubactions", /^GitHub Actions\b/],
  ["postgresql", /^(RDS )?Postgre(SQL|s)\b/],
  ["grafana", /^Grafana$/]
];

// ---------------------------------------------------------------- sources

const readIf = file =>
  fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;

// The README of a project: the local clone, else GitHub.
const readmes = {};
function readme(repo) {
  if (!(repo in readmes)) {
    readmes[repo] =
      readIf(path.join(SIBLINGS, repo, "README.md")) ||
      Buffer.from(
        execFileSync(
          "gh",
          ["api", `repos/harshit3355/${repo}/readme`, "--jq", ".content"],
          {encoding: "utf8"}
        ),
        "base64"
      ).toString("utf8");
  }
  return readmes[repo];
}

// The diagram source: {text, from: "README.md" | "<repo>.mmd"}, or null.
function diagramSource(repo) {
  const mmd = readIf(path.join(MMD_DIR, `${repo}.mmd`));
  if (mmd) return {text: mmd, from: `${repo}.mmd`};
  const block = /```mermaid\r?\n([\s\S]*?)```/.exec(readme(repo));
  return block ? {text: block[1], from: "README.md"} : null;
}

// src/portfolio.js, evaluated as in scripts/prerender.js.
function loadPortfolio() {
  const file = path.join(ROOT, "src", "portfolio.js");
  const code = fs
    .readFileSync(file, "utf8")
    .replace(/require\(\s*(["'][^"']+["'])\s*\)/g, "$1")
    .replace(/^export\s*\{/m, "module.exports = {");
  const sandbox = {module: {exports: {}}};
  vm.runInNewContext(code, sandbox, {filename: file});
  return sandbox.module.exports;
}

// The repo slug of a project card, as src/utils/projects.js repoSlug().
function repoSlug(project) {
  const links = project.footerLink || [];
  const repo = links.find(l =>
    /^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(l.url)
  );
  const url = repo ? repo.url : links.length ? links[0].url : "";
  return url.replace(/\/$/, "").split("/").pop();
}

// ---------------------------------------------------------------- parser

// The Mermaid flowchart subset in use: flowchart LR|TD|TB; nodes A[..],
// A((..)), A[(..)], A{..}, A([..]), A[[..]], labels optionally "quoted";
// edges -->, -.->, ==>, with |label| or -. label .->; A & B --> C & D;
// chains A --> B --> C; subgraph id[title] ... end; direction (ignored);
// %% comments, where `%% source: "<quote>"` belongs to the next statement.
const SHAPES = [
  ["([", "])", "pill"],
  ["[(", ")]", "cyl"],
  ["[[", "]]", "sub"],
  ["((", "))", "pill"],
  ["[", "]", "rect"],
  ["{", "}", "diamond"]
];
const ARROWS = [
  [/^-->\|([^|]*)\|/, "solid"],
  [/^-\.->\|([^|]*)\|/, "dot"],
  [/^==>\|([^|]*)\|/, "thick"],
  [/^-->/, "solid"],
  [/^-\.->/, "dot"],
  [/^==>/, "thick"],
  [/^-\.\s*([^.][^]*?)\s*\.->/, "dot"]
];
const unquote = s => s.trim().replace(/^"([^]*)"$/, "$1");
const lines = label =>
  unquote(label)
    .split(/<br\s*\/?>/i)
    .map(s => s.trim())
    .filter(Boolean);

function parse(text) {
  const nodes = new Map(); // id -> {id, lines, shape, group, sources}
  const edges = [];
  const groups = [];
  const stack = [];
  let dir = null;
  let sources = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    const fail = why => {
      throw new Error(`line ${i + 1}: ${why}: ${line}`);
    };
    if (!line) return;
    if (line.startsWith("%%")) {
      const m = /^%%\s*source:\s*"(.*)"\s*$/.exec(line);
      if (m) sources.push(m[1]);
      return;
    }
    if (!dir) {
      const m = /^flowchart\s+(LR|TD|TB)$/.exec(line);
      if (!m) fail("expected flowchart LR|TD|TB");
      dir = m[1] === "LR" ? "LR" : "TB";
      return;
    }
    if (/^direction\s+(LR|RL|TD|TB|BT)$/.test(line)) return;
    if (line === "end") {
      if (!stack.length) fail("end without subgraph");
      stack.pop();
      return;
    }
    const sub = /^subgraph\s+(\w+)\s*(?:\[(.*)\])?$/.exec(line);
    if (sub) {
      groups.push({
        id: sub[1],
        title: lines(sub[2] || sub[1]).join(" "),
        parent: stack[stack.length - 1] || null
      });
      stack.push(sub[1]);
      return;
    }

    const said = sources; // this statement's source quotes
    sources = [];
    let pos = 0;
    const rest = () => line.slice(pos);
    const skip = () => {
      while (line[pos] === " ") pos += 1;
    };
    const node = () => {
      skip();
      const id = /^\w+/.exec(rest());
      if (!id) fail(`expected a node id at "${rest()}"`);
      pos += id[0].length;
      let n = nodes.get(id[0]);
      if (!n) {
        n = {
          id: id[0],
          lines: [id[0]],
          shape: "rect",
          group: null,
          sources: []
        };
        nodes.set(id[0], n);
      }
      const shape = SHAPES.find(([open]) => rest().startsWith(open));
      if (shape) {
        const [open, close, kind] = shape;
        pos += open.length;
        let end;
        if (line[pos] === '"') {
          end = line.indexOf(`"${close}`, pos + 1) + 1;
          if (end === 0) fail("unclosed quoted label");
        } else {
          end = line.indexOf(close, pos);
          if (end < 0) fail(`unclosed ${open}`);
        }
        n.lines = lines(line.slice(pos, end));
        n.shape = kind;
        pos = end + close.length;
        if (!n.group) n.group = stack[stack.length - 1] || null;
        n.sources.push(...said);
      } else if (!n.group && stack.length) {
        n.group = stack[stack.length - 1];
      }
      return n.id;
    };
    const list = () => {
      const ids = [node()];
      skip();
      while (line[pos] === "&") {
        pos += 1;
        ids.push(node());
        skip();
      }
      return ids;
    };

    let from = list();
    while (pos < line.length) {
      skip();
      const arrow = ARROWS.map(([re, style]) => [re.exec(rest()), style]).find(
        ([m]) => m
      );
      if (!arrow) fail(`unsupported syntax at "${rest()}"`);
      const [m, style] = arrow;
      pos += m[0].length;
      const label = m[1] ? lines(m[1]) : [];
      const to = list();
      from.forEach(f =>
        to.forEach(t =>
          edges.push({from: f, to: t, label, style, sources: said})
        )
      );
      from = to;
      skip();
    }
  });
  if (!dir) throw new Error("no flowchart header");
  if (stack.length) throw new Error("subgraph without end");
  return {dir, nodes: [...nodes.values()], edges, groups};
}

// ---------------------------------------------------------------- layout

// Text metrics: Geist 13px semibold for a node's first line, Geist Mono 11px
// for the rest, for group titles and (10.5px) for edge labels. ponytail:
// fixed per-character widths, no font file read. Mono is 0.6em; Geist
// semibold measures about 0.49em, so it is estimated at 0.54em (x 1.1),
// capitals at 0.66em.
const TITLE_CHAR = 13 * 0.54;
const TITLE_CAP = 13 * 0.66;
const SUB_CHAR = 11 * 0.6 * 1.05;
const EDGE_CHAR = 10.5 * 0.6 * 1.05;
const TITLE_LEAD = 17;
const SUB_LEAD = 14;
const EDGE_LEAD = 13;
const PAD_X = 14;
const PAD_Y = 10;
const GLYPH = 22; // glyph width + gap, at the node's left

// The two layouts every diagram gets. Longer lines wrap at a space, as
// Mermaid wraps long labels. LR keeps wide labels; TB, also the phone
// layout, wraps at 20 characters and packs tighter.
const VIEWS = [
  {dir: "LR", title: 28, sub: 32, nodesep: 26, ranksep: 50},
  {dir: "TB", title: 20, sub: 20, nodesep: 16, ranksep: 32}
];

const titleWidth = s =>
  [...s].reduce((w, c) => w + (/[A-Z0-9]/.test(c) ? TITLE_CAP : TITLE_CHAR), 0);

function wrap(lines, max) {
  return lines.flatMap(line => {
    const out = [];
    let cur = "";
    line.split(" ").forEach(word => {
      if (cur && `${cur} ${word}`.length > max) {
        out.push(cur);
        cur = word;
      } else cur = cur ? `${cur} ${word}` : word;
    });
    return [...out, cur];
  });
}

// t: how many of lines are the (wrapped) first line, set in Geist.
function nodeSize({lines, t, glyph, shape}) {
  const textW = Math.max(
    ...lines.map((l, i) => (i < t ? titleWidth(l) : SUB_CHAR * l.length))
  );
  const textH = TITLE_LEAD * t + SUB_LEAD * (lines.length - t);
  let w = textW + 2 * PAD_X + (glyph ? GLYPH : 0);
  let h = textH + 2 * PAD_Y;
  if (shape === "diamond") {
    // The text box fits inside when w'/W + h'/H <= 1.
    w = (textW + 12) / 0.62;
    h = (textH + 4) / 0.38;
  } else if (shape === "cyl") h += 12;
  else if (shape === "doc") h += 6;
  else if (shape === "sub") w += 12;
  else if (shape === "pill") w += h / 2;
  return [Math.max(84, Math.round(w)), Math.round(h)];
}

const edgeLabelSize = label => [
  Math.round(Math.max(...label.map(l => l.length)) * EDGE_CHAR + 12),
  label.length * EDGE_LEAD + 6
];

// One view's text: node lines and edge labels wrapped, and their sizes.
function texts(graph, view) {
  return {
    nodes: graph.nodes.map(n => {
      const head = wrap(n.lines.slice(0, 1), view.title);
      const lines = [...head, ...wrap(n.lines.slice(1), view.sub)];
      const out = {lines, size: nodeSize({...n, lines, t: head.length})};
      if (head.length > 1) out.t = head.length;
      return out;
    }),
    edges: graph.edges.map(e => {
      const label = wrap(e.label, view.sub);
      return label.length ? {label, size: edgeLabelSize(label)} : {};
    })
  };
}

const r = v => Math.round(v);

// Where the line from the centre towards (px, py) leaves a diamond.
function diamondPoint(n, px, py) {
  const dx = px - n.x;
  const dy = py - n.y;
  const t = 1 / (Math.abs(dx) / (n.width / 2) + Math.abs(dy) / (n.height / 2));
  return {x: n.x + dx * t, y: n.y + dy * t};
}

// The points an edge is drawn through: the same B-spline as edgePath() in
// Anatomy.js, sampled at most 2px apart.
function curve(p) {
  const out = [[p[0], p[1]]];
  const to = (x, y) => {
    const [px, py] = out[out.length - 1];
    const steps = Math.ceil(Math.hypot(x - px, y - py) / 2) || 1;
    for (let k = 1; k <= steps; k += 1) {
      out.push([px + ((x - px) * k) / steps, py + ((y - py) * k) / steps]);
    }
  };
  if (p.length === 4) {
    to(p[2], p[3]);
    return out;
  }
  let [x0, y0, x1, y1] = p;
  to((5 * x0 + x1) / 6, (5 * y0 + y1) / 6);
  const bezier = (x, y) => {
    const [sx, sy] = out[out.length - 1];
    const c = [
      (2 * x0 + x1) / 3,
      (2 * y0 + y1) / 3,
      (x0 + 2 * x1) / 3,
      (y0 + 2 * y1) / 3,
      (x0 + 4 * x1 + x) / 6,
      (y0 + 4 * y1 + y) / 6
    ];
    for (let k = 1; k <= 12; k += 1) {
      const t = k / 12;
      const u = 1 - t;
      const at = (s, a, b, e) =>
        u * u * u * s + 3 * u * u * t * a + 3 * u * t * t * b + t * t * t * e;
      to(at(sx, c[0], c[2], c[4]), at(sy, c[1], c[3], c[5]));
    }
    [x0, y0, x1, y1] = [x1, y1, x, y];
  };
  for (let i = 4; i < p.length; i += 2) bezier(p[i], p[i + 1]);
  bezier(x1, y1);
  to(x1, y1);
  return out;
}

// One layout: {w, h, n: [x, y per node (centres)], e: [{p: [x, y, ...],
// l: [x, y] label centre}], g: [{b: [x, y, w, h], c: [x, y, w, h], t:
// [title lines]} per group], nodes: [{lines, t, size}], edges: [{label,
// size}]}.
// A group's title sits in a chip at its top-left, in a band opened above
// the group's contents after layout: everything below moves down, and
// nested groups that start on the same row stack their bands. Only edges
// that cross that row pass through the band, so the chip takes the first
// gap between them, on one or two lines; failing that, a band under the
// contents; failing both, the top-left, with those edges stepping round.
const CHIP_LEAD = 13;
const chipSize = lines => [
  Math.round(Math.max(...lines.map(l => l.length)) * SUB_CHAR + 14),
  lines.length * CHIP_LEAD + 6
];
const bandFor = h => h + 14; // the chip 7px from the box top, 7px below it

function layout(graph, view) {
  const text = texts(graph, view);
  const g = new dagre.graphlib.Graph({compound: true, multigraph: true});
  g.setGraph({
    rankdir: view.dir,
    nodesep: view.nodesep,
    // dagre spreads ranks per nesting level, so subgraphs get less.
    ranksep: graph.groups.length ? 24 : view.ranksep,
    edgesep: 14,
    marginx: 10,
    marginy: 10
  });
  graph.groups.forEach(grp => {
    g.setNode(grp.id, {});
    if (grp.parent) g.setParent(grp.id, grp.parent);
  });
  graph.nodes.forEach((n, i) => {
    const [width, height] = text.nodes[i].size;
    g.setNode(n.id, {width, height});
    if (n.group) g.setParent(n.id, n.group);
  });
  graph.edges.forEach((e, i) => {
    const {size} = text.edges[i];
    g.setEdge(
      e.from,
      e.to,
      size ? {width: size[0], height: size[1], labelpos: "c"} : {},
      String(i)
    );
  });
  dagre.layout(g);

  const shape = id => graph.nodes.find(n => n.id === id).shape;
  const index = new Map(graph.nodes.map((n, k) => [n.id, k]));
  const laid = {
    centres: graph.nodes.map(n => [g.node(n.id).x, g.node(n.id).y]),
    edges: graph.edges.map((e, i) => {
      const v = g.edge(e.from, e.to, String(i));
      const pts = v.points.map(p => ({...p}));
      if (shape(e.from) === "diamond") {
        pts[0] = diamondPoint(g.node(e.from), pts[1].x, pts[1].y);
      }
      if (shape(e.to) === "diamond") {
        const q = pts[pts.length - 2];
        pts[pts.length - 1] = diamondPoint(g.node(e.to), q.x, q.y);
      }
      return {
        p: pts.map(p => [p.x, p.y]),
        l: text.edges[i].size && [v.x, v.y]
      };
    })
  };
  const rect = ([x, y], [w, h]) => [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
  const nodeRects = at => at.centres.map((c, k) => rect(c, text.nodes[k].size));
  const labelRects = at =>
    at.edges.map((e, i) => (e.l ? rect(e.l, text.edges[i].size) : null));

  // Group boxes from their contents plus 10px (the band instead on top),
  // children first so a box holds its children's.
  const parentOf = new Map(graph.groups.map(grp => [grp.id, grp.parent]));
  const inside = (k, grp) => {
    for (let x = graph.nodes[k].group; x; x = parentOf.get(x)) {
      if (x === grp.id) return true;
    }
    return false;
  };
  const boxes = (at, bands) => {
    const nodes = nodeRects(at);
    const out = graph.groups.map(() => null);
    for (let i = graph.groups.length - 1; i >= 0; i -= 1) {
      const grp = graph.groups[i];
      const inner = [
        ...nodes.filter((b, k) => graph.nodes[k].group === grp.id),
        ...out.filter((b, j) => graph.groups[j].parent === grp.id)
      ];
      out[i] = [
        Math.min(...inner.map(b => b[0])) - 10,
        Math.min(...inner.map(b => b[1])) -
          (bands && !bands[i].below ? bands[i].h : 10),
        Math.max(...inner.map(b => b[2])) + 10,
        Math.max(...inner.map(b => b[3])) +
          (bands && bands[i].below ? bands[i].h : 10)
      ];
    }
    return out;
  };

  // Bands open at a group's top row (above its contents), or at its bottom
  // row (below them) when the top has no gap for the title. Everything past
  // a band moves down by it: a node by its top, an edge's ends with their
  // nodes, its bends and label by their own row.
  const rowOf = (grp, side) =>
    nodeRects(laid)
      .filter((b, k) => inside(k, grp))
      .reduce(
        (m, b) => (side ? Math.max(m, b[3]) : Math.min(m, b[1])),
        side ? -Infinity : Infinity
      );
  const tops = graph.groups.map(grp => rowOf(grp, 0));
  const bottoms = graph.groups.map(grp => rowOf(grp, 1));
  const open = bands => {
    const cuts = bands.map((b, i) => (b.below ? bottoms[i] + 1 : tops[i]));
    const shift = y =>
      cuts.reduce((s, cut, i) => s + (cut <= y + 0.5 ? bands[i].h : 0), 0);
    const moved = nodeRects(laid).map(b => shift(b[1]));
    const at = {
      centres: laid.centres.map(([x, y], k) => [x, y + moved[k]]),
      edges: laid.edges.map((e, i) => ({
        p: e.p.map(([x, y], k) => {
          const {from, to} = graph.edges[i];
          if (k === 0) return [x, y + moved[index.get(from)]];
          if (k === e.p.length - 1) return [x, y + moved[index.get(to)]];
          return [x, y + shift(y)];
        }),
        l: e.l && [e.l[0], e.l[1] + shift(rect(e.l, text.edges[i].size)[1])]
      }))
    };
    at.groups = boxes(at, bands);
    return at;
  };
  const bandRows = (at, i, h, below) => {
    const [, y0, , y1] = at.groups[i];
    return below ? [y1 - bandFor(h), y1] : [y0, y0 + bandFor(h)];
  };

  // What lies across a band: drawn edges, and nodes or labels reaching in.
  const across = (at, [x0, y0, x1, y1]) => {
    const solid = [...nodeRects(at), ...labelRects(at).filter(Boolean)];
    const xs = at.edges.flatMap(e =>
      curve(e.p.flat())
        .filter(([, y]) => y > y0 && y < y1)
        .map(([x]) => x)
    );
    return (a, b) =>
      !xs.some(x => x > a - 6 && x < b + 6) &&
      !solid.some(q => q[0] < b && a < q[2] && q[1] < y1 && y0 < q[3]) &&
      a >= x0 &&
      b <= x1;
  };
  // The title on one line, or on two at each width that splits it.
  const options = title => {
    const out = [[title]];
    for (let max = title.length - 1; max >= 6; max -= 1) {
      const lines = wrap([title], max);
      if (lines.length > 2) break;
      if (lines.join() !== out[out.length - 1].join()) out.push(lines);
    }
    return out;
  };
  const gap = (at, i, below) => {
    const [x0, , x1] = at.groups[i];
    for (const lines of options(graph.groups[i].title)) {
      const [w, h] = chipSize(lines);
      const [y0, y1] = bandRows(at, i, h, below);
      const fits = across(at, [x0 + 8, y0, x1 - 8, y1]);
      for (let x = x0 + 8; x + w <= x1 - 8; x += 2) {
        if (fits(x, x + w)) return {dx: x - x0, w, h, lines, below};
      }
    }
    return null;
  };

  // Find each chip's place with two-line bands, top first, then bottom;
  // with neither, the chip keeps the top-left and the edges across it step
  // round its right side.
  const roomy = bandFor(2 * CHIP_LEAD + 6);
  let at = open(graph.groups.map(() => ({h: roomy})));
  const chips = graph.groups.map((grp, i) => gap(at, i, false));
  if (chips.includes(null)) {
    at = open(chips.map(c => ({h: roomy, below: !c})));
    chips.forEach((c, i) => {
      if (!c) chips[i] = gap(at, i, true);
    });
  }
  chips.forEach((c, i) => {
    if (c) return;
    const lines = options(graph.groups[i].title).pop();
    const [w, h] = chipSize(lines);
    chips[i] = {dx: 8, w, h, lines, step: true};
  });

  // The chips' own bands. A stepped edge turns in the band's margins, above
  // and below the chip, the corners doubled so the curve keeps to them.
  at = open(chips.map(c => ({h: bandFor(c.h), below: c.below})));
  chips.forEach((chip, i) => {
    const [y0, y1] = bandRows(at, i, chip.h, chip.below);
    chip.x = at.groups[i][0] + chip.dx;
    chip.y = y0 + 7;
    if (chip.step) {
      const top = y0 + 2;
      const bottom = y1 - 2;
      let lane = chip.x + chip.w + 12;
      at.edges.forEach(e => {
        const k = e.p.findIndex(
          ([, y], j) => j > 0 && (e.p[j - 1][1] - top) * (y - bottom) < 0
        );
        if (k < 0) return;
        const [ax, ay] = e.p[k - 1];
        const [bx, by] = e.p[k];
        const xAt = y => ax + ((bx - ax) * (y - ay)) / (by - ay);
        const [first, second] = ay < by ? [top, bottom] : [bottom, top];
        const [xa, xb] = [xAt(first), xAt(second)];
        if (Math.max(xa, xb) < chip.x - 8) return;
        if (Math.min(xa, xb) > chip.x + chip.w + 8) return;
        e.p.splice(
          k,
          0,
          [xa, first],
          [lane, first],
          [lane, first],
          [lane, second],
          [lane, second],
          [xb, second]
        );
        lane += 8;
      });
    }
    const fits = across(at, [
      -Infinity,
      chip.y - 2,
      Infinity,
      chip.y + chip.h + 2
    ]);
    if (!fits(chip.x, chip.x + chip.w)) {
      console.warn(
        `  ${graph.repo} ${view.dir}: "${graph.groups[i].title}" chip crosses`
      );
    }
  });

  const ends = [
    ...nodeRects(at).map(b => b.slice(2)),
    ...at.groups.map(b => b.slice(2)),
    ...at.edges.flatMap(e => e.p),
    ...labelRects(at)
      .filter(Boolean)
      .map(b => b.slice(2))
  ];
  const out = {
    w: r(Math.max(...ends.map(b => b[0])) + 10),
    h: r(Math.max(...ends.map(b => b[1])) + 10),
    n: at.centres.flat().map(r),
    e: at.edges.map(e => {
      const o = {p: e.p.flat().map(r)};
      if (e.l) o.l = e.l.map(r);
      return o;
    }),
    nodes: text.nodes,
    edges: text.edges
  };
  if (graph.groups.length) {
    out.g = at.groups.map((b, i) => ({
      b: [b[0], b[1], b[2] - b[0], b[3] - b[1]].map(r),
      c: [chips[i].x, chips[i].y, chips[i].w, chips[i].h].map(r),
      t: chips[i].lines
    }));
  }
  return out;
}

// ---------------------------------------------------------------- build

function project(repo, group, site, index) {
  const source = diagramSource(repo);
  if (!source) throw new Error(`${repo}: no mermaid block and no .mmd`);
  let graph;
  try {
    graph = parse(source.text);
  } catch (err) {
    throw new Error(`${repo} (${source.from}): ${err.message}`);
  }
  graph.repo = repo;

  // Inputs from the left, outputs (no outgoing edge) as accent pills.
  const outgoing = new Set(graph.edges.map(e => e.from));
  const incoming = new Set(graph.edges.map(e => e.to));
  graph.nodes.forEach(n => {
    const text = n.lines.join(" ");
    const rule = GLYPH_RULES.find(([, re]) => re.test(n.lines[0]));
    if (rule) n.glyph = rule[0];
    if (
      n.shape === "rect" &&
      (/\.json\b|\bexport\b|\bcsv\b/i.test(text) ||
        (!incoming.has(n.id) && /\blogs?\b|\bmanifest\b/i.test(n.lines[0])))
    ) {
      n.shape = "doc";
    }
    n.out = !outgoing.has(n.id) && incoming.has(n.id);
    if (n.out && n.shape === "rect") n.shape = "pill";
  });

  const layouts = VIEWS.map(view => layout(graph, view));
  // Tab order: rank order in the README's direction, then across.
  const main = layouts[graph.dir === "LR" ? 0 : 1];
  const at = i => main.n.slice(2 * i, 2 * i + 2);
  const order = graph.nodes
    .map((n, i) => i)
    .sort((i, j) => {
      const [xi, yi] = at(i);
      const [xj, yj] = at(j);
      return graph.dir === "LR" ? xi - xj || yi - yj : yi - yj || xi - xj;
    });
  graph.nodes = order.map(i => graph.nodes[i]);
  layouts.forEach(l => {
    l.n = order.flatMap(i => l.n.slice(2 * i, 2 * i + 2));
    l.nodes = order.map(i => l.nodes[i]);
  });

  const ids = graph.nodes.map(n => n.id);
  const card = site.find(p => repoSlug(p) === repo);
  let name;
  let kind;
  let summary;
  let hue;
  if (card) {
    name = card.projectName;
    kind = card.kind;
    hue = card.hue;
    const desc = card.projectDesc;
    const text = desc.includes(" · ")
      ? desc.slice(desc.indexOf(". ") + 2)
      : desc;
    summary = card.tagline || text.slice(0, text.indexOf(". ") + 1) || text;
    if (kind === "lab") summary = `Lab project: ${summary}`;
  } else {
    const title = /^#\s+(.+)$/m.exec(readme(repo))[1];
    name = title.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
    kind = "prototype";
    summary = SUMMARIES[repo];
    if (!summary) throw new Error(`${repo}: add its summary to SUMMARIES`);
  }

  const out = {
    name,
    group,
    kind,
    hue: hue || HUES[index % HUES.length],
    summary,
    dir: graph.dir,
    nodes: graph.nodes.map(n => {
      const node = {shape: n.shape};
      if (n.glyph) node.glyph = n.glyph;
      if (n.out) node.out = 1;
      return node;
    }),
    edges: graph.edges.map(e => {
      const edge = {f: ids.indexOf(e.from), t: ids.indexOf(e.to)};
      if (e.style !== "solid") edge.style = e.style;
      return edge;
    }),
    layouts
  };
  if (graph.groups.length) out.groups = graph.groups.map(g => g.title);
  return out;
}

function build() {
  const site = loadPortfolio().bigProjects.projects;
  const data = {};
  let index = 0;
  Object.entries(GROUPS).forEach(([group, repos]) =>
    repos.forEach(repo => {
      data[repo] = project(repo, group, site, index);
      index += 1;
    })
  );
  return data;
}

if (require.main === module) {
  const data = build();
  fs.writeFileSync(OUT, `${JSON.stringify(data)}\n`);
  console.log(
    `${Object.keys(data).length} diagrams, ${
      fs.statSync(OUT).size
    } bytes -> ${path.relative(ROOT, OUT)}`
  );
}

module.exports = {
  build,
  parse,
  readme,
  diagramSource,
  loadPortfolio,
  repoSlug,
  GROUPS,
  SUMMARIES,
  OUT
};
