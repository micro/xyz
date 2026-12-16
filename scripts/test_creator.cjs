const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
module.exports=function(root){
 const html=fs.readFileSync(root+'/index.html','utf8');
 const script=html.split('<script>')[1].split('</script>')[0];
 new vm.Script(script);
 const {appPath}=vm.runInNewContext(script.slice(script.indexOf('function appPath'),script.indexOf('function link'))+';({appPath})');
 assert.equal(appPath('/apps/my-app'),'/apps/my-app');
 for(const bad of ['../settings','javascript:alert(1)','https://example.org','/apps/app/edit',''])assert.throws(()=>appPath(bad));
 assert(!script.includes('innerHTML'));
 assert(html.includes(JSON.parse(fs.readFileSync(root+'/app.json')).name));
};
