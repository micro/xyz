function tick(state,now){
 if(!state.end)return false;
 state.left=Math.max(0,Math.ceil((state.end-now)/1000));
 if(state.left)return false;
 state.end=0;
 if(!state.mode)state.sessions++;
 return true;
}
function dateValue(value){
 if(!value)return null;
 if(value instanceof Date)return Number.isNaN(value.getTime())?null:value;
 if(typeof value==='object'&&Number.isFinite(value.seconds))return new Date(value.seconds*1000);
 const parsed=new Date(value);
 return Number.isNaN(parsed.getTime())?null:parsed;
}
function dayKey(value){
 const date=dateValue(value);
 return date?[date.getFullYear(),date.getMonth(),date.getDate()].join('-'):'';
}
function clock(value){
 const date=dateValue(value);
 return date?date.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}):'';
}
function dueLabel(value,now){
 const date=dateValue(value);
 if(!date)return '';
 if(dayKey(date)===dayKey(now))return 'Due today';
 return 'Due '+date.toLocaleDateString([], {day:'numeric',month:'short'});
}
function planItems(events,tasks,now=new Date()){
 const today=dayKey(now),items=[];
 for(const event of events?.items||[]){
  const when=event.when||event.start;
  if(dayKey(when)!==today)continue;
  items.push({kind:'event',id:String(event.id||['event',when,event.title].join(':')),name:event.title||'Untitled event',meta:clock(when),sort:dateValue(when)?.getTime()||0});
 }
 for(const event of events?.external||[]){
  const when=event.start||event.when;
  if(dayKey(when)!==today)continue;
  items.push({kind:'event',id:['external',event.source||'',event.url||'',when].join('|'),name:event.title||'Untitled event',meta:[clock(when),event.source].filter(Boolean).join(' · '),sort:dateValue(when)?.getTime()||0});
 }
 for(const task of tasks?.items||[]){
  const status=String(task.status||'').toLowerCase();
  if(task.archived||['archived','done','failed','completed'].includes(status))continue;
  const due=dateValue(task.due);
  items.push({kind:'task',id:String(task.id||['task',task.title,task.due].join(':')),name:task.title||'Untitled task',meta:[status&&status!=='todo'?status:'',dueLabel(due,now)].filter(Boolean).join(' · '),sort:due?.getTime()||Number.MAX_SAFE_INTEGER});
 }
 return items.sort((a,b)=>a.kind.localeCompare(b.kind)||a.sort-b.sort||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
}
function normaliseState(value){
 const source=value&&typeof value==='object'?value:{};
 const minutes=Array.isArray(source.minutes)&&source.minutes.length===3?source.minutes.map((n,i)=>Number.isFinite(n)&&n>=1&&n<=180?n:[25,5,15][i]):[25,5,15];
 const mode=[0,1,2].includes(source.mode)?source.mode:0;
 return {
  minutes,mode,
  end:Number.isFinite(source.end)?source.end:0,
  left:Number.isFinite(source.left)?source.left:minutes[mode]*60,
  sessions:Number.isFinite(source.sessions)?source.sessions:0,
  tasks:Array.isArray(source.tasks)?source.tasks.filter(t=>t&&typeof t.name==='string').map(t=>({name:t.name.slice(0,150),done:!!t.done,...(t.source&&typeof t.source.kind==='string'&&typeof t.source.id==='string'?{source:{kind:t.source.kind,id:t.source.id}}:{})})):[]
 };
}
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id);
 const store=window.mu?.store,key='xyz:focus-queue';
 let s,queue=Promise.resolve(),proposal=[],proposalSelection=new Set();
 let temporary=false;
 async function loadSaved(){
  try{return store?await store.get(key):localStorage.getItem(key)}
  catch{
   // Never overwrite a queue we could not read.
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
 function existingSources(){return new Set(s.tasks.filter(t=>t.source).map(t=>t.source.kind+':'+t.source.id))}
 function renderProposal(){
  const list=$('proposal-list');list.replaceChildren();
  const existing=existingSources();
  for(const item of proposal){
   const row=document.createElement('label'),check=document.createElement('input'),body=document.createElement('span'),name=document.createElement('span'),meta=document.createElement('small');
   const adopted=existing.has(item.kind+':'+item.id);
   const key=item.kind+':'+item.id;
   row.className='proposal';check.type='checkbox';check.checked=!adopted&&proposalSelection.has(key);check.disabled=adopted;check.dataset.kind=item.kind;check.dataset.id=item.id;
   check.onchange=()=>check.checked?proposalSelection.add(key):proposalSelection.delete(key);
   name.textContent=item.name;meta.textContent=adopted?'Already in queue':[item.kind==='event'?'Event':'Task',item.meta].filter(Boolean).join(' · ');
   body.append(name,meta);row.append(check,body);list.append(row);
  }
 }
 function render(){
  $('mode').selectedIndex=s.mode;
  $('minutes').value=s.minutes[s.mode];
  const list=document.querySelector('ul');list.replaceChildren();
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
  if(proposal.length)renderProposal();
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
 $('load-today').onclick=async()=>{
  const button=$('load-today'),status=$('planner-status');
  if(!window.mu?.service){status.textContent='Connect Focus Queue to a signed-in Micro workspace to load Events and Tasks. Your manual queue still works here.';return}
  button.disabled=true;status.textContent='Requesting read-only access to Events and Tasks…';$('proposal').hidden=true;
  try{
   const events=await window.mu.service('events','List',{offset:0,limit:100});
   const tasks=await window.mu.service('tasks','List',{offset:0,limit:100});
   proposal=planItems(events,tasks,new Date());
   if(!proposal.length){status.textContent='Nothing scheduled or open was found for today. Events and Tasks were not changed.';return}
   proposalSelection=new Set(proposal.map(item=>item.kind+':'+item.id));
   renderProposal();$('proposal').hidden=false;status.textContent='Review this local proposal. Nothing is added until you choose Add selected to queue.';
  }catch(error){
   const message=String(error?.message||error).toLowerCase();
   status.textContent=message.includes('permission')||message.includes('denied')?'Read-only Events and Tasks access was not approved. Your existing queue is unchanged.':message.includes('sign')||message.includes('auth')?'Sign in to Micro, then try loading today again. Your existing queue is unchanged.':'Today could not be loaded. Your existing queue is unchanged; try again when Micro services are available.';
  }finally{button.disabled=false}
 };
 $('adopt-plan').onclick=()=>{
  const selected=[...document.querySelectorAll('#proposal-list input:checked:not(:disabled)')];
  if(!selected.length){$('planner-status').textContent='Select at least one item to add. Events and Tasks remain unchanged.';return}
  const chosen=new Set(selected.map(input=>input.dataset.kind+':'+input.dataset.id));
  for(const item of proposal)if(chosen.has(item.kind+':'+item.id))s.tasks.push({name:item.name,done:false,source:{kind:item.kind,id:item.id}});
  render();save();$('planner-status').textContent=selected.length+' selected item'+(selected.length===1?'':'s')+' added to your private queue. Events and Tasks were not changed.';
 };
 function refresh(){
  if(!s.end)return;
  if(tick(s,Date.now())){render();save()}else display();
 }
 (async()=>{
  try{
   const raw=await loadSaved();
   s=normaliseState(raw==null?null:JSON.parse(raw));
   $('status').textContent=temporary?warning:'Select a task to move it to the front.';
   render();refresh();setInterval(refresh,500);document.querySelector('main').inert=false;
  }catch{$('status').textContent='Unable to load your queue. Sign in or reload to try again.'}
 })();
}
