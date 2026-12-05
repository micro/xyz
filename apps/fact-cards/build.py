from pathlib import Path
import sys,json,html
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parents[1]/"shared"))
from build import build as render,APPS
def build(*args,**kwargs):return render(ROOT,*args,**kwargs)
import gzip,base64
CONTENT=ROOT/"content"
apps=APPS
CSS='''input[type=search]{font:inherit;width:100%;min-width:0;padding:12px 14px;border:0;border-radius:14px;background:#e9efe8;color:#253d37}.controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;align-items:end}.controls label{margin:0}.controls select{width:100%;max-width:100%}.arabic{font-family:"Noto Naskh Arabic","Amiri",serif;font-size:clamp(2.4rem,8vw,4rem);line-height:1.9;text-align:center;overflow-wrap:anywhere;margin:20px 0}.translit{text-align:center;font-size:1.2rem;color:#695b46}#choices{margin:16px 0}#picture{padding:8px;font-size:2rem}.row{margin-top:12px}'''
def build_facts():
 facts=json.loads((CONTENT/'fact-library.json').read_text())
 starters=json.loads((ROOT/'facts.json').read_text())
 # Retain the original approachable starter cards within the category totals.
 for cat in set(c[0] for c in starters):
  addition=[c+['Starter facts'] for c in starters if c[0]==cat]
  indices=[i for i,c in enumerate(facts) if c[0]==cat]
  for index,card in zip(indices,addition):facts[index]=card
 counts={c:sum(f[0]==c for f in facts) for c in dict.fromkeys(f[0] for f in facts)}
 options='<option>All topics</option>'+''.join('<option value="'+html.escape(c)+'">'+html.escape(c)+' · '+str(n)+'</option>' for c,n in counts.items())
 packed=base64.b64encode(gzip.compress(json.dumps(facts,ensure_ascii=False,separators=(',',':')).encode(),mtime=0)).decode()
 body='''<p class="note" id="total">Opening the fact library…</p><div class="controls"><label>Category<select id="topic">'''+options+'''</select></label><label>Subject<select id="subtopic"><option>All subjects</option></select></label><label>Find a fact<input type="search" id="search" placeholder="For example, ocean or castle" maxlength="100"></label></div><div class="row"><button id="shuffle">Shuffle</button><button id="review">Review marked cards</button></div><section class="card" id="readable"><div class="row"><span id="position" class="eyebrow"></span><span id="category"></span></div><div id="picture" class="big" aria-hidden="true"></div><h2 id="question" tabindex="-1">Loading…</h2><button id="reveal" class="primary" aria-expanded="false" aria-controls="answer">Reveal answer</button><div id="answer" hidden><h3 id="short"></h3><p id="detail"></p><div class="row"><button id="again">Practise again</button><button id="known">Got it</button></div></div><p id="status" role="status"></p><div class="row"><button id="back" disabled>Previous</button><button id="hear" disabled>Hear it</button><button id="next" disabled>Next card →</button></div></section><details><summary>Sources and grown-up notes</summary><p>The larger collection turns structured Wikidata records into questions, alongside the original starter facts. It includes unfamiliar species, astronomical objects and historical sites: choose Starter facts for younger learners, or a subject to explore together.</p><p>Data snapshot: 3 December 2026. Wikidata is community-edited and may contain errors or disputed claims. Conservation assessments and borders can change; use the linked source for context. Multiple countries, discoverers or founders may be valid; a card can name one recorded answer. No live model generates facts while you play.</p><p>Cards load from the app itself, with no account or network lookup needed. Review marks are saved on this device, or in your personal app storage when signed in on Mu. Source links leave the app and are best explored with a grown-up. Structured source data is <a href="https://www.wikidata.org/wiki/Wikidata:Licensing" target="_blank" rel="noopener noreferrer">CC0</a>.</p><a id="source" target="_blank" rel="noopener noreferrer">Read this card’s source</a></details>'''
 build('fact-cards','Fact Cards','4,000 source-linked questions about animals, Earth, space and world history. Search, shuffle and practise by subject.','kids,learning,facts,science,history','?',body,'const packed='+json.dumps(packed)+';'+(CONTENT/'facts-ui.js').read_text(),CSS)
 return apps[-1]
build_facts()
