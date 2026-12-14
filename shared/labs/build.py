import json
from pathlib import Path

def build(folder):
    shared = Path(__file__).parent
    meta = json.loads((folder/'app.json').read_text())
    page = (shared/'lab.html').read_text()
    for key, value in {
        'TITLE':meta['name'], 'SCENE':(folder/'scene.js').read_text(),
        'SHADER':(folder/'scene.glsl').read_text(),
        'ENGINE':(shared/'engine.js').read_text(),
        'SKY':(shared/'sky.glsl').read_text()
    }.items():
        page = page.replace('@@'+key+'@@',value)
    (folder/'index.html').write_text(page)
