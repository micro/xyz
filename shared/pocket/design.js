const color=(label,hex)=>field(label,hex,'color')
const rgb=x=>x.value.slice(1).match(/../g).map(y=>parseInt(y,16))
if(n<3){
 const a=color(n===1?'Text':'Start','#16364e'),b=color(n===1?'Background':'End','#f3c66a')
 const opt=n===0?num('Steps',6):n===2?num('Angle',120):null
 live(()=>{
 box.replaceChildren()
 if(n===0){
 const count=Math.trunc(read(opt,2,24)),values=[]
 for(let j=0;j<count;j++){
 const v='#'+rgb(a).map((k,i)=>Math.round(k+(rgb(b)[i]-k)*j/(count-1)).toString(16).padStart(2,'0')).join('')
 const row=el('div',box,v);row.style.cssText='padding:6px;border-left:100px solid '+v;values.push(v)}
 ready(new Blob([values.join('\n')]),'palette.txt')
 }else if(n===1){
 function luminance(f){const [r,g,b]=rgb(f).map(c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b}
 const l=luminance(a),m=luminance(b)
 const sample=el('div',box,'The quick brown fox jumps over the lazy dog.')
 sample.style.cssText='padding:30px;font-size:24px;background:'+b.value+';color:'+a.value
 show(((Math.max(l,m)+.05)/(Math.min(l,m)+.05)).toFixed(2)+':1')
 }else{
 const css='linear-gradient('+read(opt,-360,360)+'deg, '+a.value+', '+b.value+')'
 box.style.cssText='height:190px;border-radius:15px;background:'+css;textFile('background: '+css+';')
 }
 })
}else if(n===3||n===4){
 const args=(n===3?['X','Y','Blur','Spread']:['Top left','Top right','Bottom right','Bottom left']).map((k,i)=>num(k+' (px)',(n===3?[4,12,24,0]:[48,10,48,10])[i]))
 const tint=color(n===3?'Shadow':'Fill','#2b6972')
 const tile=el('div',box)
 box.style.padding='56px 0'
 live(()=>{
 const css=(n===3?'box-shadow: ':'border-radius: ')+args.map((f,i)=>read(f,n===3&&i!==2?-50:0,120)+'px').join(' ')+(n===3?' '+tint.value+'55':'')+';'
 tile.style.cssText='width:65%;height:132px;margin:auto;background:'+(n===3?'#e5f2ef':tint.value)+';'+css;textFile(css)
 })
}else if(n===5||n===8){
 const base=num('Base (px)',n===5?16:4),factor=num(n===5?'Ratio':'Steps',n===5?1.25:8)
 live(()=>{
 box.replaceChildren()
 const list=[]
 for(let i=0;i<(n===5?7:Math.trunc(read(factor,1,20)));i++){
 const size=round(read(base,1,48)*(n===5?read(factor,1,1.6)**(i-2):i+1))
 const sample=el('div',box,size+' px')
 if(n===5)sample.style.fontSize=size+'px';else sample.style.borderLeft=size+'px solid #24736d'
 list.push('--'+(n===5?'font':'space')+'-'+(i+1)+': '+size+'px;')
 }
 textFile(list.join('\n'))
 })
}else if(n===6){
 const w=num('Width',1200),c=num('Columns',12),g=num('Gap',16),m=num('Outer margin',32)
 live(()=>{
 const width=read(w,1),cols=Math.trunc(read(c,1,30)),gap=read(g),margin=read(m),each=(width-2*margin-gap*(cols-1))/cols
 if(each<=0)throw Error('Reduce the gaps or margins.')
 box.replaceChildren();const grid=el('div',box);grid.style.cssText='display:flex;height:120px;padding-inline:'+margin*100/width+'%'
 for(let i=0;i<cols;i++)el('div',grid).style.cssText='background:#216f6a;flex:1;margin-left:'+(i?gap*100/(width-margin*2):0)+'%'
 show(round(each)+' px per column')
 })
}else if(n===7){
 const w=num('Width (px)',1920),h=num('Height (px)',1080),d=num('Diagonal (inches)',24)
 live(()=>show(round(Math.hypot(read(w,1),read(h,1))/read(d,.1))+' pixels per inch'))
}else{
 const w=num('Width',1200),h=num('Height',630),bg=color('Background','#204c57'),fg=color('Text','#ffffff')
 live(()=>{
 const g=canvas(Math.floor(read(w,1,8192)),Math.floor(read(h,1,8192)))
 const {width,height}=g.canvas;g.fillStyle=bg.value;g.fillRect(0,0,width,height);g.fillStyle=fg.value
 g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.max(1,Math.min(width/12,height/4))+'px sans-serif';g.fillText(width+' × '+height,width/2,height/2,width);png(g)
 })
}
