"""Lists case-study sentences of 8+ words that also appear in the tool's README.
Usage: python readme_overlap.py src/data/case-studies.json   (needs gh, signed in)"""
import base64, json, re, subprocess, sys

norm = lambda s: " ".join(re.sub(r"[`*_\[\]()#>|]", " ", s).lower().split())
sentences = lambda text: [norm(x) for x in re.split(r"(?<=[.!?])\s+|\n+", text) if len(norm(x).split()) >= 8]
found = 0
for repo, study in json.load(open(sys.argv[1], encoding="utf-8")).items():
    raw = subprocess.run(["gh", "api", f"repos/harshit3355/{repo}/readme", "--jq", ".content"],
                         capture_output=True, text=True, check=True).stdout
    readme = set(sentences(base64.b64decode(raw).decode("utf-8")))
    text = " ".join(p for k in ("problem", "approach", "result", "limits", "buildsOn") for p in study.get(k, []))
    for s in sentences(text):
        if s in readme:
            found += 1
            print(f"{repo}: copied from README: {s}")
print(f"{found} copied sentences")
sys.exit(1 if found else 0)
