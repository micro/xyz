function tick(state,now){
 if(!state.end)return false;
 state.left=Math.max(0,Math.ceil((state.end-now)/1000));
 if(state.left)return false;
 state.end=0;
 if(!state.mode)state.sessions++;
 return true;
}
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id);
 const store=window.mu?.store,key='xyz:focus-queue';
 let s,queue=Promise.resolve();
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
  const value=JSON.stringify(s);
  queue=queue.then(()=>store?store.set(key,value):localStorage.setItem(key,value))
   .then(()=>$('status').textContent=store?'Saved to Micro':'Saved on this device')
   .catch(()=>$('status').textContent='Could not save. Keep this page open and try another change.');
 }
 function display(){
  $('clock').textContent=[Math.floor(s.left/60),s.left%60].map(n=>String(n).padStart(2,'0')).join(':');
  $('ring').style.setProperty('--progress',100*(1-s.left/(60*s.minutes[s.mode]))+'%');
  $('start').textContent=s.end?'Pause':!s.left?'Start again':s.left===s.minutes[s.mode]*60?'Start':'Resume';
  $('minutes').disabled=$('mode').disabled=!!s.end;
  $('active').textContent=!s.left?'Session complete':s.mode?'Take a breather':s.tasks.find(t=>!t.done)?.name||'Ready to focus';
 }
 function render(){
  $('mode').selectedIndex=s.mode;
  $('minutes').value=s.minutes[s.mode];
  const list=document.querySelector('ul');
  list.replaceChildren();
  const current=s.tasks.find(t=>!t.done);
  for(const t of s.tasks){
   const row=document.createElement('li'),check=document.createElement('input'),label=document.createElement('button');
   check.type='checkbox';check.checked=t.done;check.setAttribute('aria-label','Complete '+t.name);
   check.onchange=()=>{t.done=check.checked;render();save()};
   label.textContent=t.name;label.disabled=t.done;label.setAttribute('aria-pressed',String(t===current));
   if(t.done)label.style.textDecoration='line-through';
   label.onclick=()=>{s.tasks.splice(s.tasks.indexOf(t),1);s.tasks.unshift(t);render();save()};
   row.append(check,label);list.append(row);
  }
  const done=s.tasks.filter(t=>t.done).length;
  $('counts').textContent=s.sessions+' focus sessions · '+done+' tasks done';
  $('clear').hidden=!done;
  display();
 }
 function reset(){s.end=0;s.left=s.minutes[s.mode]*60;render();save()}
 $('mode').onchange=()=>{s.mode=$('mode').selectedIndex;reset()};
 $('minutes').onchange=()=>{const n=$('minutes').valueAsNumber;if(Number.isInteger(n)&&n>=1&&n<=180){s.minutes[s.mode]=n;reset()}else render()};
 $('reset').onclick=reset;
 $('start').onclick=()=>{
  if(s.end){tick(s,Date.now());s.end=0}
  else {if(!s.left)s.left=s.minutes[s.mode]*60;s.end=Date.now()+s.left*1000}
  render();save();
 };
 document.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  const name=$('task').value.trim();if(!name)return;
  s.tasks.push({name,done:false});$('task').value='';render();save();
 };
 $('clear').onclick=()=>{s.tasks=s.tasks.filter(t=>!t.done);render();save()};
 function refresh(){
  if(!s.end)return;
  if(tick(s,Date.now())){render();save()}else display();
 }
 (async()=>{
  try{
   const raw=await loadSaved();
   s=raw==null?{minutes:[25,5,15],mode:0,end:0,left:1500,sessions:0,tasks:[]}:JSON.parse(raw);
   $('status').textContent=temporary?warning:'Select a task to move it to the front.';
   render();refresh();setInterval(refresh,500);document.querySelector('main').inert=false;
  }catch{$('status').textContent='Unable to load your queue. Sign in or reload to try again.'}
 })();
}
