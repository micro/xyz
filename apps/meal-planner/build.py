from pathlib import Path
import sys,json
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root.parents[1]/'shared'))
from build import build
m=json.loads((root/'app.json').read_text())
build(root,m['slug'],m['name'],m['description'],m['tags'],'○',(root/'body.html').read_text(),(root/'app.js').read_text(),'.primary:hover{background:#1f503e}input,textarea{font:inherit;width:100%;padding:12px;border:1px solid #aabbb0;border-radius:10px;box-sizing:border-box}.meal{margin:20px 0}.check-row{display:flex;gap:12px;align-items:center}.check-row input{width:24px;height:24px}.check-row span{flex:1}')
