// Post-build prerender, no dependencies. Run after `react-scripts build`.
// For every route it writes build/<route>/index.html with that route's own
// title, description, canonical, Open Graph / Twitter tags, JSON-LD and a
// plain-HTML snapshot of the page inside #root (ReactDOM.render replaces it on
// load). It also writes sitemap.xml, robots.txt and 404.html.
// All content comes from src/portfolio.js, so nothing is written twice.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const BUILD = path.join(ROOT, "build");
// Netlify sets URL to the site's primary address.
const SITE = (
  process.env.URL || "https://harshit-portfolio-3355.netlify.app"
).replace(/\/$/, "");

// src/portfolio.js is an ES module that requires images. Evaluate it with each
// require() turned into its path and the export into module.exports.
// ponytail: a text transform; breaks if portfolio.js starts importing modules.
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

const esc = s =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const clip = (s, n = 160) =>
  s.length <= n ? s : `${s.slice(0, s.lastIndexOf(" ", n - 1))}…`;
// Backticks in portfolio.js text mark code.
const code = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");

const P = loadPortfolio();
const {greeting, bigProjects, socialMediaLinks: social} = P;
const NAME = greeting.username;
const pages = P.seoPages || {};
const upstream = P.upstreamContributions;

// "./assets/images/x.webp" -> "/static/media/x.<hash>.webp"
const manifest = JSON.parse(
  fs.readFileSync(path.join(BUILD, "asset-manifest.json"), "utf8")
).files;
const asset = file => file && manifest[`static/media/${path.basename(file)}`];

// Same rules as src/utils/projects.js (splitStack, repoUrl).
const repoUrl = p =>
  (
    (p.footerLink || []).find(l =>
      /^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(l.url)
    ) || {}
  ).url || "";
const slugOf = p => repoUrl(p).replace(/\/$/, "").split("/").pop();
function splitStack(desc) {
  const end = desc.indexOf(". ");
  const head = end > 0 ? desc.slice(0, end) : "";
  return head.includes(" · ")
    ? {stack: head.split(" · "), text: desc.slice(end + 2)}
    : {stack: [], text: desc};
}

const tools = bigProjects.projects.filter(p => p.kind === "tool");
const toolPath = p => `/projects/${slugOf(p)}/`;
const NAV = [
  ["/", "About"],
  ["/projects/", "Projects"],
  ["/open-source/", "Open source"],
  ["/resume/", "Resume"],
  ["/blog/", "Writing"],
  ["/contact/", "Contact"]
];
const nav = `<nav><ul>${NAV.map(
  ([href, label]) => `<li><a href="${href}">${label}</a></li>`
).join("")}</ul></nav>`;
const links = list =>
  `<ul>${list
    .map(l => `<li><a href="${esc(l.url)}">${esc(l.name)}</a></li>`)
    .join("")}</ul>`;

// ---- JSON-LD ---------------------------------------------------------------
const PERSON_ID = `${SITE}/#person`;
const [city] = greeting.location.split(", ");
// "18 Nov 2026" -> "2026-11-18"; "Sep 2026" -> "2026-09".
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const pad = n => String(n).padStart(2, "0");
const isoMonth = s => {
  const [mon, year] = s.split(" ").slice(-2);
  return MONTHS.includes(mon) ? `${year}-${pad(MONTHS.indexOf(mon) + 1)}` : "";
};
const isoDay = s => `${isoMonth(s)}-${pad(s.split(" ")[0])}`;
// Certifications (not courses or awards), with dates where the card has them.
const credentials = P.achievementSection.achievementsCards
  .filter(c => !c.course && !c.award)
  .map(c => {
    const [issuer, issued] = c.subtitle.split(" · ");
    const verify = (c.footerLink || []).find(l => l.name === "Verify");
    return {
      "@type": "EducationalOccupationalCredential",
      name: c.title,
      credentialCategory: "certification",
      ...(verify ? {url: verify.url} : {}),
      ...(c.subtitle.includes(" · ")
        ? {recognizedBy: {"@type": "Organization", name: issuer}}
        : {}),
      ...(issued && isoMonth(issued) ? {dateCreated: isoMonth(issued)} : {}),
      ...(c.validTo ? {expires: isoMonth(c.validTo)} : {})
    };
  });
