if(n===1){
 const file=field('Choose images in page order','','file');file.accept='image/jpeg,image/png,image/webp';file.multiple=true
 const margin=num('Margin (pt)',24)
 btn('Make PDF',async()=>{
 if(!file.files.length||file.files.length>20)throw Error('Select 1–20 pictures.')
 const m=read(margin,0,200),pdf=await PDFDocument.create()
 for(const f of file.files){
 const img=await createImageBitmap(f)
 const k=Math.min(1,2000/Math.max(img.width,img.height)),g=canvas(Math.max(1,img.width*k),Math.max(1,img.height*k))
 g.fillStyle='#fff';g.fillRect(0,0,g.canvas.width,g.canvas.height);g.drawImage(img,0,0,g.canvas.width,g.canvas.height);img.close()
 const photo=await pdf.embedJpg(g.canvas.toDataURL('image/jpeg',.9))
 const fit=photo.scaleToFit(595-2*m,842-2*m)
 pdf.addPage([595,842]).drawImage(photo,{x:(595-fit.width)/2,y:(842-fit.height)/2,...fit})
 }
 show(file.files.length+' pages ready');ready(new Blob([await pdf.save()],{type:'application/pdf'}),'photos.pdf')
 })
}else if(n===2||n===3){
 const invoice=n===3
 const who=field('From','Your name'),to=field('To','Recipient'),date=field('Date',new Date().toISOString().slice(0,10),'date'),ref=field(invoice?'Invoice number':'Subject',invoice?'001':'A quick note')
 const body=field(invoice?'One item per line · description | quantity | unit price':'Letter',invoice?'Design work | 3 | 40\nMaterials | 1 | 15':'Dear Alex,\n\nThank you for your message.\n\nBest wishes,','area')
 const currency=invoice?field('Currency','GBP'):null
 btn('Create PDF',async()=>{
 const pdf=await PDFDocument.create(),font=await pdf.embedFont('Helvetica')
 let page,y=0,summary=[]
 function line(text,sz=12){
 if(y<56){page=pdf.addPage([595,842]);y=790}
 if(font.widthOfTextAtSize(text,sz)>510)throw Error('A line is too wide. Shorten the item or heading.')
 page.drawText(text,{x:42,y,size:sz,font});y-=sz+10
 }
 line(invoice?'Invoice '+ref.value:ref.value,22);line(date.value);line('From   '+who.value);line('To   '+to.value);line('')
 let total=0
 for(const row of body.value.split('\n')){
 if(invoice){
 if(!row.trim())continue
 const [label,q,p]=row.split('|').map(x=>x.trim())
 if(!label||!q||!p||!Number.isFinite(q*p)||q<=0||p<0)throw Error('Use item | quantity | unit price for every row.')
 const cents=Math.round(Number(p)*100*Number(q));total+=cents
 line(label+'    '+q+' × '+p+'    '+(cents/100).toFixed(2))
 }else{
 let part=''
 for(const word of row.split(/\s+/)){
 if(font.widthOfTextAtSize(part+word,12)>495){line(part);part=''}
 part+=word+' '
 }line(part)
 }}
 if(invoice){line('');line('Total    '+currency.value+' '+(total/100).toFixed(2),18)}
 show(invoice?'Total  '+currency.value+' '+(total/100).toFixed(2):pdf.getPageCount()+' page(s)')
 ready(new Blob([await pdf.save()],{type:'application/pdf'}),invoice?'invoice.pdf':'letter.pdf')
 })
}else if(n===4){
 const g=canvas(900,350),c=g.canvas
 g.lineWidth=4;g.lineCap='round';g.strokeStyle='#192a40'
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);g.beginPath();g.moveTo(e.offsetX*900/c.clientWidth,e.offsetY*350/c.clientHeight);save.hidden=true}
 c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId)){g.lineTo(e.offsetX*900/c.clientWidth,e.offsetY*350/c.clientHeight);g.stroke()}}
 c.onpointerup=()=>png(g)
 btn('Clear',()=>{g.clearRect(0,0,900,350);save.hidden=true})
}else{
 const file=n===5?field('Optional UTF-8 file','','file'):null
 const input=field('Text',n===8?'# Notes\n- First idea\n- Second idea':'Paste or type your text here.','area')
 if(file)file.onchange=safe(async()=>{input.value=await file.files[0].text();input.dispatchEvent(new Event('input'))})
 const opt=[6,7,9].includes(n)?num(n===6?'Font size':n===7?'Pixels per second':'Words per page',n===6?22:n===7?36:300):null
 const spacing=n===6?num('Line height',1.6):null
 let timer,pos
 if(n===7){
 box.style.cssText='height:46vh;white-space:pre-wrap;overflow-wrap:anywhere;font-size:30px;padding-block:16vh'
 btn('Play / pause',()=>{if(timer){clearInterval(timer);timer=null;return}
 const speed=read(opt,1,400);pos=box.scrollTop
 timer=setInterval(()=>{box.scrollTop=pos+=speed/30;if(box.scrollHeight<=box.clientHeight+box.scrollTop+1){clearInterval(timer);timer=null}},1000/30)})
 btn('Rewind',()=>pos=box.scrollTop=0)
 }
 live(()=>{
 const s=input.value
 if(n===5||n===8)ready(new Blob([s]),n===8?'notes.md':'notes.txt')
 if(n===6){box.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font-size:'+read(opt,10,80)+'px;line-height:'+read(spacing,1,4);box.textContent=s}
 if(n===7)box.textContent=s
 if(n===8){box.replaceChildren();for(const row of s.split('\n')){
 const h=row.match(/^(#{1,3}) /)
 el(h?'h'+h[1].length:'p',box,h?row.slice(h[0].length):row.replace(/^- /,'• '))}}
 if(n===9){const w=s.match(/\S+/g)?.length||0;show(w+' words · '+Math.ceil(w/read(opt,1))+' pages')}
 })
}
