// The optional workflow does not send any input until the user runs it.
// Notes are always available for local export, independently of the workflow.
const meetingFields=['Meeting','Notes','Decisions','Actions'].map((label,i)=>field(label,'',i?'area':'text'))
const meetingText=()=>meetingFields.map(x=>x.parentNode.firstChild.textContent+'\n'+x.value.trim()).join('\n\n')
const hasNotes=()=>meetingFields.slice(1).some(x=>x.value.trim())
const workflowSlug='meeting-follow-up'
let sourceRevision=0, busy=false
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
btn('Save meeting notes',async()=>{
 if(!hasNotes()&&!meetingFields[0].value.trim())throw Error('Add meeting notes first.')
 ready(new Blob([meetingText()],{type:'text/plain;charset=utf-8'}),'meeting-notes.txt')
 await save.onclick()
 save.hidden=true
})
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
}))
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
