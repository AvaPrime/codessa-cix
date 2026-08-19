from pathlib import Path
import re
import sys

root = Path("/workspace")
missing = []
files = (
    list(root.glob("*.md"))
    + list(root.glob("docs/**/*.md"))
    + list(root.glob("contracts/*.md"))
    + list(root.glob("schemas/*.md"))
    + list(root.glob("examples/*.md"))
    + list(root.glob("tests/*.md"))
)
for md in files:
    text = md.read_text()
    for match in re.finditer(r"\[([^\]]+)\]\(([^)]+)\)", text):
        href = match.group(2).split("#")[0].split("?")[0]
        if not href or href.startswith("http") or href.startswith("mailto:"):
            continue
        target = (md.parent / href).resolve()
        if not target.exists():
            missing.append(f"{md.relative_to(root)} -> {href}")
if missing:
    print("BROKEN")
    print("\n".join(missing))
    sys.exit(1)
print(f"ok {len(files)} markdown files, all relative links resolve")
