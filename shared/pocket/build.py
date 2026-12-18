"""Build self-contained tools. The catalogue and checksums use the normal XYZ pipeline."""
from pathlib import Path
import html,json,re

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
families=['Images','Graphics','Documents','Text','Data','Time','Measure','Design','Media','Everyday']
colours=['#176257','#255b85','#a23c36','#65469d','#185666','#85491c','#22614d','#953e61','#3f5493','#28636b']
paths=[
'M14 15H50V49H14ZM14 42L25 29L34 38L42 31L50 39M40 23h2',
'M32 12L53 32L32 52L11 32ZM24 32H40M32 24V40',
'M18 11H38L48 21V53H18ZM37 12V22H47M25 32H40M25 40H36',
'M13 16H51M32 16V48M24 48H40M14 16V22M50 16V22',
'M24 17L10 32L24 47M40 17L54 32L40 47M35 13L29 51',
'M32 11A21 21 0 1 0 32 53A21 21 0 1 0 32 11M32 20V33L41 38',
'M12 40L40 12L52 24L24 52ZM21 32L26 37M28 25L35 32M35 18L40 23',
'M13 49L22 28L40 10L54 24L36 42ZM22 28L36 42M14 49L22 47L16 41',
'M11 29V35M19 21V43M27 13V51M35 24V40M43 18V46M51 27V37',
'M14 16H50V50H14ZM21 32L29 40L44 24']
def entries():
    for line in (HERE/'list.txt').read_text().splitlines():
        if line.startswith('# '):
            family=line[2:];continue
        # Explicit slots keep the shared family-module dispatch stable when
        # a utility is removed. There are no entries for removed apps.
        slot,name,desc=line.split('|',2)
        slug=re.sub('[^a-z0-9]+','-',name.lower()).strip('-')
        yield slug,name,desc,family,int(slot)
def metadata(item):
    slug,name,desc,family,n=item
    j=families.index(family)
    colour=colours[j]
    art=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="{colour}"/><path d="{paths[j]}" fill="none" stroke="white" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="{12+n*4}" cy="58" r="2" fill="#ffd696"/></svg>'
    data=dict(slug=slug,name=name,description=desc,tags='utilities,'+family.lower(),icon=art,requires_mu=slug=='live-poll')
    if slug=='word-frequency':data['superseded_by']='word-counter'
    if data['requires_mu']:data['requirements']='Uses public records on this Mu server. Sign in to vote.'
    return data
def build(root):
    a=json.loads((root/'app.json').read_text())
    slug=a['slug']
    if slug=='unix-time':
        (root/'index.html').write_text((HERE/'unix-time.html').read_text())
        return
    _,_,_,family,n=next(x for x in entries() if x[0]==slug)
    group=family.lower()
    if group=='graphics':group='images';n+=10
    if slug=='pdf-editor':group='pdf'
    logic=(root/'app.js').read_text() if slug=='meeting-notes' else (HERE/('word-counter.js' if slug=='word-counter' else group+'.js')).read_text()
    note='Runs in this browser. Your input stays on this device.'
    if slug=='meeting-notes':note='Local unless you choose to send your notes to Micro.'
    if slug=='live-poll':note='Shared on your Mu server. No private polls.'
    if group=='pdf' or group=='documents' and n<4:
        # Bundle locally. No CDN, external scripts, network requests or eval.
        packed=(HERE/'engine.gz.b64').read_text().strip()
        logic="""(async()=>{
const data=Uint8Array.from(atob('"""+packed+"""'),x=>x.charCodeAt(0))
const decoded=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
const script=document.createElement('script')
script.textContent=await new Response(decoded).text()
document.head.append(script)
const {PDFDocument,degrees}=window.PDFLib
"""+logic+"""
})().catch(err=>msg.textContent='Unable to load PDF tools. '+err.message)
"""
    specialist={
        'csv-viewer':'dataset-brief','text-compare':'document-analyst',
        'plain-text-editor':'document-review','markdown-preview':'documentation-writer',
        'word-counter':'writing-tutor','teleprompter':'script-writer','reading-view':'reading-tutor',
        'csv-to-json':'csv-analyst','json-formatter':'data-analyst','invoice-maker':'invoicing-assistant',
        'letter-writer':'copywriter'
    }.get(slug)
    if specialist:
        kind='workflows' if specialist in ('meeting-follow-up','dataset-brief','document-review') else 'agents'
        note='Local until you choose to send input to a specialist.'
        logic+='\n'+(HERE/'specialist.js').read_text().replace('__KIND__',kind).replace('__SPECIALIST__',specialist)
    page=(HERE/'page.html').read_text()
    for key,value in dict(N=str(n),COLOUR=colours[families.index(family)],ICON=a['icon'],FAMILY=family,TITLE=html.escape(a['name']),DESC=html.escape(a['description']),NOTE=note,SLUG=slug,LOGIC=logic).items():
        page=page.replace('__'+key+'__',value)
    assert len(page.encode())<255*1024
    (root/'index.html').write_text(page)
if __name__=='__main__':
    for item in entries():
        a=metadata(item)
        root=ROOT/'apps'/a['slug']
        root.mkdir(exist_ok=True)
        if (root/'app.json').exists() and 'shared.pocket' not in (root/'build.py').read_text():raise ValueError(root)
        (root/'app.json').write_text(json.dumps(a,indent=2,ensure_ascii=False)+'\n')
        (root/'build.py').write_text("""from pathlib import Path
import sys
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root.parents[1]))
from shared.pocket.build import build
build(root)
""")
        (root/'test.cjs').write_text("require('../../shared/pocket/test.cjs')(__dirname)\n")
        build(root)
