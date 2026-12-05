from pathlib import Path
root=Path(__file__).resolve().parent
storage=(root.parents[1]/'shared/storage.js').read_text()
(root/'index.html').write_text((root/'source.html').read_text().replace('<script>','<script>'+storage,1))
