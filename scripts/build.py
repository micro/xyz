#!/usr/bin/env python3
"""Regenerate all apps, the catalogue and the standalone launch page."""
from pathlib import Path
import subprocess,sys,json,html
ROOT=Path(__file__).resolve().parents[1]
selected=sys.argv[1:]
metadata={}
for directory in sorted((ROOT/'apps').iterdir()):
 if not directory.is_dir() or not (directory/'app.json').exists():continue
 a=json.loads((directory/'app.json').read_text())
 if not selected or directory.name in selected:
  subprocess.run([sys.executable,str(directory/'build.py')],check=True,cwd=ROOT)
 metadata[a['slug']]=a
if set(selected)-set(metadata):raise SystemExit('Unknown app: '+', '.join(set(selected)-set(metadata)))
placements=json.loads((ROOT/'placements.json').read_text())
for role,slugs in placements.items():
 if set(slugs)-set(metadata):raise SystemExit('Unknown '+role+' app')
 if any(metadata[slug].get('retired') for slug in slugs):raise SystemExit('Retired '+role+' app')
catalog=[]
for slug,a in sorted(metadata.items()):
 catalog.append({k:a[k] for k in ('slug','name','description','tags','icon')}|{'path':'apps/'+slug+'/index.html','requires_mu':a.get('requires_mu',slug=='wiki-explorer')}|({'requirements':a['requirements']} if a.get('requirements') else {}))
 if a.get('retired'):catalog[-1]['retired']=True
 if a.get('superseded_by'):
  target=a['superseded_by']
  if target not in metadata or target==slug or (metadata[target].get('superseded_by') or metadata[target].get('retired')):raise ValueError('Invalid replacement for '+slug)
  catalog[-1]['superseded_by']=target
 roles=[role for role,entries in placements.items() if slug in entries]
 if roles:catalog[-1]['placements']=roles
(ROOT/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n')
groups=json.loads((ROOT/'categories.json').read_text())
visible=[a for a in catalog if not a.get('superseded_by') and not a.get('retired')]
categories={slug:name for name,slugs in groups.items() for slug in slugs}
if set(categories)!={a['slug'] for a in visible} or len(categories)!=sum(map(len,groups.values())):
 raise ValueError('List each active app exactly once in categories.json')
options=''.join('<option>'+html.escape(name)+'</option>' for name in groups)
links=''.join('<a class="card" href="'+html.escape(a['path'])+'" data-category="'+html.escape(categories[a['slug']])+'"><h2>'+html.escape(a['name'])+'</h2><p>'+html.escape(a['description'])+'</p><small>'+html.escape(categories[a['slug']])+' · '+('Requires Mu' if a['requires_mu'] else 'Runs independently')+'</small></a>' for a in visible)
(ROOT/'index.html').write_text('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Micro XYZ</title><style>*{box-sizing:border-box}body{margin:0;background:#faf7ef;color:#24382f;font:17px/1.5 system-ui}main{max-width:1100px;margin:auto;padding:32px 20px}h1{font-size:3rem;margin:0}h2{font-size:1.3rem;margin:0}nav{margin:24px 0}a{color:inherit}form{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:20px}input{flex:2 1 230px}select{flex:1 1 160px}input,select{min-width:0;font:inherit;background:white;color:inherit;padding:14px;border:1px solid #b2c4be;border-radius:12px;margin:0}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:18px}.card{display:block;background:white;border-radius:20px;padding:24px;text-decoration:none;box-shadow:0 3px 16px #24382f0d}.card[hidden]{display:none}.card:hover{background:#eef2e9}:focus-visible{outline:3px solid #9b5c10;outline-offset:4px}small{color:#53675c}</style><main><h1>Micro XYZ</h1><p>Open apps for learning and everyday life. Run, change and share them.</p><nav><a href="https://github.com/micro/xyz">Source and contribution guide</a></nav><form role="search"><input type="search" aria-label="Filter apps" placeholder="Find an app"><select aria-label="Category"><option value="">All categories</option>'+options+'</select></form><section>'+links+'</section><p hidden id="empty">No apps match your search.</p></main><script>const filter=document.querySelector("input"),cards=[...document.querySelectorAll(".card")];const category=document.querySelector("select");function update(){const q=filter.value.toLowerCase().trim();for(const card of cards)card.hidden=(category.value!==""&&category.value!==card.dataset.category)||!card.textContent.toLowerCase().includes(q);document.getElementById("empty").hidden=cards.some(c=>!c.hidden)}filter.oninput=category.onchange=update;filter.form.onsubmit=e=>e.preventDefault();window.onpageshow=update;update()</script></html>')
print('Built',len(catalog),'apps and the standalone catalogue')

from catalog_packages import build as build_packages
build_packages()
