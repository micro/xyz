"""Build Wave from a validated running order."""
from pathlib import Path
from datetime import date
import json
import re

root = Path(__file__).parent

def build(data):
    date.fromisoformat(data["date"])
    for key in ("title", "intro"):
        if not isinstance(data[key], str) or not data[key].strip():
            raise ValueError(key)
    tracks = data["tracks"]
    if len(tracks) != 3 or len({t["id"] for t in tracks}) != 3:
        raise ValueError("Three different tracks required")
    for track in tracks:
        if not re.fullmatch(r"[A-Za-z0-9_-]{11}", track["id"]):
            raise ValueError("Invalid media ID")
        for key in ("title", "channel", "note"):
            if not isinstance(track[key], str) or not track[key].strip():
                raise ValueError(key)
    template = (root/"apps/radio/template.html").read_text()
    if template.count("EDITION_JSON") != 1:
        raise ValueError("Missing programme slot")
    return template.replace("EDITION_JSON", json.dumps(data).replace("<", r"\u003c"))

if __name__ == "__main__":
    print(build(json.loads((root/"edition.json").read_text())))
