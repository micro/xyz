from pathlib import Path

app = Path(__file__).resolve().parent
storage = (app.parents[1] / 'shared/storage.js').read_text()
source = (app / 'page.html').read_text()
(app / 'index.html').write_text(source.replace('/* storage */', storage))
