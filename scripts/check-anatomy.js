// Checks the anatomy drawer's data (src/data/architecture.json) before a
// push. Fails when:
// - architecture.json is not what scripts/build-architecture.js writes now
//   (a README diagram, a .mmd or portfolio.js changed since);
// - a project on the site has a diagram but no entry, or the repo list in
//   src/utils/anatomy.js is out of step with the data;
// - "production" appears in visible text, or the employer's names anywhere;
// - a lab's summary doesn't start with "Lab project:";
// - a node or edge label in content/anatomy-sources/*.mmd has no
//   `%% source: "<quote>"`, or a quote (or a summary quoted from a README)
//   is not in that README (markdown emphasis and whitespace ignored);
// - a glyph is missing from src/data/glyphs.js.
// Usage: node scripts/check-anatomy.js   (gh signed in, for the AWS labs)
const fs = require("fs");
const path = require("path");
const {
  build,
  parse,
  readme,
  diagramSource,
  loadPortfolio,
  repoSlug,
  SUMMARIES,
  OUT
} = require("./build-architecture");

const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const norm = text => text.replace(/[*`]/g, "").replace(/\s+/g, " ").trim();

const raw = fs.readFileSync(OUT, "utf8");
const data = JSON.parse(raw);
const repos = Object.keys(data);
const problems = [];

if (`${JSON.stringify(build())}\n` !== raw) {
  problems.push(
    "architecture.json is stale: run node scripts/build-architecture.js"
  );
}

const listed = (read("src/utils/anatomy.js").match(/\[([^\]]*)\]/) || [
  "",
  ""
])[1]
  .split(",")
  .map(s => s.trim().replace(/^"|"$/g, ""))
  .filter(Boolean);
if (listed.join() !== repos.join()) {
  problems.push(
    `src/utils/anatomy.js lists [${listed}], architecture.json has [${repos}]`
  );
}

for (const project of loadPortfolio().bigProjects.projects) {
  const repo = repoSlug(project);
  if (!repos.includes(repo) && diagramSource(repo)) {
    problems.push(`${repo} is on the site and has a diagram, but no entry`);
  }
}

if (/customer\s*insights|ciathena|\bciai\b/i.test(raw)) {
  problems.push("the employer's name appears in architecture.json");
}

const icons = [...read("src/data/glyphs.js").matchAll(/^ {2}(\w+): \{/gm)].map(
  m => m[1]
);
for (const [repo, p] of Object.entries(data)) {
  const visible = [
    p.name,
    p.group,
    p.summary,
    ...(p.groups || []),
    ...p.layouts.flatMap(l => [
      ...l.nodes.flatMap(n => n.lines),
      ...l.edges.flatMap(e => e.label || []),
      ...(l.g || []).flatMap(grp => grp.t)
    ])
  ];
  visible
    .filter(text => /production/i.test(text))
    .forEach(text =>
      problems.push(`${repo}: "production" in visible text: ${text}`)
    );
  if (p.kind === "lab" && !p.summary.startsWith("Lab project:")) {
    problems.push(`${repo}: a lab's summary must start with "Lab project:"`);
  }
  p.nodes
    .filter(n => n.glyph && !icons.includes(n.glyph))
    .forEach(n => problems.push(`${repo}: no glyph "${n.glyph}" in glyphs.js`));

  const text = norm(readme(repo));
  const quoted = (quote, what) => {
    if (!text.includes(norm(quote))) {
      problems.push(`${repo}: ${what} quote not in README.md: "${quote}"`);
    }
  };
  if (SUMMARIES[repo]) quoted(SUMMARIES[repo], "summary");
  const source = diagramSource(repo);
  if (source.from.endsWith(".mmd")) {
    const graph = parse(source.text);
    graph.nodes.forEach(n => {
      if (!n.sources.length)
        problems.push(`${repo}: node ${n.id} has no source`);
      n.sources.forEach(q => quoted(q, `node ${n.id}`));
    });
    graph.edges
      .filter(e => e.label.length)
      .forEach(e => {
        const id = `edge ${e.from}->${e.to}`;
        if (!e.sources.length) problems.push(`${repo}: ${id} has no source`);
        e.sources.forEach(q => quoted(q, id));
      });
  }
}

problems.forEach(p => console.log(p));
console.log(`${repos.length} diagrams, ${problems.length} problem(s)`);
process.exit(problems.length ? 1 : 0);
