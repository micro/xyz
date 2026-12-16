const file=field('PDF files in merge order','','file')
file.multiple=true;file.accept='application/pdf'
const order=field('Pages in output order',''),rotate=field('Turn pages','0','select',['0','90','180','270']),numbers=field('Page numbers','Off','select',['Off','On'])
order.placeholder='All pages, or 3, 1, 2'
const note=field('Text to add to one page'),pageNo=num('Output page',1),x=num('From left (pt)',36),y=num('From top (pt)',56),size=num('Text size (pt)',14)
el('p',box,'Select files, then choose pages across the combined document. Text is added over the original page in its original orientation. Existing text cannot be replaced or securely redacted. Use unsigned, unlocked PDFs.')
let sources=[]
file.onchange=safe(async()=>{
 sources=[];show('Reading pages…')
 let start=1,items=[]
 if([...file.files].reduce((s,f)=>s+f.size,0)>30000000)throw Error('Choose less than 30 MB in total.')
 for(const f of file.files){
 const doc=await PDFDocument.load(await f.arrayBuffer())
 const pages=doc.getPageCount()
 items.push(f.name+'  ·  '+start+'–'+(start+pages-1))
 for(let i=0;i<pages;i++)sources.push([doc,i])
 start+=pages
 }
 show(items.join('\n'))
})
btn('Create edited PDF',async()=>{
 if(!sources.length)throw Error('Select at least one PDF.')
 const indices=order.value.trim()?order.value.split(',').map(i=>Number(i.trim())-1):sources.map((_,i)=>i)
 if(indices.length>500||indices.some(i=>!Number.isInteger(i)||!sources[i]))throw Error('Use up to 500 page numbers separated by commas.')
 const target=read(pageNo,1)
 if(note.value&&(!Number.isInteger(target)||target>indices.length))throw Error('Choose a valid output page.')
 const pdf=await PDFDocument.create(),font=await pdf.embedFont('Helvetica')
 for(const [i,id] of indices.entries()){
 const [doc,idx]=sources[id]
 const [page]=await pdf.copyPages(doc,[idx])
 pdf.addPage(page)
 const w=page.getWidth(),h=page.getHeight()
 if(note.value&&target===i+1){
 const fs=read(size,5,120),left=read(x,0,w),top=read(y,fs,h)
 if(font.widthOfTextAtSize(note.value,fs)>w-left)throw Error('Text exceeds the page width. Use a smaller size.')
 page.drawText(note.value,{x:left,y:h-top,size:fs,font})}
 if(numbers.value==='On')page.drawText(String(i+1),{x:w/2,y:18,size:10,font})
 page.setRotation(degrees((page.getRotation().angle+Number(rotate.value))%360))
 }
 ready(new Blob([await pdf.save()],{type:'application/pdf'}),'edited.pdf')
 show(indices.length+' pages ready')
})
