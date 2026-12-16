const a=field('Original text','Sand and sea\nWind and rain\nSand and sea','area')
const b=n===1?field('Style','Title','select',['Title','Sentence','Upper','Lower']):n===5?field('Find','and'):n===9?field('Revised text','Sand and sea\nWind and snow','area'):n===7?num('Start at',1):n===4?field('Order','Natural','select',['Natural','Alphabetical','Reverse']):null
const c=n===5?field('Replace with','&'):null
live(()=>{
 const s=a.value,rows=s.split(/\r?\n/),words=s.match(/[\p{L}\p{N}’'-]+/gu)||[]
 let result
 switch(n){
 case 0:result=words.length+' words\n'+Array.from(s).length+' characters\n'+(s.match(/\p{L}/gu)||[]).length+' letters\n'+(s.match(/ /g)||[]).length+' spaces\n'+Math.ceil(words.length/220)+' min read';break
 case 1:result=[s.toLowerCase().replace(/(^|\s)(\p{L})/gu,v=>v.toUpperCase()),s.toLowerCase().replace(/(^|[.!?]\s+|\n)(\p{L})/gu,v=>v.toUpperCase()),s.toUpperCase(),s.toLowerCase()][b.selectedIndex];break
 case 2:result=[...new Set(rows)].join('\n');break
 case 3:result=rows.map(x=>x.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')).join('\n');break
 case 4:{const collator=new Intl.Collator(undefined,{numeric:b.value==='Natural',sensitivity:'base'});rows.sort(collator.compare);result=(b.value==='Reverse'?rows.reverse():rows).join('\n');break}
 case 5:result=b.value?s.split(b.value).join(c.value):s;break
 case 6:result=rows.map(x=>x.trim().replace(/\s+/g,' ')).join('\n').replace(/\n{3,}/g,'\n\n').trim();break
 case 7:{const i=Math.trunc(read(b));result=rows.map((x,j)=>(i+j)+'. '+x).join('\n');break}
 case 8:{const counts=new Map();for(const w of words){const key=w.toLowerCase();counts.set(key,(counts.get(key)||0)+1)}result=[...counts].sort((a,b)=>b[1]-a[1]).map(([word,count])=>count+'   '+word).join('\n');break}
 case 9:{const right=b.value.split(/\r?\n/),changes=[]
 for(let i=0;i<Math.max(rows.length,right.length);i++)if(rows[i]!==right[i])changes.push('Line '+(i+1)+'\n− '+(rows[i]??'')+'\n+ '+(right[i]??''))
 result=changes.join('\n\n')||'No changes';break}
 }
 textFile(result)
})
