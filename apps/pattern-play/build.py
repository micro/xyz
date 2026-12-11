from pathlib import Path
import sys,json,html
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parents[1]/"shared"))
from build import build as render,APPS
def build(*args,**kwargs):return render(ROOT,*args,**kwargs)
build('pattern-play','Pattern Play','Spot patterns, complete sequences and make your own. Gentle visual play for ages 3–10.','kids,learning,logic','◇','''<section class="card" id="readable"><div class="eyebrow" id="count"></div><h2 id="question">What comes next?</h2><div class="big" id="sequence"></div><div class="row" id="choices"></div><p id="feedback" class="status" role="status"></p><div class="row"><button id="hear">Hear it</button><button id="next" class="primary">Another pattern</button></div></section><div class="row pattern-settings"><label>Challenge <select id="level"><option value="0">First patterns · 3–5</option><option value="1">Growing patterns · 5–7</option><option value="2">Number rules · 7–10</option></select></label><button id="mode">Make a pattern</button></div><p class="note">Shapes have different outlines as well as colours. There is no timer or penalty for trying again.</p>''','''let round=0,making=false,answer,rule;const symbols=['●','▲','■'];function render(){round++;$('feedback').textContent='';$('choices').replaceChildren();$('count').textContent=making?'Your pattern':'Pattern '+round;$('question').textContent=making?'Tap shapes to make a pattern':'What comes next?';$('next').textContent=making?'Clear pattern':'Another pattern';if(making){$('sequence').textContent='';symbols.forEach(s=>button(s,()=>{if($('sequence').textContent.length<24)$('sequence').textContent+=s+' '},$('choices'),'tile'));return}let l=+$('level').value,seq,choices;if(l<2){let patterns=l===0?[[0,1],[0,2]]:[[0,0,1],[0,1,2],[0,1,1]];let p=patterns[Math.floor(Math.random()*patterns.length)];seq=Array.from({length:l===0?5:7},(_,i)=>symbols[p[i%p.length]]);answer=symbols[p[seq.length%p.length]];choices=symbols;rule='The repeating group is '+p.map(i=>symbols[i]).join(' ')+'.'}else{let step=[2,3,5,10][Math.floor(Math.random()*4)],start=Math.floor(Math.random()*6);seq=Array.from({length:4},(_,i)=>start+i*step);answer=start+4*step;choices=[answer-step,answer,answer+step];rule='Add '+step+' each time.'} $('sequence').textContent=seq.join('  ')+'  ?';choices.slice().sort(()=>Math.random()-.5).forEach(c=>button(c,()=>{$('feedback').textContent=c===answer?'Yes! '+rule:'Try again. '+rule},$('choices'),'tile'))}$('next').onclick=render;$('level').onchange=()=>{making=false;$('mode').textContent='Make a pattern';render()};$('mode').onclick=()=>{making=!making;$('mode').textContent=making?'Try a challenge':'Make a pattern';render()};$('hear').onclick=()=>say($('question').textContent+' '+$('sequence').textContent.replaceAll('●','circle ').replaceAll('▲','triangle ').replaceAll('■','square ').replace('?','what comes next'));render();''', extra='''
main{max-width:640px}
#choices{justify-content:center}
@media(max-width:480px),(max-height:560px){
 main{padding:8px 10px 16px}
 header{margin:0}
 header :is(.eyebrow,p),main>footer,.note{display:none}
 h1{margin:2px 0 6px;font-size:1.35rem}
 #readable{margin:8px 0;padding:10px 12px;border-radius:14px}
 #question{font-size:1.1rem;margin:0}
 #sequence{padding:4px 0;font-size:clamp(1.5rem,7vw,2.25rem);line-height:1.2}
 #choices{gap:6px}
 #choices .tile{min-width:48px;padding:4px 8px;font-size:1.4rem}
 #feedback{min-height:1.5em;margin:4px 0;padding:0;font-size:.9rem}
 #readable .row{gap:6px}
 #readable button{padding:4px 10px;font-size:.875rem}
 .pattern-settings{gap:6px;font-size:.875rem}
 .pattern-settings>label{margin:0}
 .pattern-settings :is(button,select){padding:4px 10px}
}
''')
