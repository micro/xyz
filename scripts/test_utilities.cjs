// Run with Playwright, pdf-lib and ffmpeg installed.
const {chromium}=require('playwright'),{PDFDocument}=require('pdf-lib')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'xyz-'))
function fixture(name,source){
 const file=path.join(temp,name)
 require('node:child_process').execFileSync('ffmpeg',['-v','error','-f','lavfi','-i',source,'-t','1',file])
 return file
}
const wav=fixture('tone.wav','sine=frequency=600'),movie=fixture('clip.webm','color=c=blue:s=160x90:r=5')
const root=path.resolve(__dirname,'..')
let family=-1
const entries=fs.readFileSync(path.join(root,'shared/pocket/list.txt'),'utf8').trim().split('\n').flatMap(line=>{
 if(line.startsWith('# ')){family++;return []}
 const [slot,name]=line.split('|')
 assert(Number.isInteger(Number(slot))&&Number(slot)>=0&&Number(slot)<10)
 return [[family*10+Number(slot),name.toLowerCase().replace(/[^a-z0-9]+/g,'-')]]
})
assert.equal(new Set(entries.map(([i])=>i)).size,entries.length)
assert.equal(new Set(entries.map(([,slug])=>slug)).size,entries.length)
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
 const doc=await PDFDocument.create();doc.addPage([300,400]);doc.addPage([450,500])
 const pdf=Buffer.from(await doc.save())
 const p=await b.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(3500)
 await p.setContent('<body style="background:#ff6611"></body>')
 const img=await p.screenshot({clip:{x:0,y:0,width:240,height:180}})
 async function download(){
 const [file]=await Promise.all([p.waitForEvent('download'),p.locator('#save').click()])
 return fs.readFileSync(await file.path())
 }
 await p.goto('file://'+path.join(root,'index.html'))
 await p.fill('input[type=search]','unmatchedxyz')
 assert.equal(await p.locator('.card:visible').count(),0)
 await p.fill('input[type=search]','teleprompter')
 assert.equal(await p.locator('.card:visible').count(),1)
 await p.goto('file://'+path.join(root,'apps/teleprompter/index.html'))
 await p.fill('textarea','A long line of text. '.repeat(500))
 await p.getByText('Play / pause',{exact:true}).click()
 await p.waitForFunction(()=>document.querySelector('#view').scrollTop>24)
 await p.getByText('Rewind',{exact:true}).click()
 await p.waitForFunction(()=>{const y=document.querySelector('#view').scrollTop;return y>0&&y<20})
 for(const width of [360,1280]){
 await p.setViewportSize({width,height:850})
 for(const [i,slug] of entries){
 try{
 require(path.join(root,'apps',slug,'test.cjs'))
 await p.goto('file://'+path.join(root,'apps',slug,'index.html'))
 const first=p.locator('#buttons button').first()
 if(i<=23)await p.waitForSelector('#fields input')
 if(i<20||i===21)await p.locator('input[type=file]').setInputFiles({name:'test.png',mimeType:'image/png',buffer:img})
 if(i===20){
 await p.locator('input[type=file]').setInputFiles({name:'sample.pdf',mimeType:'application/pdf',buffer:pdf})
 await p.waitForFunction(()=>document.querySelector('#out').textContent.includes('sample.pdf'))
 await p.locator('input[type=text]').first().fill('2,1')
 await p.locator('input[type=text]').last().fill('Sample')
 await p.locator('select').first().selectOption('90')
 }
 if(i>=20&&i<=23)await first.click()
 if(i===24){const rect=await p.locator('canvas').boundingBox();await p.mouse.move(rect.x+5,rect.y+5);await p.mouse.down();await p.mouse.move(rect.x+60,rect.y+45);await p.mouse.up()}
 if(i>=80&&i<=87){
 await p.locator('input[type=file]').setInputFiles(i===87?movie:wav)
 await p.waitForFunction(()=>document.querySelector('video')?.readyState>=2||document.querySelector('#out').textContent.includes('Hz'))
 await first.click()
 }
 if(i>=90&&i<=93||i===95)await first.click()
 if(i===94)await p.locator('input[type=checkbox]').first().check()
 if(i===12)await p.locator('canvas').click()
 if((i<25&&![12,15].includes(i))||i>=80&&i<=87||i===79){
 const data=await download()
 assert(data.length>(i===11?0:40))
 if(i>=20&&i<=23){
 const result=await PDFDocument.load(data)
 assert.equal(result.getPageCount(),i===20?2:1)
 if(i===20){assert.equal(result.getPage(0).getWidth(),450);assert.equal(result.getPage(0).getRotation().angle,90)}
 }else if(i>=80&&i<=85)assert.equal(data.toString('ascii',0,4),'RIFF')
 else if(i===0)assert.equal(data.readUInt32BE(16),800)
 }
 if(i===40){await p.locator('textarea').fill('oops');assert(await p.locator('#save').isHidden());await p.locator('textarea').fill('{"ok":true}')}
 if(i===43)assert.equal(JSON.parse(await p.locator('#out').textContent())[0].name,'Ava')
 if(i===60)assert.match(await p.locator('#out').textContent(),/375/)
 if(i===95)assert.match(await p.locator('#out').textContent(),/1/)
 assert.equal(await p.locator('#msg').textContent(),'')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 assert(!await p.evaluate(()=>document.querySelector('#out').textContent.includes('NaN')))
 }catch(e){console.error(width,slug,e.message.slice(0,130),await p.locator('#msg').textContent().catch(()=>''));errors.push(slug)}
 }
 console.log(width,entries.length,'tested')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close();fs.rmSync(temp,{recursive:true,force:true})}
})()
