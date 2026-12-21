from pathlib import Path

root = Path(__file__).resolve().parent
shared = root.parents[1] / "shared"
page = (root / "source.html").read_text()
for marker, source in [("STYLE", shared / "flagship.css"), ("COMMON", shared / "flagship.js"), ("APP", root / "app.js")]:
    page = page.replace("/* " + marker + " */", source.read_text())
(root / "index.html").write_text(page)
