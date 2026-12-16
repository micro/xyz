const file=field('Choose a photo','','file')
file.accept='image/jpeg,image/png,image/webp,image/gif'
file.multiple=[13,14].includes(n)
let pics=[],seq=0
const f=[],set=(label,value,type='number',items)=>f.push(field(label,value,type,items))
const pick=(label,items)=>set(label,items[0],'select',items)
switch(n){
 case 0:pick('Fit to',['Width','Height']);set('Pixels',800);break
 case 1:set('Quality (%)',75);break
 case 2:for(const [i,l] of ['Left','Top','Width','Height'].entries())set(l,i<2?0:100);break
 case 3:pick('Save as',['JPEG','PNG','WebP']);break
 case 4:pick('Transform',['Right 90°','Left 90°','180°','Mirror']);break
 case 5:set('Watermark','© Studio','text');set('Opacity (%)',65);break
 case 7:set('Margin (px)',28);set('Frame','#ecdfbe','color');break
 case 8:pick('Size',['1200 × 630','1080 × 1920','1080 × 1080']);break
 case 9:set('Brightness (%)',110);set('Saturation (%)',90);set('Contrast (%)',125);break
 case 10:set('Pixels across',32);break
 case 13:set('Strip width',600);break
 case 14:set('Columns',3);break
 case 16:pick('Size',['64','16','32','128','192','512']);break
 case 17:set('Top','A good day','text');set('Bottom','to start','text');break
 case 19:set('Shadow','#2c2467','color');set('Light','#ffda85','color')
}
function fit(g,p,x,y,w,h){const k=Math.max(w/p.width,h/p.height);g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(p,x+(w-p.width*k)/2,y+(h-p.height*k)/2,p.width*k,p.height*k);g.restore()}
const hex=a=>'#'+Array.from(a).slice(0,3).map(c=>c.toString(16).padStart(2,'0')).join('')
function draw(){
 if(!pics.length)return
 const id=++seq,p=pics[0],W=p.width,H=p.height,v=(i,min=1,max=12000)=>Math.round(read(f[i],min,max)),a=f[0]?.value
 let w=W,h=H,margin=0,cols
 if(n===0){const k=v(1)/(a==='Width'?W:H);w=Math.max(1,Math.round(W*k));h=Math.max(1,Math.round(H*k))}
 if(n===2){w=v(2);h=v(3);if(v(0,0)+w>W||v(1,0)+h>H)throw Error('Crop must fit inside '+W+' × '+H)}
 if(n===4&&f[0].selectedIndex<2){w=H;h=W}
 if(n===6)w=h=Math.min(W,H,1024)
 if(n===7){margin=v(0,0);w+=margin*2;h+=margin*2}
 if(n===8)[w,h]=a.split(' × ').map(Number)
 if(n===13){w=v(0);h=pics.reduce((t,m)=>t+Math.ceil(w*m.height/m.width),0)}
 if(n===14){cols=v(0,1,6);w=cols*360;h=Math.ceil(pics.length/cols)*300}
 if(n===16)w=h=Number(a)
 const g=canvas(w,h)
 if(n===1||a==='JPEG'){g.fillStyle='white';g.fillRect(0,0,w,h)}
 if(n===2)g.drawImage(p,v(0,0),v(1,0),w,h,0,0,w,h)
 else if(n===4){g.translate(w/2,h/2);if(a==='Mirror')g.scale(-1,1);else g.rotate([1,-1,2][f[0].selectedIndex]*Math.PI/2);g.drawImage(p,-W/2,-H/2)}
 else if([6,8,16].includes(n)){if(n===6){g.beginPath();g.arc(w/2,h/2,w/2,0,7);g.clip()}fit(g,p,0,0,w,h)}
 else if(n===7){g.fillStyle=f[1].value;g.fillRect(0,0,w,h);g.drawImage(p,margin,margin)}
 else if(n===10){const t=document.createElement('canvas');t.width=v(0,1,1024);t.height=Math.max(1,Math.round(t.width*h/w));t.getContext('2d').drawImage(p,0,0,t.width,t.height);g.imageSmoothingEnabled=false;g.drawImage(t,0,0,w,h)}
 else if(n===13){let y=0;for(const m of pics){const b=Math.ceil(w*m.height/m.width);g.drawImage(m,0,y,w,b);y+=b}}
 else if(n===14){g.fillStyle='white';g.fillRect(0,0,w,h);pics.forEach((m,i)=>fit(g,m,i%cols*360+10,Math.floor(i/cols)*300+10,340,280))}
 else{
 if(n===9)g.filter='brightness('+v(0,0,300)+'%) saturate('+v(1,0,300)+'%) contrast('+v(2,0,300)+'%)'
 if(n===18)g.filter='invert(1)'
 g.drawImage(p,0,0,w,h)
 }
 if(n===5||n===17){
 const size=Math.min(h/6,w/(n===5?21:12));g.font='bold '+size+'px sans-serif';g.fillStyle='white';g.lineWidth=size/12;g.textAlign=n===5?'right':'center'
 if(n===5)g.globalAlpha=v(1,0,100)/100
 function title(t,x,y){g.strokeText(t,x,y,w*.94);g.fillText(t,x,y,w*.94)}
 if(n===5)title(a,w*.96,h-size*.6);else{title(a,w/2,size*1.2);title(f[1].value,w/2,h-size*.4)}
 }
 if(n===11||n===19){
 const pix=g.getImageData(0,0,w,h),d=pix.data
 if(n===11){
 const map=new Map()
 for(let i=0;i<d.length;i+=4*Math.max(1,Math.floor(w*h/30000))){
 if(d[i+3]<128)continue
 const colour=hex(d.slice(i,i+3).map(c=>Math.min(255,Math.round(c/16)*16)))
 map.set(colour,(map.get(colour)||0)+1)}
 const colors=[...map].sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0])
 for(const c of colors){const chip=el('div',box,c);chip.style.borderLeft='60px solid '+c;chip.style.padding='5px'}
 textFile(colors.join('\n'));return}
 const [lo,hi]=f.map(x=>x.value.slice(1).match(/../g).map(y=>parseInt(y,16)))
 for(let i=0;i<d.length;i+=4){const t=(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2])/255;for(let j=0;j<3;j++)d[i+j]=lo[j]+t*(hi[j]-lo[j])}
 g.putImageData(pix,0,0)
 }
 if(n===12){show('Tap the photo to sample a colour');g.canvas.onclick=e=>{const r=g.canvas.getBoundingClientRect(),d=g.getImageData((e.clientX-r.x)*w/r.width,(e.clientY-r.y)*h/r.height,1,1).data;show(hex(d)+'   rgb('+Array.from(d).slice(0,3).join(', ')+')');out.style.borderLeft='48px solid '+hex(d)};return}
 const original=W+' × '+H+' px · '+file.files[0].size.toLocaleString()+' bytes'
 if(n===15){function gcd(a,b){return b?gcd(b,a%b):a}const k=gcd(W,H);show(original+'\n'+W/k+':'+H/k+' · '+file.files[0].type);return}
 const type=n===1?'jpeg':n===3?a.toLowerCase():'png'
 const quality=n===1?v(0,1,100)/100:.92
 g.canvas.toBlob(b=>{if(seq!==id)return;if(!b||b.type!=='image/'+type){msg.textContent='This format is unavailable in your browser.';return}
 show((pics.length===1?original+'\n':'')+'Output  '+w+' × '+h+' px · '+b.size.toLocaleString()+' bytes');ready(b,'result.'+(type==='jpeg'?'jpg':type))},'image/'+type,quality)
}
file.onchange=safe(async()=>{
 if(!file.files.length)return
 if(file.files.length>12)throw Error('Choose up to 12 images.')
 pics.forEach(p=>p.close());pics=[]
 const id=++seq
 for(const item of file.files){
 const p=await createImageBitmap(item)
 if(id!==seq){p.close();return}
 if(p.width*p.height>18000000||pics.reduce((s,x)=>s+x.width*x.height,0)+p.width*p.height>36000000){p.close();throw Error('Choose smaller images.')}
 pics.push(p)
 }
 if(n===2){f[2].value=pics[0].width;f[3].value=pics[0].height}
 draw()
})
for(const input of f)input.oninput=safe(draw)
