#!/usr/bin/env python3
"""Publish a checked-in app through Mu's existing Apps service."""
import argparse,json,os,re,sys,urllib.request,urllib.parse,urllib.error
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]

def prepare(slug,action,public,assets_base,server="https://micro.mu"):
 catalog=json.loads((ROOT/'catalog.json').read_text())
 app=next((a for a in catalog if a['slug']==slug),None)
 if not app:raise ValueError('Unknown app slug; see catalog.json')
 if public and action!='create':raise ValueError('--public only applies to new apps; edit preserves visibility')
 source=(ROOT/app['path']).read_text()
 if slug=='arabic-basics':
  if not assets_base:raise ValueError('Arabic requires --assets-base pointing to a public copy of apps/arabic-basics/content/arabic-audio/')
  validate_url(assets_base)
  source,count=re.subn(r'const audioBase="[^"]*";',lambda _: 'const audioBase='+json.dumps(assets_base.rstrip('/')+'/')+';',source,count=1)
  if count!=1:raise ValueError('Could not locate Arabic audio URL; rebuild the app')
 if slug=='story-time-library':
  validate_url(server)
  source=re.sub(r'const runtimeBase="[^"]*";',lambda _: 'const runtimeBase='+json.dumps(server.rstrip('/'))+';',source,count=1)
 if slug=='world-explorer':
  if not assets_base:raise ValueError('World Explorer requires --assets-base pointing to public apps/world-explorer/content/ images')
  validate_url(assets_base)
  source,count=re.subn(r'const imageBase="[^"]*";',lambda _: 'const imageBase='+json.dumps(assets_base.rstrip('/')+'/')+';',source,count=1)
  if count!=1:raise ValueError('Could not locate image URL; rebuild the app')
 if len(source.encode())>256*1024:raise ValueError('App exceeds Mu’s 256 KiB limit')
 payload={'slug':slug,'name':app['name'],'description':app['description'],'html':source,'tags':app.get('tags',''),'icon':app.get('icon','')}
 if action=='create':payload.update(public=public,private=not public,price=0)
 return payload

def validate_url(url):
 p=urllib.parse.urlsplit(url)
 if not p.netloc or p.username or p.password or p.query or p.fragment:raise ValueError('Use a server/asset URL without credentials, query or fragment')
 if p.scheme!='https' and not(p.scheme=='http' and p.hostname in ('localhost','127.0.0.1','::1')):raise ValueError('HTTPS is required except for localhost development')
 return url.rstrip('/')

class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args,**kwargs):return None

def main(argv=None):
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('--output',help='Write a private JSON app package for browser installation; no token needed');p.add_argument('slug');p.add_argument('--server',required=True);p.add_argument('--action',choices=['create','edit'],default='create');p.add_argument('--assets-base');p.add_argument('--public',action='store_true');p.add_argument('--write',action='store_true')
 a=p.parse_args(argv)
 try:
  server=validate_url(a.server);payload=prepare(a.slug,a.action,a.public,a.assets_base,server)
  if a.output:
   if a.write or a.action!='create' or a.public:raise ValueError('--output requires private create mode without --write')
   Path(a.output).write_text(json.dumps(payload,ensure_ascii=False)+'\n')
   print('Saved private app package: '+a.output)
   return 0
  endpoint=server+'/api/v1/apps/'+a.action
  print(('Publish' if a.write else 'Dry run')+': '+a.slug+' → '+endpoint)
  print('HTML bytes:',len(payload['html'].encode()))
  if not a.write:return 0
  token=os.environ.get('MU_TOKEN','')
  if not token:raise ValueError('Set MU_TOKEN to a token with Apps service permission')
  req=urllib.request.Request(endpoint,data=json.dumps(payload).encode(),headers={'Authorization':'Bearer '+token,'Content-Type':'application/json'},method='POST')
  with urllib.request.build_opener(NoRedirect()).open(req,timeout=45) as rsp:result=json.load(rsp)
  if result.get('error'):raise ValueError('Mu returned an error; no automatic retry was attempted')
  print('Mu accepted the '+a.action+' request. Open '+server+'/apps/'+a.slug+' to verify.')
  return 0
 except urllib.error.HTTPError as e:
  print('Mu returned HTTP '+str(e.code)+'. No automatic retry or redirect was attempted.',file=sys.stderr);return 1
 except (ValueError,OSError) as e:print(str(e),file=sys.stderr);return 1

if __name__=='__main__':raise SystemExit(main())