// Every profile, Stack Overflow included (it is not shown on the pages).
const PROFILE_KEYS = [
  "github",
  "linkedin",
  "medium",
  "devto",
  "hashnode",
  "stackoverflow",
  "leetcode",
  "hackerrank",
  "codechef"
];
const person = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: NAME,
  url: `${SITE}/`,
  image: SITE + asset(greeting.portrait),
  jobTitle: greeting.role,
  address: {
    "@type": "PostalAddress",
    addressLocality: city,
    addressCountry: "IN"
  },
  alumniOf: P.educationInfo.schools.map(s => ({
    "@type": "CollegeOrUniversity",
    name: s.schoolName
  })),
  knowsAbout: P.skillsSection.softwareSkills.map(s => s.skillName),
  sameAs: PROFILE_KEYS.map(key => social[key]).filter(Boolean),
  hasCredential: credentials
};
// Tool pages point their author at this node, so each one carries it too.
const personRef = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: NAME,
  url: `${SITE}/`
};
const breadcrumbs = trail => ({
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, p], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: SITE + p
  }))
});
function toolLd(p) {
  const {stack, text} = splitStack(p.projectDesc);
  const release = (p.footerLink || []).find(l =>
    /\/releases\/tag\//.test(l.url)
  );
  const writeUp = (p.footerLink || []).find(l => /medium\.com/.test(l.url));
  const released = P.releases.items.find(r => r.name === slugOf(p));
  return {
    "@type": "SoftwareSourceCode",
    "@id": `${SITE}${toolPath(p)}#code`,
    name: p.projectName,
    description: text,
    url: SITE + toolPath(p),
    codeRepository: repoUrl(p),
    ...(["Go", "C#", "Python"].includes(stack[0])
      ? {programmingLanguage: stack[0]}
      : {}),
    keywords: stack.join(", "),
    image: SITE + asset(p.image),
    author: {"@id": PERSON_ID},
    // Only the Apache-2.0 repos; the others are published all rights reserved.
    ...(p.license === "Apache-2.0"
      ? {license: "https://www.apache.org/licenses/LICENSE-2.0"}
      : {}),
    ...(release ? {version: release.url.split("/tag/v").pop()} : {}),
    ...(released ? {datePublished: isoDay(released.date)} : {}),
    ...(writeUp
      ? {
          subjectOf: {
            "@type": "BlogPosting",
            url: writeUp.url,
            author: {"@id": PERSON_ID}
          }
        }
      : {})
  };
}

// ---- Routes ----------------------------------------------------------------
const page = (id, fallback) => ({...fallback, ...(pages[id] || {})});
const home = page("about", {
  title: `${NAME} | ${greeting.role}`,
  description: clip(greeting.subTitle)
});
// About: the four track-record tiles and the first three tools.
const tiles = `<ul>${P.trackRecord.stats
  .map(s => `<li><a href="${s.href}">${esc(s.value)} ${esc(s.label)}</a></li>`)
  .join("")}</ul>`;
const picks = `<ul>${tools
  .slice(0, 3)
  .map(
    p =>
      `<li><a href="${toolPath(p)}">${esc(p.projectName)}</a>: ${esc(
        p.tagline || ""
      )} ${esc(p.headline || "")}</li>`
  )
  .join("")}</ul>`;

// Writing: same rule as src/pages/Blog/Blog.js.
const BUILD_TIME = process.env.REACT_APP_BUILD_TIME || new Date().toISOString();
const posts = P.articles
  .filter(
    a => a.url && Date.parse(a.publishAt || a.date) <= Date.parse(BUILD_TIME)
  )
  .sort((a, b) => (a.date < b.date ? 1 : -1));
