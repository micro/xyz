"""Run independently scoped app tests and repository publishing checks."""
from pathlib import Path
import subprocess,sys
ROOT=Path(__file__).resolve().parents[1]
subprocess.run([sys.executable,str(ROOT/'scripts/test_publish.py')],check=True)
subprocess.run([sys.executable,str(ROOT/'scripts/test_catalog.py')],check=True)
subprocess.run([sys.executable,str(ROOT/"scripts/test_specialists.py")],check=True)
for app in sorted((ROOT/'apps').iterdir()):
 if not (app/'app.json').exists():continue
 subprocess.run(['node',str(app/'test.cjs')],check=True)
 if (app/'content/validate.py').exists():subprocess.run([sys.executable,str(app/'content/validate.py')],check=True)
subprocess.run(['node','--test',str(ROOT/'scripts/test_progress.cjs')],check=True)
# Verify the standalone catalogue and moved media actually resolve over HTTP.
import functools,http.server,json,threading,urllib.request
class QuietHandler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(QuietHandler,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 paths=[a['path'] for a in json.loads((ROOT/'catalog.json').read_text())]
 paths += [str(p.relative_to(ROOT)) for pattern in ['apps/*/content/*.jpg','apps/*/content/arabic-audio/*.mp3'] for p in ROOT.glob(pattern)]
 for path in paths:
  with urllib.request.urlopen('http://127.0.0.1:'+str(server.server_port)+'/'+path) as response:
   assert response.status==200,path
   assert response.read()==(ROOT/path).read_bytes(),path
 print('PASS: all catalogue pages and moved image/audio assets resolve on a static server')
finally:server.shutdown();server.server_close()
