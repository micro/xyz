from pathlib import Path

here = Path(__file__).resolve().parent
shell = (here.parents[1] / 'shared' / 'task.html').read_text()
(here / 'index.html').write_text(shell.replace('TASK_TITLE', 'Weekly Spelling').replace('TASK_COLOR', '#554790').replace('TASK_BODY', (here / 'body.html').read_text()))
