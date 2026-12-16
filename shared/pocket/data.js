function csv(s){
 let rows=[],row=[],value='',quote=false
 for(let i=0;i<s.length;i++){
 const ch=s[i]
 if(ch==='"'){if(quote&&s[i+1]==='"'){value+='"';i++}else quote=!quote}
 else if(!quote&&[',','\n','\r'].includes(ch)){
 row.push(value);value=''
 if(ch!==','){rows.push(row);row=[];if(ch==='\r'&&s[i+1]==='\n')i++}
 }else value+=ch
 }
 if(quote)throw Error('Missing closing quote.')
 if(row.length||value.length)rows.push([...row,value])
 return rows
}
const t='name,score\nAva,8\nNoah,12'
const file=[0,3,4,5].includes(n)?field('Optional input file','','file'):null
const a=n===9?num('Quantity',5):field('Input',['{"name":"Micro","ready":true}','Hello world!','Hello world!',t,'[{"name":"Ava","score":8}]',t,'<a href="example">Link</a>','255','Café ☀'][n],'area')
const mode=[0,1,2,5,7].includes(n)?n===5?field('Filter rows'):n===7?field('Input base','10','select',['2','8','10','16']):field('Mode',n===0?'Indent':'Encode','select',n===0?['Indent','Compact']:['Encode','Decode']):null
if(file)file.onchange=safe(async()=>{if(file.files[0].size>2e6)throw Error('Choose a file under 2 MB.');a.value=await file.files[0].text();a.dispatchEvent(new Event('input'))})
function render(){
 let s=a.value,result,ext='txt'
 switch(n){
 case 0:result=JSON.stringify(JSON.parse(s),null,mode.selectedIndex?0:2);ext='json';break
 case 1:result=mode.selectedIndex?decodeURIComponent(s):encodeURIComponent(s);break
 case 2:result=mode.selectedIndex?new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s),v=>v.charCodeAt(0))):btoa(Array.from(new TextEncoder().encode(s),v=>String.fromCharCode(v)).join(''));break
 case 3:{const [keys,...data]=csv(s)
 if(!keys||new Set(keys).size!==keys.length||keys.includes('')||data.some(row=>row.length!==keys.length))throw Error('Use unique column names and the same number of fields in each row.')
 result=JSON.stringify(data.map(row=>Object.fromEntries(keys.map((k,i)=>[k,row[i]]))),null,2);ext='json';break}
 case 4:{const rows=JSON.parse(s)
 if(!Array.isArray(rows)||!rows.length||rows.some(x=>!x||Array.isArray(x)||typeof x!=='object'||Object.values(x).some(y=>y!==null&&typeof y==='object')))throw Error('Enter a list of flat objects.')
 const keys=[...new Set(rows.flatMap(Object.keys))]
 function quote(x){let v=String(x??'');if(typeof x==='string'&&/^\s*[=+@-]/.test(v))v="'"+v;return '"'+v.replaceAll('"','""')+'"'}
 result=[keys,...rows.map(r=>keys.map(k=>Object.hasOwn(r,k)?r[k]:''))].map(row=>row.map(quote).join(',')).join('\r\n');ext='csv';break}
 case 5:{box.replaceChildren();const table=el('table',box)
 const rows=csv(s).filter((r,i)=>!i||r.join(' ').toLowerCase().includes(mode.value.toLowerCase()))
 rows.slice(0,201).forEach((r,i)=>{const line=el('tr',table);for(const cell of r)el(i?'td':'th',line,cell)})
 show(Math.max(0,rows.length-1)+' rows · showing up to 200');return}
 case 6:result=s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');break
 case 7:{s=s.trim()
 const base=Number(mode.value)
 if(!s||!Array.from(s).every(c=>/[a-f0-9]/i.test(c)&&parseInt(c,16)<base))throw Error('Invalid digits for base '+base)
 const val=BigInt(({2:'0b',8:'0o',10:'',16:'0x'})[base]+s)
 result=[2,8,10,16].map(b=>'Base '+b+'   '+val.toString(b)).join('\n');break}
 case 8:result=Array.from(s,c=>'U+'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')+'   '+c).join('\n');break
 case 9:result=Array.from({length:read(a,1,1000)},()=>crypto.randomUUID()).join('\n')
 }
 textFile(result,ext)
}
if(n===9)btn('Generate again',render)
live(render)
