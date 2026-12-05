"""SEO check for a prerendered build. Usage: python seo_check.py build https://harshit-portfolio-3355.netlify.app
Exit code 1 when a problem is found."""
import html, json, os, re, sys

BUILD, SITE = sys.argv[1], sys.argv[2].rstrip("/")
CASE_STUDIES = {"rollouts-plugin-metric-sequential", "kql-cutover", "vpa-recommender-oom-budget",
                "sigverify-conformance", "argocd-crd-health"}
bad = []
get = lambda s, p: (lambda m: html.unescape(m.group(1)) if m else None)(re.search(p, s))

pages = {}
for root, _, files in os.walk(BUILD):
    for f in files:
        if f.endswith(".html") and not f.startswith("google"):
            rel = "/" + os.path.relpath(os.path.join(root, f), BUILD).replace(os.sep, "/")
            pages[rel] = open(os.path.join(root, f), encoding="utf-8").read()

titles, indexable = {}, set()
for rel, s in sorted(pages.items()):
    head, body = s.split("</head>")[0], s.split('<div id="root">', 1)[-1].split("</main>")[0]
    path = rel[: -len("index.html")] if rel.endswith("index.html") else rel
    title, desc = get(head, r"<title>(.*?)</title>"), get(head, r'<meta name="description" content="([^"]*)"')
    canon, og = get(head, r'<link rel="canonical" href="([^"]*)"'), get(head, r'<meta property="og:image" content="([^"]*)"')
    noindex = "noindex" in (get(head, r'<meta name="robots" content="([^"]*)"') or "")
    words = len(re.sub(r"<[^>]+>", " ", body).split())
    print(f"{rel:55} words={words:4} {'NOINDEX' if noindex else ''}")
    if len(re.findall(r"<h1[\s>]", body)) != 1:
        bad.append(f"{rel}: snapshot must have exactly one h1")
    if not og or not os.path.exists(os.path.join(BUILD, og.replace(SITE, "").lstrip("/"))):
        bad.append(f"{rel}: og:image missing on disk: {og}")
    if rel == "/404.html":
        if canon or not noindex:
            bad.append("404.html must be noindex with no canonical")
    elif canon != SITE + path:
        bad.append(f"{rel}: canonical {canon} != {SITE + path}")
    if not noindex:
        indexable.add(SITE + path)
        titles.setdefault(title, []).append(rel)
        if not title or len(title) > 60 or not desc or len(desc) > 160:
            bad.append(f"{rel}: title {len(title or '')} chars, description {len(desc or '')} chars (max 60 / 160)")
    for raw in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
        try:
            data = json.loads(raw)
        except json.JSONDecodeError as e:
            bad.append(f"{rel}: JSON-LD does not parse: {e}")
            continue
        nodes = data.get("@graph", [data])
        ids = {n.get("@id") for n in nodes}
        refs = set(re.findall(r'\{"@id":\s*"([^"]+)"\}', json.dumps(data)))
        for ref in sorted(refs - ids):
            bad.append(f"{rel}: JSON-LD references {ref} but no node on this page has that @id")
    slug = path.strip("/").split("/")[-1]
    if path.startswith("/projects/") and slug in CASE_STUDIES:
        if words < 350:  # 250+ words of case study plus the existing card text
            bad.append(f"{rel}: case-study snapshot has only {words} words")
        if len(re.findall(r"<h2[\s>]", body)) < 4:
            bad.append(f"{rel}: case-study snapshot has fewer than 4 h2 sections")

for t, rels in titles.items():
    if len(rels) > 1:
        bad.append(f"duplicate title {t!r} on {rels}")
locs = set(re.findall(r"<loc>(.*?)</loc>", open(os.path.join(BUILD, "sitemap.xml"), encoding="utf-8").read()))
if locs != indexable:
    bad.append(f"sitemap differs from indexable pages: extra {locs - indexable}, missing {indexable - locs}")
if f"Sitemap: {SITE}/sitemap.xml" not in open(os.path.join(BUILD, "robots.txt"), encoding="utf-8").read():
    bad.append("robots.txt has no absolute Sitemap line")

print("\n" + ("\n".join("PROBLEM: " + b for b in bad) if bad else "no problems found"))
sys.exit(1 if bad else 0)
