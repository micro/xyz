"""Render one standalone creator app with no external dependencies."""
from pathlib import Path
import json

def build(root):
    app = json.loads((root/'app.json').read_text())
    config = json.loads((root/'config.json').read_text())
    config.update(slug=app['slug'], name=app['name'])
    page = (Path(__file__).parent/'creator.html').read_text()
    page = page.replace('LINKS_HERE', (Path(__file__).parent/'app-links.js').read_text())
    from html import escape
    page = page.replace('NAME_HERE', escape(app['name'])).replace('ABOUT_HERE', escape(app['description']))
    page = page.replace('ACCENT_HERE', config['accent']).replace('CONFIG_HERE', json.dumps(config).replace('<', r'\u003c'))
    (root/'index.html').write_text(page)
