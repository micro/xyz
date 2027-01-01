"""Check XYZ product structure and edition boundaries without executing product code."""
from pathlib import Path
import json
import xml.etree.ElementTree as ET
import re

root = Path(__file__).parent
def check(name, slot, items):
    product = root/name
    icon = ET.parse(product/"icon.svg").getroot()
    if icon.tag != "{http://www.w3.org/2000/svg}svg" or not icon.get("viewBox") or not len(icon):
        raise ValueError(f"{name} missing SVG artwork")
    for pattern in ("README.md","apps/*/APP.md","agents/*/AGENT.md","workflows/*/WORKFLOW.md"):
        files = list(product.glob(pattern))
        if not files or any(not f.read_text().strip() for f in files):
            raise ValueError(f"{name} missing {pattern}")
    html, = (product/"apps").glob("*/*.html")
    if slot is None:
        if not html.read_text().strip():
            raise ValueError("Empty app")
        print(name, "live feed")
        return
    body, = re.findall(r'<script(?=[^>]*id="'+slot+r'")(?=[^>]*type="application/json")[^>]*>(.*?)</script>',html.read_text(),re.S)
    issue = json.loads((product/"edition.json").read_text() if body.strip()=="EDITION_JSON" else body)
    rows = issue[items]
    keys = [r.get("id") or r.get("url") for r in rows]
    if len(rows)!=3 or not all(keys) or len(set(keys))!=3 or not issue["date"]:
        raise ValueError(f"{name} invalid edition")
    print(name, issue["date"], len(rows), items)

if __name__=="__main__":
    for spec in [("reel","edition","picks"),("brief","issue","stories"),("wave","programme","tracks"),("pulse",None,None),("circles",None,None),("town",None,None),("scout",None,None),("atlas",None,None)]:
        check(*spec)
