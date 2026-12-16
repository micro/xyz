const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
module.exports=root=>{
 const a=JSON.parse(fs.readFileSync(root+'/app.json')),page=fs.readFileSync(root+'/index.html','utf8')
 assert(page.includes('<title>'+a.name+'</title>'))
 assert(Buffer.byteLength(page)<256*1024)
 assert(!page.includes('__LOGIC__')&&!page.includes('innerHTML'))
 if(a.slug==='word-counter'){
  let output,exported,run
  const input={value:''},save={}
  vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'word-counter.js'),'utf8'),{
   field:()=>input,live:fn=>{run=fn;fn()},show:value=>{output=value},
   ready:(blob,name)=>{exported=name},Blob,save
  })
  assert(output.includes('0 words')&&output.includes('No words yet'))
  input.value='Hello hello world!'
  run()
  assert(output.includes('3 words')&&output.includes('2 unique words'))
  assert(output.includes('2   hello')&&output.includes('1   world'))
  assert.equal(exported,'word-counter.txt')
 }
 new vm.Script(page.split('<script>')[1].split('</script>')[0])
}
