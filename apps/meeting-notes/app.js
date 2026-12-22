// The optional workflow does not send any input until the user runs it.
// Notes are always available for local export, independently of the workflow.
const storageKey='xyz:meeting-notes:v1'
const store=window.mu?.store
const meetingFields=['Meeting','Notes','Decisions','Actions'].map((label,i)=>field(label,'',i?'area':'text'))
const meetingText=()=>meetingFields.map(x=>x.parentNode.firstChild.textContent+'\n'+x.value.trim()).join('\n\n')
const hasNotes=()=>meetingFields.slice(1).some(x=>x.value.trim())
const workflowSlug='meeting-follow-up'
let sourceRevision=0, busy=false, storageBlocked=false, writeQueue=Promise.resolve(), finishLoad
const loadComplete=new Promise(resolve=>{finishLoad=resolve})
const draftBox=el('div',box)
draftBox.hidden=true
const draftLabel=el('label',draftBox,'Review and edit the follow-up draft')
const draft=el('textarea',draftLabel)
draft.rows=8
draft.setAttribute('aria-label','Follow-up draft')
const draftStatus=el('p',draftBox)
draftStatus.setAttribute('role','status')
const saveDraft=el('button',draftBox,'Save follow-up draft')
saveDraft.type='button'
const storageStatus=document.createElement('p')
storageStatus.setAttribute('role','status')
$('fields').after(storageStatus)
const validState=value=>value&&value.version===1&&Array.isArray(value.fields)&&value.fields.length===4&&value.fields.every(x=>typeof x==='string'&&x.length<=20000)&&typeof value.draft==='string'&&value.draft.length<=30000
const currentState=()=>({version:1,fields:meetingFields.map(x=>x.value),draft:draftBox.hidden?'':draft.value})
const writeState=state=>store?store.set(storageKey,JSON.stringify(state)):localStorage.setItem(storageKey,JSON.stringify(state))
function persist(){
 if(storageBlocked)return Promise.resolve(false)
 const state=currentState()
 const attempt=writeQueue.then(async()=>{
  try{
   if(!validState(state)){
    storageStatus.textContent='Could not save. Keep each field under 20,000 characters and the draft under 30,000; your previous saved notes are unchanged.'
    return false
   }
   const raw=JSON.stringify(state)
   if(raw.length>60000)throw Error('Storage limit')
   storageStatus.textContent='Saving…'
   await writeState(state)
   storageStatus.textContent='Saved privately.'
   return true
  }catch(_){
   storageStatus.textContent='Could not save. Your previous saved notes are unchanged; keep this page open and try again.'
   return false
  }
 })
 writeQueue=attempt.catch(()=>{})
 return attempt
}
btn('Save meeting notes',async()=>{
 if(!hasNotes()&&!meetingFields[0].value.trim())throw Error('Add meeting notes first.')
 ready(new Blob([meetingText()],{type:'text/plain;charset=utf-8'}),'meeting-notes.txt')
 await save.onclick()
 save.hidden=true
})
const clearButton=btn('Clear meeting',async()=>{
 if(!hasNotes()&&!meetingFields[0].value.trim()&&!draft.value.trim())return
 if(!confirm('Clear this meeting and its saved draft?'))return
 const previous=currentState(), previousOutput=out.textContent
 const main=document.querySelector('main')
 main.inert=true
 try{
  meetingFields.forEach(x=>{x.value=''})
  clearDraft()
  out.textContent=''
  msg.textContent=''
  if(await persist())storageStatus.textContent='Meeting cleared.'
  else{
   meetingFields.forEach((x,i)=>{x.value=previous.fields[i]})
   draft.value=previous.draft
   draftBox.hidden=!previous.draft
   out.textContent=previousOutput
  }
 }finally{
  main.inert=false
 }
})
clearButton.type='button'
save.hidden=true
function clearDraft(){
 draft.value=''
 draftBox.hidden=true
 sourceRevision++
}
meetingFields.forEach(f=>f.addEventListener('input',()=>{
 clearDraft()
 save.hidden=true
 out.textContent=''
 msg.textContent=''
 persist()
}))
draft.addEventListener('input',persist)
saveDraft.onclick=async()=>{
 if(!draft.value.trim()||draftBox.hidden)return
 saveDraft.disabled=true
 try{
  ready(new Blob([draft.value],{type:'text/plain;charset=utf-8'}),'meeting-follow-up.txt')
  // Use the host's existing explicit file/save permission.
  // The generic save button remains hidden; the visible action is this one.
  await save.onclick()
 }finally{
  save.hidden=true
  saveDraft.disabled=false
 }
}
;(async()=>{
 await loadComplete
 // Availability check sends no meeting content.
 const api=window.mu?.workflows
 if(!api?.available||!await api.available(workflowSlug))return
 const button=el('button',$('buttons'),'Prepare follow-up')
 const note=el('p',$('buttons'),'Optional · Send the fields above to Micro for a draft. May use credits. Nothing is sent to attendees or added to your tasks.')
 button.type='button'
 const refresh=()=>{button.disabled=busy||!hasNotes()}
 meetingFields.forEach(f=>f.addEventListener('input',refresh))
 refresh()
 button.onclick=async()=>{
  if(busy||!hasNotes())return
  const input=meetingText()
  clearDraft()
  const requestRevision=sourceRevision
  busy=true
  refresh()
  msg.textContent='Preparing draft…'
  try{
   const answer=await api.run(workflowSlug,input)
   if(sourceRevision!==requestRevision){
    msg.textContent='Notes changed. Run again to prepare a draft from the latest notes.'
    return
   }
   if(typeof answer!=='string'||!answer.trim())throw Error('No draft returned.')
   draft.value=answer
   draftBox.hidden=false
   await persist()
   draftStatus.textContent='Review the decisions, owners and dates before saving or sharing.'
   msg.textContent=''
  }catch(e){
   msg.textContent=sourceRevision!==requestRevision?'Notes changed. Run again when ready.':e.message||'Unable to draft the follow-up. Your notes are still available.'
  }finally{
   busy=false
   refresh()
  }
 }
})().catch(()=>{msg.textContent='Meeting follow-up is unavailable. You can still save your notes.'})

;(async()=>{
 document.querySelector('main').inert=true
 try{
  const raw=await(store?store.get(storageKey):localStorage.getItem(storageKey))
  if(raw){
   const state=JSON.parse(raw)
   if(!validState(state))throw Error('Invalid saved notes')
   meetingFields.forEach((x,i)=>{x.value=state.fields[i]})
   if(state.draft){
    draft.value=state.draft
    draftBox.hidden=false
    draftStatus.textContent='Restored draft · Review the decisions, owners and dates before saving or sharing.'
   }
   storageStatus.textContent='Restored your saved meeting.'
  }
 }catch(_){
  storageBlocked=true
  storageStatus.textContent='Saved notes could not be loaded. Changes are paused to protect them; reload to retry.'
 }finally{
  document.querySelector('main').inert=false
  finishLoad()
 }
})()
