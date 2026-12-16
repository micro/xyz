const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  for(const slug of ['community','feedback','requests','creators']){
   const page=await browser.newPage();
   page.setDefaultTimeout(4000);
   await page.addInitScript(()=>{
    window.sent=[];
    window.mu={db:{
     async list(collection,{where}){
      if(collection==='posts')return ['first','second'].map(id=>({id,data:{title:id,body:id}}));
      if(where.post==='first'&&!window.release)await new Promise(resolve=>window.release=resolve);
      return [];
     },
     async create(collection,data){sent.push(data);return {owner:'tester'}}
    }};
   });
   await page.goto('file://'+path.resolve(__dirname,'../apps',slug,'index.html'));
   const threads=page.locator('details');
   await threads.first().locator('summary').click();
   await page.waitForFunction(()=>!!window.release);
   await threads.last().locator('summary').click();
   await threads.last().getByText('No replies yet.').waitFor();
   const first=threads.first();
   await first.locator('textarea').fill('Keep this reply');
   await first.getByRole('button',{name:'Reply',exact:true}).click();
   await page.evaluate(()=>window.release());
   await page.waitForFunction(()=>sent.length===1&&!document.querySelector('details textarea').disabled);
   assert.deepEqual(await page.evaluate(()=>sent),[{post:'first',text:'Keep this reply'}]);
   await page.close();
  }
 }finally{await browser.close()}
})();
