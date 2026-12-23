"""Print public catalogue context for Mu's Studio Commission workflow."""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def snapshot(focus, pending, root=ROOT):
    def read(name):
        return json.loads((root / name).read_text(encoding="utf-8"))

    apps = {a["slug"]: a for a in read("catalog.json")}
    categories = read("categories.json")
    placed = {slug for group in categories.values() for slug in group}
    if placed - apps.keys():
        raise ValueError("Category contains an unknown app")
    context = {
        "focus": focus,
        "pending_public_work": pending or None,
        "categories": categories,
        "other_catalogue_entries": sorted(apps.keys() - placed),
        "placements": read("placements.json"),
        "requires_mu": sorted(k for k, a in apps.items() if a["requires_mu"]),
        "scope": "Source snapshot only. Check open work and live availability before commissioning.",
    }
    result = json.dumps(context, ensure_ascii=False, separators=(",", ":"))
    if len(result.encode()) > 12000:
        raise ValueError("Input exceeds Mu workflow limit. Reduce supplied context.")
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--focus", default="Recurring needs across the portfolio")
    parser.add_argument("--pending", action="append", help="Public job slug or PR reference")
    args = parser.parse_args()
    print(snapshot(args.focus, args.pending))
