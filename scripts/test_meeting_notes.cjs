// Exercise real browser interaction with a fixture-only workflow and save API.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path')
const url='file://'+path.join(__dirname,'../apps/meeting-notes/index.html')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  for(const width of [350,1280]){
   const p=await browser.newPage({viewport:{width,height:850}})
   p.setDefaultTimeout(5000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   // No Mu, no model: save notes as a real local download.
   await p.goto(url)
   await p.evaluate(()=>localStorage.clear())
   await p.reload()
   await p.getByLabel('Meeting',{exact:true}).fill('Planning')
   await p.getByLabel('Notes',{exact:true}).fill('Ada agreed to send the report.')
   assert.equal(await p.getByRole('button',{name:'Prepare follow-up'}).count(),0)
   const [download]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Save meeting notes'}).click()])
   assert.equal(download.suggestedFilename(),'meeting-notes.txt')
   assert.match(require('node:fs').readFileSync(await download.path(),'utf8'),/Ada agreed/)
   await p.addInitScript(()=>{
    window.calls=[];window.saved=[];window.fail=false;window.delay=false;window.failStore=false
    window.mu={
     store:{get:async key=>localStorage.getItem(key),set:async(key,value)=>{if(failStore)throw Error('store unavailable');localStorage.setItem(key,value)}},
     agent:()=>{throw Error('Unexpected extra model request')},
     workflows:{available:async slug=>slug==='meeting-follow-up',run:async(slug,input)=>{
      calls.push({slug,input})
      if(fail)throw Error('Workflow unavailable')
      if(delay)await new Promise(r=>window.finish=r)
      return 'Actions: Ada — send the report. Deadline not agreed.'
     }},
     saveFile:async(name,blob)=>{saved.push({name,text:await blob.text()});return true}
    }
   })
   await p.reload()
   await p.getByText('Restored your saved meeting.').waitFor()
   assert.equal(await p.getByLabel('Meeting',{exact:true}).inputValue(),'Planning')
   assert.equal(await p.getByLabel('Notes',{exact:true}).inputValue(),'Ada agreed to send the report.')
   const action=p.getByRole('button',{name:'Prepare follow-up'})
   await action.waitFor()
   assert.equal(await action.isDisabled(),false)
   assert.equal(await p.evaluate(()=>calls.length),0)
   await p.getByLabel('Actions',{exact:true}).fill('No due date agreed')
   await action.click()
   const draft=p.getByLabel('Follow-up draft',{exact:true})
   await draft.waitFor({state:'visible'})
   assert.match(await draft.inputValue(),/Deadline not agreed/)
   assert.equal(await p.evaluate(()=>calls.length),1)
   assert.equal(await p.evaluate(()=>calls[0].slug),'meeting-follow-up')
   assert.match(await p.evaluate(()=>calls[0].input),/No due date agreed/)
   await draft.fill('Reviewed draft: Ada to send report; due date still open.')
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('xyz:meeting-notes:v1')).draft==='Reviewed draft: Ada to send report; due date still open.')
   await p.getByRole('button',{name:'Save follow-up draft'}).click()
   await p.waitForFunction(()=>saved.length===1)
   assert.deepEqual(await p.evaluate(()=>saved[0]),{name:'meeting-follow-up.txt',text:'Reviewed draft: Ada to send report; due date still open.'})
   // The structured meeting and reviewed draft survive a real reload.
   await p.reload()
   await p.getByText('Restored your saved meeting.').waitFor()
   assert.equal(await p.getByLabel('Actions',{exact:true}).inputValue(),'No due date agreed')
   assert.equal(await p.getByLabel('Follow-up draft',{exact:true}).inputValue(),'Reviewed draft: Ada to send report; due date still open.')
   // Editing input invalidates any stale in-flight draft; no accidental write.
   await p.evaluate(()=>{delay=true})
   await action.click()
   await p.waitForFunction(()=>typeof finish==='function')
   await p.getByLabel('Notes',{exact:true}).fill('Updated notes')
   await p.evaluate(()=>finish())
   await p.getByText('Notes changed. Run again to prepare a draft from the latest notes.').waitFor()
   assert(await draft.isHidden())
   await p.evaluate(()=>{delay=false;fail=true})
   await action.click()
   await p.getByText('Workflow unavailable',{exact:true}).waitFor()
   assert.equal(await p.getByLabel('Notes',{exact:true}).inputValue(),'Updated notes')
   await p.getByRole('button',{name:'Save meeting notes'}).click()
   await p.waitForFunction(()=>saved.length===1)
   assert.match(await p.evaluate(()=>saved[0].text),/Updated notes/)
   // Failed storage writes are visible and leave the last acknowledged state intact.
   const savedBeforeFailure=await p.evaluate(()=>localStorage.getItem('xyz:meeting-notes:v1'))
   await p.evaluate(()=>{failStore=true})
   await p.getByLabel('Decisions',{exact:true}).fill('Decision still being discussed')
   await p.getByText(/Could not save\. Your previous saved notes are unchanged/).waitFor()
   assert.equal(await p.evaluate(()=>localStorage.getItem('xyz:meeting-notes:v1')),savedBeforeFailure)
   await p.evaluate(()=>{failStore=false})
   await p.getByLabel('Decisions',{exact:true}).fill('Decision agreed')
   await p.getByText('Saved privately.').waitFor()
   // Writer and loader enforce the same schema; an oversized paste cannot replace good data.
   const savedBeforeOversize=await p.evaluate(()=>localStorage.getItem('xyz:meeting-notes:v1'))
   await p.getByLabel('Notes',{exact:true}).fill('x'.repeat(20001))
   await p.getByText(/Keep each field under 20,000 characters/).waitFor()
   assert.equal(await p.evaluate(()=>localStorage.getItem('xyz:meeting-notes:v1')),savedBeforeOversize)
   await p.getByLabel('Notes',{exact:true}).fill('Updated notes')
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('xyz:meeting-notes:v1')).fields[1]==='Updated notes')
   await p.evaluate(()=>{fail=false})
   await action.click()
   await draft.waitFor({state:'visible'})
   await draft.fill('Reviewed retryable draft')
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('xyz:meeting-notes:v1')).draft==='Reviewed retryable draft')
   // A rejected clear restores the page so it remains retryable after recovery.
   const savedBeforeClear=await p.evaluate(()=>localStorage.getItem('xyz:meeting-notes:v1'))
   await p.evaluate(()=>{failStore=true})
   p.once('dialog',dialog=>dialog.accept())
   await p.getByRole('button',{name:'Clear meeting'}).click()
   await p.getByText(/Could not save\. Your previous saved notes are unchanged/).waitFor()
   assert.equal(await p.getByLabel('Decisions',{exact:true}).inputValue(),'Decision agreed')
   assert.equal(await p.getByLabel('Notes',{exact:true}).inputValue(),'Updated notes')
   assert.equal(await draft.inputValue(),'Reviewed retryable draft')
   assert.equal(await p.evaluate(()=>localStorage.getItem('xyz:meeting-notes:v1')),savedBeforeClear)
   // Clearing is deliberate, persisted, and leaves no workflow draft behind.
   await p.evaluate(()=>{failStore=false})
   p.once('dialog',dialog=>dialog.accept())
   await p.getByRole('button',{name:'Clear meeting'}).click()
   await p.getByText('Meeting cleared.').waitFor()
   assert.equal(await p.getByLabel('Meeting',{exact:true}).inputValue(),'')
   assert(await p.getByLabel('Follow-up draft',{exact:true}).isHidden())
   assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('xyz:meeting-notes:v1')).fields),['','','',''])
   // Unreadable saved data blocks later writes instead of silently replacing it.
   await p.evaluate(()=>localStorage.setItem('xyz:meeting-notes:v1','{"version":99}'))
   await p.reload()
   await p.getByText(/Saved notes could not be loaded/).waitFor()
   await p.getByLabel('Notes',{exact:true}).fill('Do not overwrite the unreadable record')
   assert.equal(await p.evaluate(()=>localStorage.getItem('xyz:meeting-notes:v1')),'{"version":99}')
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   assert.deepEqual(errors,[])
   await p.close()
  }
  console.log('PASS: Meeting Notes private restore, explicit clear/export/workflow, failed save and stale input at phone/desktop widths')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
