const $=s=>document.querySelector(s);
const canvas=$('canvas'), sliders=[$('#a'),$('#b')];
const {sin,cos,PI,sqrt}=Math;
document.body.style.setProperty('--accent',lab.color);
$('#category').textContent=lab.category;
$('#measure').textContent=lab.measure;
$('summary').textContent=lab.question;
$('details p').textContent=lab.lesson;
$('details a').href=lab.source;
let yaw,pitch,phase,zoom,a,b,scale,playing,dirty=true;
function update(){
 [a,b]=sliders.map((el,i)=>{
  const v=Number(el.value);
  el.parentNode.querySelector('output').textContent=lab.controls[i][4](v);
  return v;
 });
 $('#metric').textContent=lab.metric(a,b);
 dirty=true;
}
function play(on){
 playing=on;
 $('#play').textContent=on?'Pause':'Play';
}
function reset(){
 yaw=0;pitch=lab.pitch;phase=0;zoom=1;
 sliders.forEach((el,i)=>{
  const [name,min,max,value]=lab.controls[i];
  el.parentNode.querySelector('span').textContent=name;
  Object.assign(el,{min,max,value});
  el.oninput=update;
 });
 update();
 play(!matchMedia('(prefers-reduced-motion: reduce)').matches);
}
reset();
$('#play').onclick=()=>play(!playing);
$('#reset').onclick=reset;
if(!document.fullscreenEnabled) $('#full').hidden=true;
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('main').requestFullscreen().catch(()=>{});
function move(x,y,z=1){
 yaw+=x; pitch=Math.min(1.54,Math.max(-1.54,pitch+y));
 zoom=Math.min(3,Math.max(.6,zoom*z));dirty=true;
}
$('#out').onclick=()=>move(0,0,.82);
$('#in').onclick=()=>move(0,0,1.22);
canvas.onkeydown=e=>{
 const args={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.1],ArrowDown:[0,-.1],'+':[0,0,1.1],'-':[0,0,.9]}[e.key];
 if(args){e.preventDefault();move(...args)}
};
canvas.addEventListener('wheel',e=>{e.preventDefault();move(0,0,Math.exp(-e.deltaY*.001))},{passive:false});
const pointers=new Map();
function distance(){
 const [p,q]=pointers.values();
 return Math.max(1,Math.hypot(p.x-q.x,p.y-q.y));
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)};
canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
canvas.onpointermove=e=>{
 const p=pointers.get(e.pointerId);
 if(!p)return;
 const old=pointers.size===2?distance():0;
 pointers.set(e.pointerId,e);
 if(old)move(0,0,distance()/old);
 else move((p.x-e.x)*.008,(e.y-p.y)*.008);
};
function webgl(g){
 const program=g.createProgram();
 function attach(type,src){
  const shader=g.createShader(type);
  g.shaderSource(shader,src);g.compileShader(shader);
  if(!g.getShaderParameter(shader,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(shader));
  g.attachShader(program,shader);
 }
 attach(g.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}');
 attach(g.FRAGMENT_SHADER,$('#fragment').textContent);
 g.linkProgram(program);
 if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program));
 g.useProgram(program);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());
 g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
 const pos=g.getAttribLocation(program,'p');
 g.enableVertexAttribArray(pos);g.vertexAttribPointer(pos,2,g.FLOAT,false,0,0);
 const loc=['size','scale','yaw','pitch','phase','a','b'].map(k=>g.getUniformLocation(program,k));
 return (w,h)=>{
  g.viewport(0,0,w,h);g.uniform2f(loc[0],w,h);
  [scale,yaw,pitch,phase,a,b].forEach((v,i)=>g.uniform1f(loc[i+1],v));
  g.drawArrays(g.TRIANGLES,0,3);
 };
}
// Canvas projection for browsers without WebGL. Use the same simulated positions.
function diagram(ctx){
 $('#category').textContent='Diagram mode';
 return (w,h)=>{
  ctx.fillStyle='#070e20';ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#99b7da';
  for(let i=0;i<420;i++)ctx.fillRect((i*7919.37)%w,(i*i*77.87)%h,1.4,1.4);
  const k=Math.min(w,h)/scale;
  const project=([x,y,z])=>[w/2+k*(x*cos(yaw)-z*sin(yaw)),h/2-k*(y*cos(pitch)-(x*sin(yaw)+z*cos(yaw))*sin(pitch))];
  function line(points,color,width){
   ctx.beginPath();points.forEach(p=>ctx.lineTo(...project(p)));
   ctx.strokeStyle=color;ctx.lineWidth=Math.max(1,width*k);ctx.stroke();
  }
  function ball(pos,r,color){
   const [x,y]=project(pos);r*=k;
   const fill=ctx.createRadialGradient(x-r*.42,y-r*.4,0,x,y,r);
   fill.addColorStop(0,'white');fill.addColorStop(.5,color);fill.addColorStop(1,'#22283d');
   ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fillStyle=fill;ctx.fill();
  }
  lab.draw(line,ball);
 };
}
let draw,layer;
try{
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false});
 if(gl)draw=webgl(gl);
}catch(error){console.warn(error)}
if(!draw){
  layer=document.createElement('canvas');
 canvas.before(layer);layer.style.cssText='position:absolute;inset:0;pointer-events:none';
 canvas.style.opacity=0;
 draw=diagram(layer.getContext('2d'));
}
canvas.onwebglcontextlost=e=>e.preventDefault();
canvas.onwebglcontextrestored=()=>{draw=webgl(canvas.getContext('webgl'));dirty=true};
new ResizeObserver(()=>dirty=true).observe(canvas);
let last=performance.now();
function frame(now){
 requestAnimationFrame(frame);
 if(!dirty && (!playing || now-last<32)){if(!playing)last=now;return}
 if(playing)phase+=Math.min(.15,(now-last)/1000)*lab.speed(a,b);
 last=now;dirty=false;
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 const ratio=Math.min(devicePixelRatio,2,sqrt(1250000/(w*h)));
 const target=layer||canvas;
 if(target.width!==Math.round(w*ratio)||target.height!==Math.round(h*ratio)){
  target.width=Math.round(w*ratio);target.height=Math.round(h*ratio);
 }
 scale=lab.scale/zoom;
 draw(target.width,target.height);
}
requestAnimationFrame(frame);
