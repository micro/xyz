const a=field('Text','','area')
a.placeholder='Paste or type text'
live(()=>{
 const s=a.value,words=s.match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}’'-]*/gu)||[]
 const counts=new Map()
 for(const word of words){const key=word.normalize('NFC').toLowerCase();counts.set(key,(counts.get(key)||0)+1)}
 const ranked=[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))
 const totals=[words.length+' words',Array.from(s).length+' characters',(s.match(/\p{L}/gu)||[]).length+' letters',(s.match(/ /g)||[]).length+' spaces',counts.size+' unique words',Math.ceil(words.length/220)+' min read']
 const result=totals.join('\n')+'\n\nMost common words\n'+(ranked.length?ranked.map(([word,count])=>count+'   '+word).join('\n'):'No words yet')
 show(result)
 if(s)ready(new Blob([result],{type:'text/plain;charset=utf-8'}),'word-counter.txt')
 else save.hidden=true
})