// ---- Tool pages: case study sections, as on the page ------------------------
const STUDIES = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src", "data", "case-studies.json"), "utf8")
);
const paras = list => (list || []).map(t => `<p>${code(t)}</p>`).join("");
// Same badge text as statusLabel() in src/utils/projects.js.
const badge = p => {
  const release = (p.footerLink || []).find(l =>
    /\/releases\/tag\//.test(l.url)
  );
  return [
    release
      ? `Released ${release.url.split("/tag/").pop()}`
      : "Source available",
    p.license
  ]
    .filter(Boolean)
    .join(" · ");
};
// CompareBars as a plain table.
function table(p) {
  if (!p.compare && !p.score) return "";
  const rows = p.score
    ? [{label: p.score.label, display: `${p.score.value} of ${p.score.of}`}]
    : p.compare.rows;
  const caption = p.compare
    ? `<caption>${esc(p.compare.metric)}${
        p.compare.better ? ` · ${p.compare.better} is better` : ""
      }</caption>`
    : "";
  return `<table>${caption}<tbody>${rows
    .map(
      r =>
        `<tr><th scope="row">${esc(r.label)}</th><td>${esc(
          r.display
        )}</td></tr>`
    )
    .join("")}</tbody></table>`;
}
// Same picks as Related in src/pages/Projects/ToolPage.js.
function related(p) {
  const tags = p.tags || [];
  const near = tools
    .filter(t => t !== p && (t.tags || []).some(tag => tags.includes(tag)))
    .slice(0, 2)
    .map(t => `<a href="${toolPath(t)}">${esc(t.projectName)}</a>`);
  const pr = tags.includes("Kubernetes")
    ? upstream.pullRequests.find(x => (x.tags || []).includes("Kubernetes"))
    : null;
  const all = pr
    ? [
        ...near,
        `<a href="https://github.com/${pr.repo}/pull/${pr.number}">${esc(
          pr.project
        )} #${pr.number}</a>`
      ]
    : near;
  return all.length
    ? `<nav aria-label="Related">Related: ${all.join(" · ")}</nav>`
    : "";
}
function verify(p) {
  const v = p.verify;
  return `<h2>Try it and verify it</h2><p>Release assets: ${v.assets
    .map(a => `<code>${esc(a)}</code>`)
    .join(", ")}</p>${v.commands
    .map(c => `<pre><code>${esc(c)}</code></pre>`)
    .join("")}<p>Tested by a ${esc(v.ci)}.</p><p><a href="${esc(
    v.docs
  )}">Quick start on GitHub</a></p>`;
}
function toolBody(p, text, stack) {
  const slug = slugOf(p);
  const s = STUDIES[slug];
  const crumb = `<nav aria-label="Breadcrumb"><a href="/">~</a>/<a href="/projects/">projects</a>/<span aria-current="page">${esc(
    slug
  )}</span></nav>`;
  const img = p.image
    ? `<img src="${asset(p.image)}" alt="${esc(
        p.imageAlt || ""
      )}" width="800" height="450">`
    : "";
  const head = `${crumb}<h1>${esc(p.projectName)}</h1><p>${esc(
    badge(p)
  )}</p><p>${esc(p.tagline || "")}</p>${img}<p>${esc(p.headline || "")}</p>`;
  if (!s) {
    return `${head}<p>${esc(text)}</p>${
      p.limits ? `<p>Limits: ${esc(p.limits)}</p>` : ""
    }<p>Stack: ${esc(stack.join(", "))}</p>${links(
      p.footerLink || []
    )}${related(p)}`;
  }
  const section = (title, key, inner) =>
    `<h2>${title}</h2>${inner}${
      s.readme && s.readme[key]
        ? `<p><a href="${esc(
            repoUrl(p) + s.readme[key]
          )}">Full section on GitHub</a></p>`
        : ""
    }`;
  return `${head}${section("Problem", "problem", paras(s.problem))}${section(
    "Approach",
    "approach",
    paras(s.approach)
  )}${section("Result", "result", table(p) + paras(s.result))}${section(
    "Limits",
    "limits",
    paras([p.limits, ...(s.limits || [])])
  )}${s.buildsOn ? section("Builds on", "buildsOn", paras(s.buildsOn)) : ""}${
    p.verify ? verify(p) : ""
  }${links(p.footerLink || [])}${related(p)}`;
}

const toolSlugs = tools.map(slugOf);
const chip = repo =>
  toolSlugs.includes(repo)
    ? `<a href="/projects/${repo}/">About: ${esc(repo)}</a>`
    : `<a href="https://github.com/harshit3355/${esc(repo)}">About: ${esc(
        repo
      )}</a>`;

const routes = [
  {
    path: "/",
    ...home,
    jsonld: [
      {
        "@type": "WebSite",
        "@id": `${SITE}/#website`,
        name: NAME,
        url: `${SITE}/`
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE}/#profile`,
        url: `${SITE}/`,
        name: home.title,
        mainEntity: {"@id": PERSON_ID}
      },
      person
    ],
    body: `<h1>${esc(NAME)}</h1><p>${esc(
      greeting.speciality || ""
    )}</p><p>${esc(greeting.subTitle)}</p><h2>${esc(
      P.trackRecord.title
    )}</h2>${tiles}<h2>Selected tools</h2>${picks}<p><a href="/projects/">All ${
      bigProjects.projects.length
    } projects</a></p>`
  },
  {
    path: "/projects/",
    ...page("projects", {
      title: `${bigProjects.title} | ${NAME}`,
      description: clip(tools.map(p => p.projectName).join(", "))
    }),
    body: `<h1>${esc(bigProjects.title)}</h1>${bigProjects.projects
      .map(p => {
        const href = p.kind === "tool" ? toolPath(p) : repoUrl(p);
        // Grid tool cards show no description (the lead tool and the tool
        // pages do), as on the page.
        const gridTool = p.kind === "tool" && p !== tools[0];
        return `<h2><a href="${esc(href)}">${esc(p.projectName)}</a></h2>${
          p.headline ? `<p>${esc(p.headline)}</p>` : ""
        }${gridTool ? "" : `<p>${esc(splitStack(p.projectDesc).text)}</p>`}`;
      })
      .join("")}`
  },
  ...tools.map(p => {
    const {stack, text} = splitStack(p.projectDesc);
    const slug = slugOf(p);
    const og = fs.existsSync(path.join(BUILD, "og", `${slug}.jpg`));
    return {
      path: toolPath(p),
      title: p.seoTitle || `${p.projectName}: ${p.headline} | ${NAME}`,
      description: p.seoDescription || clip(`${p.headline}. ${text}`),
      image: og ? `/og/${slug}.jpg` : null,
      imageAlt: og ? p.imageAlt : null,
      jsonld: [
        toolLd(p),
        personRef,
        breadcrumbs([
          [NAME, "/"],
          [bigProjects.title, "/projects/"],
          [p.projectName, toolPath(p)]
        ])
      ],
      body: toolBody(p, text, stack)
    };
  }),
  {
    path: "/open-source/",
    ...page("open-source", {
      title: `${upstream.title} | ${NAME}`,
      description: clip(upstream.subtitle)
    }),
    body: `<h1>${esc(upstream.title)}</h1><p>${esc(upstream.subtitle)}</p>${[
      ...new Set(upstream.pullRequests.map(pr => pr.group))
    ]
      .map(
        group =>
          `<h2>${esc(group)}</h2><ul>${upstream.pullRequests
            .filter(pr => pr.group === group)
            .map(pr => {
              const gh = `https://github.com/${esc(pr.repo)}`;
              const link = `<a href="${gh}/pull/${pr.number}">${esc(pr.repo)}#${
                pr.number
              }</a>`;
              return `<li><h3>${esc(pr.project)}</h3><p>${code(
                pr.change
              )}</p><p>${
                pr.issue
                  ? `Reported in <a href="${gh}/issues/${pr.issue}">#${pr.issue}</a>, fixed in ${link}`
                  : link
              }, merged ${esc(pr.merged)}</p></li>`;
            })
            .join("")}</ul>`
      )
      .join("")}<p>${esc(upstream.total)}: <a href="${esc(
      upstream.fullListUrl
    )}">the full list</a></p>`
  },
  {
    path: "/resume/",
    ...page("resume", {
      title: `Experience and certifications | ${NAME}`,
      description: clip(greeting.subTitle)
    }),
    body: `<h1>Resume</h1><h2>Experience</h2><ul>${P.workExperiences.experience
      .map(j => `<li>${esc(j.role)}, ${esc(j.company)} (${esc(j.date)})</li>`)
      .join("")}</ul><h2>${esc(
      P.skillsSection.title
    )}</h2>${P.skillsSection.areas
      .map(
        a =>
          `<h3>${esc(a.title)}</h3>${a.points
            .map(point => `<p>${esc(point)}</p>`)
            .join("")}`
      )
      .join("")}<h2>Education</h2><ul>${P.educationInfo.schools
      .map(
        s =>
          `<li>${esc(s.subHeader)}, ${esc(s.schoolName)} (${esc(
            s.duration
          )})</li>`
      )
      .join("")}</ul><h2>${esc(
      P.achievementSection.title
    )}</h2><ul>${P.achievementSection.achievementsCards
      .map(c => `<li>${esc(c.title)}</li>`)
      .join("")}</ul>`
  },
  {
    path: "/blog/",
    ...page("blog", {
      title: `Blog | ${NAME}`,
      description: clip(P.blogSection.subtitle)
    }),
    body: `<h1>Writing</h1><p>${esc(P.blogSection.subtitle)}</p><ul>${posts
      .map(
        a =>
          `<li><a href="${esc(a.url)}">${esc(a.title)}</a> <time datetime="${
            a.date
          }">${a.date}</time>${a.repo ? ` ${chip(a.repo)}` : ""}</li>`
      )
      .join("")}</ul>`
  },
  {
    path: "/contact/",
    ...page("contact", {
      title: `Contact | ${NAME}`,
      description: `Profiles and contact for ${NAME}.`
    }),
    // The phone number is left out of the snapshot on purpose.
    body: `<h1>Contact</h1><h2>Profiles</h2>${links(
      [
        ["github", "GitHub"],
        ["linkedin", "LinkedIn"],
        ["medium", "Medium"]
      ]
        .filter(([k]) => social[k])
        .map(([k, name]) => ({name, url: social[k]}))
    )}<p>Coding practice: ${[
      ["leetcode", "LeetCode"],
      ["hackerrank", "HackerRank"],
      ["codechef", "CodeChef"]
    ]
      .filter(([k]) => social[k])
      .map(([k, name]) => `<a href="${esc(social[k])}">${name}</a>`)
      .join(" · ")}</p>`
  },
  {
    path: "/terminal/",
    ...page("terminal", {
      title: `Terminal | ${NAME}`,
      description: `${NAME}'s portfolio as a terminal.`
    }),
    noindex: true,
    body: `<h1>Terminal</h1>`
  }
];

