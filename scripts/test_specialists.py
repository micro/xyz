"""Validate definitions and optionally score saved results. Never calls a model or wallet."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PILOT = json.loads((ROOT / 'pilot.json').read_text())
URL = r'https?://[^\s]+'
CHECKS = {
    'app-builder': [r'<html\b', r'<button\b', r'<script\b', r'reset', r'start'],
    'company-researcher': [r'raspberry pi', URL, r'20\d\d'],
    'competitor-analyst': [r'trello', r'asana', URL, r'free'],
    'market-researcher': [r'(UK|United Kingdom)', URL, r'20\d\d', r'(estimate|uncertain|range|limitation)'],
    'document-analyst': [r'\b30\b', r'900', r'12 May|May 12', r'installation'],
    'travel-planner': [r'York', r'£', r'rain|indoor', URL],
    'news-analyst': [r'rail|train', URL, r'20\d\d'],
    'product-researcher': [r'£', URL, r'reader|kindle|kobo'],
    'feedback-analyst': [r'export', r'font|text size', r'\b(2|two)\b'],
    'data-analyst': [r'\b100\b', r'\b25\b'],
}


def definitions(kind):
    entries = {}
    for p in sorted(ROOT.glob(f'{kind}s/*/{kind.upper()}.md')):
        slug = p.parent.name
        assert re.fullmatch('[a-z][a-z0-9-]{0,59}', slug), p
        prefix, header, body = p.read_text().split('---\n', 2)
        meta = json.loads(header)
        assert not prefix and body.strip() and p.stat().st_size <= 16384, p
        assert all(meta[k].strip() for k in ('name', 'description', 'example')), p
        assert len(meta['description']) <= 400 and isinstance(meta['services'], list), p
        assert set(meta['services']) <= {'web', 'places', 'news', 'weather'}, p
        entries[slug] = (meta, body.strip())
    return entries


def check():
    from studio_brief import snapshot
    brief = json.loads(snapshot("Planning", ["shared-list"]))
    assert brief["pending_public_work"] == ["shared-list"]
    slugs = set(sum(brief["categories"].values(), [])) | set(brief["other_catalogue_entries"])
    assert slugs == {app["slug"] for app in json.loads((ROOT / "catalog.json").read_text())}
    try:
        snapshot("界" * 5000, [])
    except ValueError:
        pass
    else:
        raise AssertionError("Mu input limit must count bytes")
    agents, workflows = definitions('agent'), definitions('workflow')
    assert len(agents) >= 100 and len(workflows) >= 10
    assert set(CHECKS) == set(PILOT) <= agents.keys()
    for name, policy in PILOT.items():
        assert 1 <= policy['cents'] <= 10000
        assert policy.get('publish', False) == (name == 'app-builder')
    for slug, (meta, body) in workflows.items():
        lines = body.splitlines()
        assert 1 <= len(lines) <= 5 and not meta['services'], slug
        for i, line in enumerate(lines, 1):
            match = re.fullmatch(rf'{i}\. ([a-z0-9-]+) \| (.+)', line)
            assert match and match[1] in agents, (slug, line)
    print(len(agents), 'agents,', len(workflows), 'workflows,', len(CHECKS), 'pilot cases')
    return agents


if __name__ == '__main__':
    entries = check()
    if len(sys.argv) == 2:
        folder = Path(sys.argv[1])
        failed = []
        for name, patterns in CHECKS.items():
            answer = (folder / (name + '.txt')).read_text()
            missing = [p for p in patterns if not re.search(p, answer, re.I)]
            if missing:
                failed.append((name, missing))
        if failed:
            raise SystemExit(str(failed))
        print('Output smoke checks passed. Verify sources, arithmetic and app behaviour manually.')
