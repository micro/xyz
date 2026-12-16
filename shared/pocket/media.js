const file=field('Open local file','','file')
file.accept=n<7?'audio/*':n===7?'video/*':'.srt'
if(n>=8){
 const s=field('SubRip text','1\n00:00:02,000 --> 00:00:04,000\nHello there\n','area')
 const offset=n===8?num('Offset in seconds',1):null
 file.onchange=safe(async()=>{s.value=await file.files[0].text();s.dispatchEvent(new Event('input'))})
 live(()=>{
 const ms=n===8?Math.round(read(offset,-86400,86400)*1000):0
 const result=s.value.replace(/(\d{2,}):(\d\d):(\d\d),(\d{3})/g,(_,h,m,s,t)=>{
 const v=Math.max(0,(+h*3600 + +m*60 + +s)*1000 + +t+ms)
 return pad(Math.floor(v/3600000))+':'+pad(Math.floor(v/60000)%60)+':'+pad(Math.floor(v/1000)%60)+(n===8?',':'.')+String(v%1000).padStart(3,'0')
 })
 textFile((n===9?'WEBVTT\n\n':'')+result,n===9?'vtt':'srt')
 })
}else if(n===7){
 const video=el('video',box);video.controls=true;video.playsInline=true
 file.onchange=()=>{URL.revokeObjectURL(video.src);video.src=URL.createObjectURL(file.files[0])}
 video.onseeked=()=>{save.hidden=true}
 btn('Capture current frame',()=>{
 if(video.readyState<2)throw Error('Load a video and select a frame.')
 video.pause()
 const c=document.createElement('canvas');c.width=video.videoWidth;c.height=video.videoHeight
 c.getContext('2d').drawImage(video,0,0);png(c.getContext('2d'));show('Frame at '+video.currentTime.toFixed(2)+' seconds')
 })
}else{
 let sound
 const start=n===0?num('Start (seconds)',0):n===5?num('Fade in (seconds)',1):null
 const end=n===0?num('End (seconds)',2):n===5?num('Fade out (seconds)',1):null
 const level=n===3?num('Peak (%)',95):null
 file.onchange=safe(async()=>{
 sound=null;box.replaceChildren();const f=file.files[0]
 if(f.size>32000000)throw Error('Use a clip under 32 MB.')
 const ctx=new AudioContext()
 try{sound=await ctx.decodeAudioData(await f.arrayBuffer())}finally{await ctx.close()}
 show(round(sound.duration)+' seconds · '+sound.sampleRate+' Hz · '+sound.numberOfChannels+' channels')
 if(n===0)end.value=sound.duration
 })
 btn(n===6?'Make waveform':'Prepare audio',()=>{
 if(!sound)throw Error('Choose an audio file first.')
 const sr=sound.sampleRate,src=Array.from({length:sound.numberOfChannels},(_,i)=>sound.getChannelData(i))
 if(n===6){
 const g=canvas(1500,460);g.fillStyle='#142d45';g.fillRect(0,0,1500,460);g.fillStyle='#f1cb79'
 for(let x=0;x<1500;x++){
 let peak=0
 for(let j=Math.floor(x*sound.length/1500);j<(x+1)*sound.length/1500;j++)peak=Math.max(peak,Math.abs(src[0][j]))
 g.fillRect(x,230-peak*210,1,Math.max(1,420*peak))
 }png(g);return
 }
 const from=n===0?Math.round(read(start,0,sound.duration)*sr):0,to=n===0?Math.round(read(end,0,sound.duration)*sr):sound.length
 const count=to-from,channels=n===2?1:Math.min(2,src.length),bytes=count*channels*2
 if(count<=0||bytes>32000000)throw Error('Select a positive range under 32 MB of WAV audio.')
 const data=new DataView(new ArrayBuffer(44+bytes))
 function str(i,s){for(const ch of s)data.setUint8(i++,ch.charCodeAt(0))}
 const u32=(i,x)=>data.setUint32(i,x,true),u16=(i,x)=>data.setUint16(i,x,true)
 str(0,'RIFF');u32(4,bytes+36);str(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,channels);u32(24,sr);u32(28,sr*channels*2);u16(32,channels*2);u16(34,16);str(36,'data');u32(40,bytes)
 let gain=1
 if(n===3){let peak=0;for(const channel of src)for(const x of channel)peak=Math.max(peak,Math.abs(x));gain=read(level,1,100)/100/(peak||1)}
 const fadeIn=n===5?read(start)*sr:0,fadeOut=n===5?read(end)*sr:0
 for(let j=0;j<count;j++){
 const index=n===4?to-1-j:from+j
 const scale=gain*Math.min(1,fadeIn?j/fadeIn:1,fadeOut?(count-1-j)/fadeOut:1)
 for(let k=0;k<channels;k++){
 const v=n===2?src.reduce((s,c)=>s+c[index],0)/src.length:src[k][index]
 data.setInt16(44+2*(channels*j+k),Math.round(32767*Math.max(-1,Math.min(1,v*scale))),true)
 }}
 const wav=new Blob([data],{type:'audio/wav'})
 const old=box.querySelector('audio');if(old)URL.revokeObjectURL(old.src)
 box.replaceChildren();const player=el('audio',box);player.controls=true;player.src=URL.createObjectURL(wav)
 ready(wav,'audio.wav')
 })
}
