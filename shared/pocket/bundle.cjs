// Rebuild the offline PDF engine with Node, pdf-lib 1.17.1 and esbuild.
const fs=require('fs'),path=require('path'),zlib=require('zlib'),esbuild=require('esbuild')
const notices=[]
for(const [pkg,files] of Object.entries({'pdf-lib':['LICENSE.md'],'@pdf-lib/standard-fonts':['LICENSE.md'],'@pdf-lib/upng':['LICENSE'],pako:['LICENSE'],tslib:['LICENSE.txt','CopyrightNotice.txt']})){
 const base=path.resolve(path.dirname(require.resolve('pdf-lib/package.json')),'..',pkg)
 notices.push(pkg+' '+require(path.join(base,'package.json')).version,...files.map(f=>fs.readFileSync(path.join(base,f),'utf8')))
}
fs.writeFileSync(path.join(__dirname,'NOTICES.txt'),notices.join('\n'))
esbuild.build({
 stdin:{contents:"import {PDFDocument,degrees} from 'pdf-lib';window.PDFLib={PDFDocument,degrees}",resolveDir:__dirname},
 bundle:true,write:false,minify:true,nodePaths:require.resolve.paths('pdf-lib'),
 plugins:[{name:'only-helvetica',setup(build){
 // Only the Helvetica metrics and standard encodings are needed for new labels.
 build.onLoad({filter:/\.compressed\.json$/},args=>{
 if(!/standard-fonts/.test(args.path)||/^(Helvetica|all-encodings)\./.test(path.basename(args.path)))return
 return {contents:'""',loader:'json'}
 })
 }}]
}).then(r=>{
 const content='/*\n'+notices.join('\n').replaceAll('*/','* /')+'\n*/\n'+r.outputFiles[0].text
 fs.writeFileSync(path.join(__dirname,'engine.gz.b64'),zlib.gzipSync(content,{level:9}).toString('base64')+'\n')
})