// ---- Render ----------------------------------------------------------------
const template = fs
  .readFileSync(path.join(BUILD, "index.html"), "utf8")
  .replace(/<title>[\s\S]*?<\/title>/, "")
  .replace(
    /<meta (?:name|property)="(?:title|description|og:[^"]+|twitter:[^"]+)"[^>]*>/g,
    ""
  );
if (!template.includes('<div id="root"></div>')) {
  throw new Error('build/index.html has no empty <div id="root"></div>');
}

// A JPEG keeps the preview image small enough for every app (see seo-review.md).
const DEFAULT_IMAGE = "/og-image.jpg";
if (!fs.existsSync(path.join(BUILD, "og-image.jpg"))) {
  throw new Error("public/og-image.jpg is missing: every page uses it");
}

function headTags(r) {
  const url = SITE + r.path;
  const image = SITE + (r.image || DEFAULT_IMAGE);
  const alt = r.imageAlt || `${NAME}, ${greeting.role}`;
  const ld = r.jsonld
    ? `<script type="application/ld+json">${JSON.stringify({
        "@context": "https://schema.org",
        "@graph": r.jsonld
      }).replace(/</g, "\\u003c")}</script>`
    : "";
  return [
    `<title>${esc(r.title)}</title>`,
    `<meta name="description" content="${esc(r.description)}">`,
    `<link rel="canonical" href="${url}">`,
    r.noindex ? `<meta name="robots" content="noindex, follow">` : "",
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc(NAME)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${esc(r.title)}">`,
    `<meta property="og:description" content="${esc(r.description)}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(alt)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(r.title)}">`,
    `<meta name="twitter:description" content="${esc(r.description)}">`,
    `<meta name="twitter:image" content="${image}">`,
    `<meta name="twitter:image:alt" content="${esc(alt)}">`,
    ld
  ].join("");
}

