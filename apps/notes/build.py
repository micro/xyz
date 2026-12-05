from pathlib import Path
root=Path(__file__).resolve().parent
(root/'index.html').write_text((root/'source.html').read_text())
