from pathlib import Path

root = Path(__file__).resolve().parent
page = (root / 'source.html').read_text()
(root / 'index.html').write_text(page.replace('/* APP */', (root.parents[1] / 'shared/app-links.js').read_text() + (root / 'app.js').read_text()))