function render(r) {
  return template
    .replace(/(<meta name="viewport"[^>]*>)/, `$1${headTags(r)}`)
    .replace(
      '<div id="root"></div>',
      `<div id="root">${nav}<main>${r.body}</main></div>`
    );
}

for (const r of routes) {
  const dir = path.join(BUILD, r.path);
  fs.mkdirSync(dir, {recursive: true});
  fs.writeFileSync(path.join(dir, "index.html"), render(r));
}

// Netlify serves build/404.html, with a 404 status, for any path with no file.
fs.writeFileSync(
  path.join(BUILD, "404.html"),
  render({
    path: "/404.html",
    title: `Page not found | ${NAME}`,
    description: "This page does not exist.",
    noindex: true,
    body: `<h1>Page not found</h1><p><a href="/">Go to the home page</a></p>`
  }).replace(/<link rel="canonical"[^>]*>/, "")
);

fs.writeFileSync(
  path.join(BUILD, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .filter(r => !r.noindex)
    .map(r => `  <url><loc>${SITE}${r.path}</loc></url>`)
    .join("\n")}\n</urlset>\n`
);
fs.writeFileSync(
  path.join(BUILD, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`
);

console.log(
  `prerender: ${routes.length} routes, sitemap.xml, robots.txt, 404.html`
);
