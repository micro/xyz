const day=86400000,now=new Date(),local=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
const date=(l,i=0)=>field(l,local(new Date(+now+i*day)).slice(0,10),'date')
const dt=(l,offset=0)=>field(l,local(new Date(+now+offset)),'datetime-local')
const time=(l,v)=>field(l,v,'time')
const mins=f=>f.valueAsNumber/60000
const fmt=m=>pad(Math.floor(m/60))+':'+pad(m%60)
function check(f){if(!f.value)throw Error('Enter a valid date or time.');return f}
if(n<=2){
 const a=date('Start'),b=n===1?num('Days to add (negative to subtract)',30):date('End',14)
 live(()=>{
 const start=check(a).valueAsNumber
 if(n===1){const d=new Date(start+Math.trunc(read(b,-100000,100000))*day);show(d.toLocaleDateString('en-GB',{dateStyle:'full',timeZone:'UTC'}));return}
 const days=(check(b).valueAsNumber-start)/day
 if(days<0)throw Error('End must be on or after start.')
 if(n===0){show(days+' days\n'+Math.floor(days/7)+' weeks and '+days%7+' days');return}
 let count=Math.floor((days+1)/7)*5
 for(let i=0;i<(days+1)%7;i++)if((new Date(start).getUTCDay()+i+6)%7<5)count++
 show(count+' weekdays · holidays included')
 })
}else if(n===3){
 const a=field('One duration per line · hours:minutes','01:45\n02:20\n00:35','area')
 live(()=>{let sum=0;for(const line of a.value.trim().split('\n')){
 if(!/^\d{1,6}:[0-5]\d$/.test(line.trim()))throw Error('Use hours:minutes, such as 2:05.')
 const [h,m]=line.split(':').map(Number);sum+=60*h+m}
 show(fmt(sum)+' · '+sum+' minutes')})
}else if(n===4||n===9){
 const a=time('Start','09:00'),b=time('Finish','17:00'),len=n===9?num('Appointment (minutes)',30):null,rest=num('Break (minutes)',n===9?5:30)
 live(()=>{
 const start=mins(check(a)),end=mins(check(b)),span=(end-start+1440)%1440,gap=Math.trunc(read(rest,0,1440))
 if(n===4){if(span<gap)throw Error('Break exceeds shift.');show(fmt(span-gap)+' · '+round((span-gap)/60)+' hours');return}
 const size=Math.trunc(read(len,1,1440)),rows=[]
 for(let i=0;i+size<=span;i+=size+gap)rows.push(fmt((start+i)%1440)+' – '+fmt((start+i+size)%1440))
 textFile(rows.join('\n')||'No complete slots')
 })
}else if(n===6){
 const stamp=num('Seconds since 1970',Math.floor(Date.now()/1000)),d=field('UTC date and time',now.toISOString().slice(0,19),'datetime-local')
 d.step=1
 live(e=>{if(e?.target===d)stamp.value=check(d).valueAsNumber/1000
 const iso=new Date(read(stamp,-62135596800,253402300799)*1000).toISOString()
 if(e?.target!==d)d.value=iso.slice(0,19)
 show(iso)})
}else{
 const start=dt('Local date and time',n===8?day:0)
 const title=n===7?field('Event','Project catch-up'):null,end=n===7?dt('Finish',3600000):null
 function update(){
 const t=new Date(check(start).value)
 if(n===5){show(['Europe/London','America/New_York','America/Los_Angeles','Asia/Dubai','Asia/Kolkata','Asia/Tokyo','Australia/Sydney'].map(z=>z.split('/')[1].replaceAll('_',' ')+'   '+t.toLocaleString('en-GB',{timeZone:z,dateStyle:'medium',timeStyle:'short'})).join('\n'));return}
 if(n===8){let s=Math.max(0,Math.ceil((t-Date.now())/1000));show(s?Math.floor(s/86400)+' days · '+fmt(Math.floor(s/60)%1440)+':'+pad(s%60):'Time reached');return}
 const finish=new Date(check(end).value)
 if(finish<=t)throw Error('Finish must follow start.')
 const utc=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Micro//Events//EN','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@local','DTSTAMP:'+utc(new Date()),'DTSTART:'+utc(t),'DTEND:'+utc(finish),'SUMMARY:'+title.value.replace(/[\\,;]/g,'\\$&'),'END:VEVENT','END:VCALENDAR',''].join('\r\n')
 show(title.value+' · '+(finish-t)/60000+' minutes')
 ready(new Blob([ics],{type:'text/calendar'}),'event.ics')
 }
 live(update);if(n===8)setInterval(safe(update),1000)
}
