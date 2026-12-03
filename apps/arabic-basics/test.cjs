const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
function load(slug){const nodes={},events={},players=[];class E{constructor(){this.value='';this.children=[];this.textContent=''}append(e){this.children.push(e)}replaceChildren(){this.children=[]}setAttribute(){}after(){}}
 const get=id=>nodes[id]??=new E();get('topic').value=slug==='arabic-basics'?'Greetings and conversation':'All topics';get('subtopic').value='All subjects';
 class Audio{constructor(src){this.src=src;this.readyState=1;players.push(this)}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}}
 const ctx={Audio,Blob,Response,DecompressionStream,Uint8Array,atob,console,document:{getElementById:get,createElement:()=>new E(),querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f},window:{addEventListener:(n,f)=>events[n]=f}};
 vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+'/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],ctx);return{get,events,players,run:s=>vm.runInContext(s,ctx)};
}
(async()=>{
const a=load('arabic-basics');assert.equal(a.run('items.length'),600);assert.equal(a.run('deck.length'),100);
for(const cat of a.run('[...new Set(items.map(i=>i[0]))]')){a.get('topic').value=cat;a.get('topic').onchange();assert.equal(a.run('deck.length'),100);for(let i=0;i<100;i++){a.get('listen').onclick();const player=a.players.at(-1);const seg=a.run('audioIndex[deck[index][1]]');assert(player.src.endsWith(seg[0]));assert.equal(player.currentTime,seg[1]);assert.equal(player.playbackRate,1);player.currentTime=seg[2];player.ontimeupdate();assert(player.paused);a.get('next').onclick()}}
a.get('slow').onclick();assert.equal(a.players.at(-1).playbackRate,.75);const failed=a.players.at(-1).onerror;failed();assert.match(a.get('voice-status').textContent,/could not load/);a.events.pagehide();assert(a.players.at(-1).paused);a.get('next').onclick();failed();assert(!a.get('voice-status').textContent.includes('could not load'));
a.get('topic').value='All topics';a.get('search').value='elephant';a.get('search').oninput();assert.equal(a.run('deck.length'),1);a.get('mode').onclick();const answer=a.run('deck[index][3]');a.get('choices').children.find(b=>b.textContent===answer).onclick();assert.match(a.get('feedback').textContent,/Yes/);
a.get('search').value='zzzzzz';a.get('search').oninput();assert.equal(a.run('deck.length'),0);assert(a.get('listen').disabled);a.get('next').onclick();a.get('search').value='';a.get('search').oninput();assert.equal(a.run('deck.length'),600);

console.log('PASS: '+"arabic-basics");
})().catch(e=>{console.error(e);process.exitCode=1});
