from pathlib import Path

here = Path(__file__).resolve().parent
shell = (here.parents[1] / 'shared' / 'task.html').read_text()
storage = (here.parents[1] / 'shared' / 'storage.js').read_text()
body = (here / 'body.html').read_text().replace('<script>', '<script>' + storage, 1)
(here / 'index.html').write_text(shell.replace('TASK_TITLE', 'Home Maintenance').replace('TASK_COLOR', '#315d54').replace('TASK_BODY', body))
