function board(name){
 return {name,lists:['To do','In progress','Done'].map(name=>({name,cards:[]}))};
}
function move(lists,from,index,to,position){
 const [card]=lists[from].cards.splice(index,1);
 lists[to].cards.splice(position,0,card);
}
function valid(data){
 return Array.isArray(data.boards)&&data.boards.length&&Number.isInteger(data.selected)&&
  !!data.boards[data.selected]&&data.boards.every(b=>typeof b.name==='string'&&Array.isArray(b.lists)&&b.lists.length&&
  b.lists.every(l=>typeof l.name==='string'&&Array.isArray(l.cards)&&l.cards.every(c=>
  ['title','description','priority','date'].every(k=>typeof c[k]==='string')&&Array.isArray(c.tasks)&&c.tasks.every(t=>typeof t.text==='string'&&typeof t.done==='boolean'))));
}
if(typeof document!=='undefined'){
const $=id=>document.getElementById(id);
const main=document.querySelector('main'),modal=document.querySelector('dialog'),form=document.querySelector('form'),nav=document.querySelector('nav');
const key='xyz:kanban',store=window.mu?.store;
let data,drag,version=0,queue=Promise.resolve();
const active=()=>data.boards[data.selected];
function el(type,text,cls){
 const n=document.createElement(type);
 if(text!==undefined)n.textContent=text;
 if(cls)n.className=cls;
 return n;
}
function button(text,cls,action,label){
 const n=el('button',text,cls);
 n.type='button';n.onclick=action;
 if(label)n.setAttribute('aria-label',label);
 return n;
}
function status(text,retry=false){
 $('status').textContent=text;$('retry').hidden=!retry;
}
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
 const id=++version,raw=JSON.stringify(data);
 status('Saving…');
 queue=queue.then(async()=>{
  if(id!==version)return;
  if(store)await store.set(key,raw);
  else localStorage.setItem(key,raw);
  if(id===version)status(store?'Saved to Micro':'Saved on this device');
 }).catch(()=>{if(id===version)status('Not saved. Keep this tab open. Check access or reduce board size.',true)});
}
function change(focus){
 modal.close();$('search').value='';render();save();
 if(focus!=null)jump(focus);
}
function jump(i){
 const lane=$('lanes').children[i];
 $('lanes').scrollLeft=lane.offsetLeft-$('lanes').children[0].offsetLeft;
}
function options(select,items,index){
 select.replaceChildren(...items.map((name,i)=>new Option(name,i)));
 select.selectedIndex=index;
}
function positions(list,index){
 const count=active().lists[+$('list').value].cards.length;
 const same=list===+$('list').value&&index!=null;
 const size=count+(same?0:1);
 options($('position'),Array.from({length:size},(_,i)=>String(i+1)),same?index:size-1);
}
function task(text='',done=false){
 const row=el('div',undefined,'subtask'),input=el('input'),check=el('input');
 input.placeholder='Subtask';input.maxLength=160;input.value=text;input.setAttribute('aria-label','Subtask');
 check.type='checkbox';check.checked=done;check.setAttribute('aria-label','Completed');
 row.append(check,input,button('×','',()=>row.remove(),'Remove subtask'));$('tasks').append(row);
 return input;
}
$('sub').onclick=()=>task().focus();
$('cancel').onclick=()=>modal.close();
function edit(kind,list,index){
 const b=active(),lane=b.lists[list],isCard=kind==='card',isBoard=kind==='board';
 const item=isCard?lane.cards[index]:isBoard?data.boards[index]:lane;
 form.reset();
 $('heading').textContent=(item?'Edit ':'New ')+kind;
 $('field').textContent=isCard?'Title':'Name';
 $('title').value=item?.title||item?.name||'';
 $('extra').hidden=!isCard;
 $('remove').hidden=!item||(isBoard?data.boards.length===1:!isCard&&(b.lists.length===1||lane.cards.length>0));
 if(isCard){
  $('description').value=item?.description||'';
  $('priority').value=item?.priority||'';
  $('date').value=item?.date||'';
  $('tasks').replaceChildren();
  for(const t of item?.tasks||[])task(t.text,t.done);
  options($('list'),b.lists.map(l=>l.name),list);
  $('list').onchange=()=>positions(list,index);
  positions(list,index);
 }
 $('remove').onclick=()=>{
  if(!confirm('Delete this '+kind+(isBoard?' and all its cards':'')+'?'))return;
  if(isBoard){data.boards.splice(index,1);data.selected=0}
  else if(isCard)lane.cards.splice(index,1);
  else b.lists.splice(list,1);
  change(0);
 };
 form.onsubmit=e=>{
  e.preventDefault();
  const name=$('title').value.trim();
  if(!name)return;
  let focus=list;
  if(isCard){
   const tasks=Array.from($('tasks').children,row=>({text:row.children[1].value.trim(),done:row.children[0].checked})).filter(t=>t.text);
   const card={title:name,description:$('description').value.trim(),priority:$('priority').value,date:$('date').value,tasks};
   if(item)lane.cards.splice(index,1);
   focus=+$('list').value;
   b.lists[focus].cards.splice(+$('position').value,0,card);
  }else if(item)item.name=name;
  else if(isBoard){data.selected=data.boards.push(board(name))-1;focus=0}
  else focus=b.lists.push({name,cards:[]})-1;
  change(focus);
 };
 modal.showModal();$('title').focus();
}
function clearDrop(){
 document.querySelectorAll('.over,.before,.after').forEach(n=>n.classList.remove('over','before','after'));
}
function render(){
 const b=active(),query=$('search').value.trim().toLowerCase();
 const colors=['#8279e8','#e8a133','#22a385','#448be1','#d76e9c'];
 options($('boards'),data.boards.map(b=>b.name),data.selected);
 $('lanes').replaceChildren();nav.replaceChildren();
 b.lists.forEach((list,i)=>{
  const lane=el('section',undefined,'lane'),head=el('div',undefined,'heading'),dot=el('span',undefined,'dot');
  dot.style.background=colors[i%colors.length];
  const count=el('span',0,'count');
  head.append(dot,el('h2',list.name),count,button('•••','edit',()=>edit('list',i),'Edit '+list.name));
  lane.append(head);
  let matches=0;
  list.cards.forEach((c,j)=>{
   if(![c.title,c.description,c.priority,...c.tasks.map(t=>t.text)].join(' ').toLowerCase().includes(query))return;
   matches++;
   const card=button('','card',()=>edit('card',i,j));
   card.append(el('strong',c.title));
   if(c.description)card.append(el('span',c.description,'desc'));
   const tags=el('span',undefined,'tags');
   if(c.priority)tags.append(el('span',c.priority,c.priority.toLowerCase()));
   if(c.date)tags.append(el('span','Due '+new Date(c.date+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})));
   card.append(tags);
   if(c.tasks.length){
    const done=c.tasks.filter(t=>t.done).length,progress=el('progress');
    tags.append(el('span',done+'/'+c.tasks.length+' done'));
    progress.max=c.tasks.length;progress.value=done;progress.setAttribute('aria-label','Subtasks');card.append(progress);
   }
   card.draggable=!query;card.dataset.index=j;
   card.ondragstart=e=>{drag={i,j};e.dataTransfer.setData('text/plain','kanban');e.dataTransfer.effectAllowed='move'};
   card.ondragend=()=>{drag=null;clearDrop()};
   lane.append(card);
  });
  count.textContent=matches;
  nav.append(button(list.name+' · '+matches,'',()=>jump(i)));
  lane.append(button('+ Add card','add',()=>edit('card',i),'Add card to '+list.name));
  function target(e){
   const card=e.target.closest('.card');
   if(!card)return list.cards.length;
   const box=card.getBoundingClientRect(),after=e.clientY>box.top+box.height/2;
   card.classList.add(after?'after':'before');
   return Number(card.dataset.index)+Number(after);
  }
  lane.ondragover=e=>{if(!drag)return;e.preventDefault();clearDrop();lane.classList.add('over');target(e)};
  lane.ondrop=e=>{
   if(!drag)return;
   e.preventDefault();
   const pos=target(e);
   move(b.lists,drag.i,drag.j,i,pos-Number(drag.i===i&&drag.j<pos));
   drag=null;change(i);
  };
  $('lanes').append(lane);
 });
 highlight();
}
function highlight(){
 const first=$('lanes').firstElementChild;
 if(!first)return;
 const i=Math.round($('lanes').scrollLeft/(first.offsetWidth+10));
 Array.from(nav.children).forEach((n,j)=>{
  if(i===j){n.setAttribute('aria-current','true');if(n.offsetWidth)nav.scrollLeft=n.offsetLeft-nav.offsetLeft-20}
  else n.removeAttribute('aria-current');
 });
}
$('lanes').onscroll=highlight;
$('boards').onchange=()=>{data.selected=+$('boards').value;change(0)};
$('rename').onclick=()=>edit('board',null,data.selected);
$('newBoard').onclick=()=>edit('board');
$('newList').onclick=()=>edit('list');
$('newCard').onclick=()=>edit('card',0);
$('search').oninput=render;
$('retry').onclick=save;
(async()=>{
 try{
  const raw=await loadSaved();
  data=raw==null?{boards:[board('My projects')],selected:0}:JSON.parse(raw);
  if(!valid(data))throw Error();
  render();main.inert=false;
  status(temporary?warning:'Open a card to move it or drag it between lists.');
 }catch{status('Could not load boards. Sign in or reload before editing.')}
})();
}
