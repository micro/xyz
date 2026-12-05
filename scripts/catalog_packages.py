#!/usr/bin/env python3
"""Build installable packages and extend the live catalogue index."""
import hashlib,json,os
from pathlib import Path
from publish import prepare
ROOT=Path(__file__).resolve().parents[1]

def build():
 catalog=json.loads((ROOT/'catalog.json').read_text())
 packages=ROOT/'packages'
 packages.mkdir(exist_ok=True)
 # A fork can serve these assets itself. Code is installed locally; large
 # audio/image assets remain external and are declared in the index.
 base=os.environ.get('XYZ_ASSETS_BASE','https://cdn.jsdelivr.net/gh/micro/xyz@main').rstrip('/')
 for entry in catalog:
  slug=entry['slug']
  assets=None
  if slug=='arabic-basics': assets=base+'/apps/'+slug+'/content/arabic-audio/'
  if slug=='world-explorer': assets=base+'/apps/'+slug+'/content/'
  package=prepare(slug,'create',False,assets)
  if slug=='story-time-library':
   package['html']=package['html'].replace('const runtimeBase="https://micro.mu";', 'const runtimeBase="";')
  package['html']='<!-- Micro XYZ\n'+(ROOT/'LICENSE').read_text()+'-->\n'+package['html']
  payload=(json.dumps(package,ensure_ascii=False,separators=(',',':'))+'\n').encode()
  digest=hashlib.sha256(payload).hexdigest()
  path='packages/'+slug+'-'+digest[:16]+'.json'
  (ROOT/path).write_bytes(payload)
  entry.update(package=path,sha256=digest,version=digest[:12])
  if assets:entry['requirements']='Uses externally hosted '+('audio' if slug=='arabic-basics' else 'images')+'.'
  elif entry.get('requirements'):pass
  elif entry['requires_mu']:entry['requirements']='Uses Mu services; some requests may require sign-in or credits.'
  elif slug=='story-time-library':entry['requirements']='Video playback uses Mu and third-party video providers.'
 (ROOT/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':build()
