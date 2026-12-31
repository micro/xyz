"""Assemble a private Micro build. Nothing is uploaded."""
import json
from pathlib import Path
from datetime import date
from urllib.parse import urlsplit

root = Path(__file__).parent

def build(issue):
    date.fromisoformat(issue["date"])
    def check(record, fields):
        for field in fields:
            if not isinstance(record[field], str) or not record[field].strip():
                raise ValueError(field)
    check(issue, ["title", "summary"])
    stories = issue["stories"]
    if len(stories) != 3 or len({s["url"] for s in stories}) != 3:
        raise ValueError("Expected three distinct sources")
    for s in stories:
        check(s, ["section", "title", "body", "url"])
        link = urlsplit(s["url"])
        if link.scheme != "https" or not link.hostname or link.username is not None:
            raise ValueError("Invalid source")
    template = (root/"apps/reader/template.html").read_text()
    if template.count("EDITION_JSON") != 1:
        raise ValueError("Missing edition slot")
    return template.replace("EDITION_JSON", json.dumps(issue).replace("<", r"\u003c"))

if __name__ == "__main__":
    print(build(json.loads((root/"edition.json").read_text())))
