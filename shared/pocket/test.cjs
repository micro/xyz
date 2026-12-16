const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
module.exports=root=>{
 const a=JSON.parse(fs.readFileSync(root+'/app.json')),page=fs.readFileSync(root+'/index.html','utf8')
 assert(page.includes('<title>'+a.name+'</title>'))
 assert(Buffer.byteLength(page)<256*1024)
 assert(!page.includes('__LOGIC__')&&!page.includes('innerHTML'))
 new vm.Script(page.split('<script>')[1].split('</script>')[0])
}
