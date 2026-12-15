function bounds(shapes){
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
 for(const s of shapes){
  for(const [x,y] of s.points){
   l=Math.min(l,x);t=Math.min(t,y);
   r=Math.max(r,x+(s.kind==='Note'?200:0));b=Math.max(b,y+(s.height||0));
  }
 }
 return {l:l-28,t:t-28,w:r-l+56,h:b-t+56};
}
function distance([x,y],[u,v],[a,b]){
 const dx=a-u,dy=b-v,k=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(x-u-k*dx,y-v-k*dy);
}
if(typeof document!=='undefined'){
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const modal=document.querySelector('dialog'),text=document.querySelector('textarea');
const key='xyz:whiteboard',store=window.mu?.store;
let shapes=[],past=[],future=[],tool='Pen',zoom=1,ox=0,oy=0,gesture=null,ready=false,queue=Promise.resolve(),revision=0;
function mode(name){
 tool=name;
 for(const btn of $('tools').children)btn.setAttribute('aria-pressed',btn.textContent===name);
 canvas.style.cursor=name==='Move'?'grab':'crosshair';
 $('tip').textContent=name==='Note'?'Tap to place a sticky note.':name==='Move'?'Drag the canvas to pan.':'Draw here, or choose Note and tap anywhere.';
}
for(const name of ['Pen','Move','Note','Arrow','Box','Erase']){
 const button=document.createElement('button');button.textContent=name;button.onclick=()=>mode(name);$('tools').append(button);
}
mode('Pen');
let temporary=false;
async function loadSaved(){
 try{return store?await store.get(key):localStorage.getItem(key)}
 catch{
  // Never overwrite a board or queue we could not read.
  temporary=true;
  return null;
 }
}
const warning='Temporary only · Sign in or reload to enable saving.';
function save(){
 if(temporary){$('status').textContent=warning;return}
 const raw=JSON.stringify(shapes),id=++revision;
 $('status').textContent='Saving…';$('retry').hidden=true;
 queue=queue.then(async()=>{
  if(id!==revision)return;
  if(store)await store.set(key,raw);
  else localStorage.setItem(key,raw);
  if(id===revision)$('status').textContent=store?'Saved to Micro':'Saved locally';
 }).catch(()=>{
  if(id===revision){$('status').textContent='Not saved. Keep this tab open or save a PNG.';$('retry').hidden=false}
 });
}
function commit(next){
 past.push(shapes);if(past.length>40)past.shift();
 shapes=next;future=[];paint();save();
}
$('retry').onclick=save;
$('undo').onclick=()=>{if(past.length){future.push(shapes);shapes=past.pop();paint();save()}};
$('redo').onclick=()=>{if(future.length){past.push(shapes);shapes=future.pop();paint();save()}};
$('clear').onclick=()=>{if(shapes.length&&confirm('Clear the whiteboard? You can undo this.'))commit([])};
function draw(c,s){
 const [[x,y]]=s.points,[u,v]=s.points.at(-1);
 c.save();c.translate(x,y);
 c.lineWidth=s.width;c.strokeStyle=c.fillStyle=s.color;c.lineCap=c.lineJoin='round';
 if(s.kind==='Note'){
  c.fillRect(0,0,200,s.height);c.fillStyle='#00000010';c.fillRect(0,0,200,10);
  c.font='17px system-ui';c.fillStyle='#20312c';
  s.lines.forEach((line,i)=>c.fillText(line,13,34+i*23));
 }else if(s.kind==='Box')c.strokeRect(0,0,u-x,v-y);
 else{
  c.beginPath();c.moveTo(0,0);
  for(const [a,b] of s.points)c.lineTo(a-x,b-y);
  if(s.kind==='Arrow'){
   const angle=Math.atan2(v-y,u-x),len=14+s.width;
   for(const d of [-.5,.5]){c.moveTo(u-x,v-y);c.lineTo(u-x-len*Math.cos(angle+d),v-y-len*Math.sin(angle+d))}
  }
  c.stroke();
 }
 c.restore();
}
function paint(list=shapes){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
 ctx.fillStyle='#d0dcd8';
 const step=zoom*24;
 for(let x=ox%step;x<w;x+=step)for(let y=oy%step;y<h;y+=step)ctx.fillRect(x,y,1.5,1.5);
 ctx.translate(ox,oy);ctx.scale(zoom,zoom);
 list.forEach(s=>draw(ctx,s));
 $('tip').hidden=list.length>0||!ready;
 $('undo').disabled=!past.length;$('redo').disabled=!future.length;
 $('clear').disabled=$('export').disabled=!list.length;
}
function fit(){
 if(!shapes.length){zoom=1;ox=oy=0}
 else{
  const {l,t,w,h}=bounds(shapes);
  zoom=Math.max(.1,Math.min(1,(canvas.clientWidth-8)/w,(canvas.clientHeight-40)/h));
  ox=(canvas.clientWidth-w*zoom)/2-l*zoom;oy=(canvas.clientHeight-40-h*zoom)/2-t*zoom;
 }
 paint();
}
function magnify(factor){
 const next=Math.min(4,Math.max(.1,zoom*factor));
 ox+=(canvas.clientWidth/2-ox)*(1-next/zoom);oy+=(canvas.clientHeight/2-oy)*(1-next/zoom);
 zoom=next;paint();
}
$('fit').onclick=fit;$('plus').onclick=()=>magnify(1.25);$('minus').onclick=()=>magnify(.8);
$('export').onclick=()=>{
 const {l,t,w,h}=bounds(shapes),d=Math.min(2,4096/Math.max(w,h));
 const image=document.createElement('canvas');image.width=Math.ceil(w*d);image.height=Math.ceil(h*d);
 const c=image.getContext('2d');c.fillStyle='white';c.fillRect(0,0,image.width,image.height);
 c.scale(d,d);c.translate(-l,-t);shapes.forEach(s=>draw(c,s));
 const link=document.createElement('a');link.href=image.toDataURL();link.download='whiteboard.png';if(window.mu||window.parent!==window){
  document.getElementById('preview').querySelector('img').src=link.href;
  document.getElementById('preview').showModal();
 }else link.click();
};
function note(p,i){
 const old=shapes[i];
 text.value=old?.text||'';$('paper').value=old?.color||'#ffed9b';
 modal.showModal();text.focus();
 modal.querySelector('form').onsubmit=e=>{
  e.preventDefault();if(!text.value.trim())return;
  ctx.font='17px system-ui';
  const lines=[''];
  for(const ch of text.value){
   if(ch==='\n')lines.push('');
   else if(ctx.measureText(lines.at(-1)+ch).width>174)lines.push(ch);
   else lines[lines.length-1]+=ch;
  }
  const item={kind:'Note',points:[old?.points[0]||p],height:Math.max(110,lines.length*23+30),text:text.value,lines,color:$('paper').value};
  const list=shapes.slice();list[i<0?list.length:i]=item;
  modal.close();commit(list);mode('Move');fit();
 };
}
$('cancel').onclick=()=>modal.close();
function point(e){
 const box=canvas.getBoundingClientRect();
 return [Math.round((e.clientX-box.left-ox)/zoom),Math.round((e.clientY-box.top-oy)/zoom)];
}
function hit(p){
 return shapes.findLastIndex(s=>{
  const [[x,y]]=s.points,[u,v]=s.points.at(-1);
  if(s.kind==='Note')return p[0]>=x&&p[0]<=x+200&&p[1]>=y&&p[1]<=y+s.height;
  const path=s.kind==='Box'?[[x,y],[u,y],[u,v],[x,v],[x,y]]:s.points;
  return path.some((end,i)=>distance(p,path[Math.max(0,i-1)],end)<s.width/2+9/zoom);
 });
}
canvas.onpointerdown=e=>{
 if(!ready||gesture||e.button!==0)return;
 const p=point(e),i=hit(p);
 if(tool==='Note'){note(p,shapes[i]?.kind==='Note'?i:-1);return}
 if(tool==='Erase'){if(i>=0)commit(shapes.filter((_,j)=>j!==i));return}
 canvas.setPointerCapture(e.pointerId);
 gesture={tool,p,i,id:e.pointerId,x:e.clientX,y:e.clientY,ox,oy,shape:{kind:tool,color:$('ink').value,width:+$('width').value,points:[p,p]}};
};
canvas.onpointermove=e=>{
 const g=gesture;if(!g||g.id!==e.pointerId)return;
 const p=point(e),dx=e.clientX-g.x,dy=e.clientY-g.y;
 if(!g.next&&Math.hypot(dx,dy)<3)return;
 if(g.tool==='Move'){
  if(g.i<0){ox=g.ox+dx;oy=g.oy+dy;paint();return}
  g.next=shapes.slice();
  const s=shapes[g.i];
  g.next[g.i]={...s,points:s.points.map(([x,y])=>[x+Math.round(dx/zoom),y+Math.round(dy/zoom)])};
 }else{
  if(g.tool==='Pen'){
   const pts=g.shape.points;
   if(distance(p,pts.at(-1),pts.at(-1))<2/zoom)return;
   pts.push(p);
  }else g.shape.points[1]=p;
  g.next=[...shapes,g.shape];
 }
 paint(g.next);
};
canvas.onpointerup=e=>{
 const g=gesture;if(!g||g.id!==e.pointerId)return;
 gesture=null;
 if(g.next)commit(g.next);
 else if(g.tool==='Move'&&shapes[g.i]?.kind==='Note')note(g.p,g.i);
 else if(g.tool==='Pen')commit([...shapes,g.shape]);
};
canvas.onlostpointercapture=e=>{if(gesture?.id===e.pointerId){gesture=null;paint()}};
new ResizeObserver(()=>paint()).observe(canvas);
(async()=>{
 try{
  const raw=await loadSaved();
  const loaded=raw==null?[]:JSON.parse(raw);
  if(!Array.isArray(loaded)||!loaded.every(s=>Array.isArray(s.points)&&s.points.length&&s.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))))throw Error();
  shapes=loaded;ready=true;fit();$('status').textContent=temporary?warning:'Move to pan · Tap a note to edit';
 }catch{ready=false;$('status').textContent='Could not load the board. Sign in or reload.'}
})();
}
