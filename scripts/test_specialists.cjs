// Exercise the optional SDK with synthetic responses, without paid requests.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs')
const root=path.resolve(__dirname,'..')
const entries=[]
for(const kind of ['agent','workflow']){
 for(const slug of fs.readdirSync(path.join(root,kind+'s'))){
  const file=path.join(root,kind+'s',slug,kind.toUpperCase()+'.md')
  if(fs.existsSync(file))entries.push({...JSON.parse(fs.readFileSync(file,'utf8').split('---\n')[1]),kind,slug,calls:kind==='agent'?1:2})
 }
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  for(const width of [360,1280]){
   const p=await browser.newPage({viewport:{width,height:800}})
   p.setDefaultTimeout(4000)
   await p.addInitScript(entries=>{
    window.calls=[]
    function api(kind){
     const items=entries.filter(x=>x.kind===kind)
     return {list:async()=>items,available:async slug=>items.some(x=>x.slug===slug),
      run:async (slug,input)=>{window.calls.push({slug,input});return 'Synthetic result <b>text</b>'}}
    }
    window.mu={agents:api('agent'),workflows:api('workflow')}
   },entries)
   let n=0
   for(const app of JSON.parse(fs.readFileSync(path.join(root,'catalog.json')))){
    const file=path.join(root,app.path)
    if(!fs.readFileSync(file,'utf8').includes('Discovery sends no form data'))continue
    n++
    await p.goto('file://'+file)
    const run=p.getByRole('button',{name:/^Run /})
    await run.waitFor()
    assert.equal(await p.evaluate(()=>calls.length),0)
    await run.click()
    await p.getByText('Synthetic result <b>text</b>').waitFor()
    assert.equal(await p.evaluate(()=>calls.length),1)
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),app.slug)
   }
   assert.equal(n,10)
   await p.goto('file://'+path.join(root,'apps/specialists/index.html'))
   await p.getByText('Personal Brief is ready').waitFor()
   assert.equal(await p.locator('#workflow').getAttribute('aria-pressed'),'true')
   assert.equal(await p.locator('#choice').inputValue(),'personal-brief')
   assert.match(await p.locator('#description').textContent(),/no account data is fetched automatically/i)
   assert.match(await p.locator('#panel > p').last().textContent(),/cannot access your private account data/i)
   assert.equal(await p.evaluate(()=>calls.length),0)
   await p.locator('#example').click()
   assert.match(await p.locator('#input').inputValue(),/Europe\/London/)
   await p.locator('#run').click()
   await p.getByText(/Synthetic result/).waitFor()
   assert.deepEqual(await p.evaluate(()=>calls.map(({slug,input})=>({slug,input}))),[{slug:'personal-brief',input:entries.find(x=>x.slug==='personal-brief').example}])
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   console.log(width,n,'integrations and launcher passed')
   await p.close()
  }
 }finally{await browser.close()}
})()
