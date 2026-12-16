// Against a disposable Mu instance with these apps installed publicly.
// Pass its URL and a Playwright storageState file for a test account.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const [base,storageState]=process.argv.slice(2);
if(!base||!storageState)throw Error('Pass a local test URL and test account storage state.');
const origin=new URL(base);
assert(['localhost','127.0.0.1','[::1]'].includes(origin.hostname),'Use a disposable local test server');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const page=await browser.newPage({storageState,viewport:{width:390,height:850}});
  page.setDefaultTimeout(8000);
  page.on('dialog',dialog=>dialog.accept());
  for(const slug of ['feedback','requests','community','creators','leaderboard']){
   const url=new URL('/apps/'+slug,origin).href;
   await page.goto(url);
   const f=page.frameLocator('#app-frame');
   if(slug==='leaderboard'){
    await f.locator('#status').filter({hasText:/No entries|shown/}).waitFor();
    continue;
   }
   const title='Browser test '+Date.now();
   await f.locator('#add').click();
   await f.locator('#title').fill(title);
   if(await f.locator('#slug').isVisible())await f.locator('#slug').fill('feedback');
   await f.locator('#body').fill('Does the app open?');
   await f.getByText('Publish',{exact:true}).click();
   const article=f.locator('article').filter({hasText:title});
   await article.waitFor();
   const guest=await browser.newPage({viewport:{width:320,height:780}});
   await guest.goto(url);
   const card=guest.frameLocator('#app-frame').locator('article').filter({hasText:title});
   await card.waitFor();
   assert.equal(await card.getByText('Delete',{exact:true}).count(),0);
   assert(await card.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await guest.close();
   await page.reload();
   await article.locator('summary').click();
   await article.locator('details textarea').fill('Yes');
   await article.getByText('Reply',{exact:true}).click();
   await article.locator('aside button').click();
   await article.locator('aside').waitFor({state:'detached'});
   if(['feedback','requests'].includes(slug)){
    await article.getByText('Close',{exact:true}).click();
    await article.getByText('Reopen',{exact:true}).waitFor();
   }
   await article.getByText('Delete',{exact:true}).click();
   await article.waitFor({state:'detached'});
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
