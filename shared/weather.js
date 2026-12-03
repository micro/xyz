let weatherBusy=false;
async function loadWeather(place){
 if(weatherBusy)return null;
 if(!place.trim())throw Error('Enter a town or city and country.');
 if(!window.mu||typeof window.mu.service!=='function')throw Error('Live weather needs Mu. Open this app on your Mu server. The learning activities work here without an account.');
 weatherBusy=true;
 try{const result=await window.mu.service('weather','Lookup',{place:place.trim(),focus:'rain'});
 if(!result||typeof result!=='object')throw Error('The weather service returned an unreadable response.');
 if(result.error)throw Error(typeof result.error==='string'?result.error:result.error.message||'Weather unavailable.');
 return result;
 }finally{weatherBusy=false;}
}
function weatherError(error){const message=String(error.message||error);if(/sign in|unauthori|authentication|login|401/i.test(message))return 'Sign in to Mu to check live weather on this server. Open the app again after signing in.';if(/credit|balance|payment|402/i.test(message))return 'This server requires credits for live weather. Check your balance in Mu; no forecast was loaded.';if(/declin|denied|permission|403/i.test(message))return 'Weather access was not granted. You can try again when you are ready to allow it.';return message;}
function timeLabel(value){return new Date(value).toLocaleString(undefined,{weekday:'short',hour:'2-digit',minute:'2-digit'});}
function validHours(f,now=Date.now()){
 return (Array.isArray(f.HourlyItems)?f.HourlyItems:[]).filter(h=>{const t=Date.parse(h.Time);return Number.isFinite(t)&&t>=now&&t<now+24*3600000;}).sort((a,b)=>Date.parse(a.Time)-Date.parse(b.Time)).filter((h,i,all)=>i===0||h.Time!==all[i-1].Time);
}
function rainKnown(h){return h.PrecipAvailable===true&&Number.isFinite(h.PrecipMM)&&h.PrecipMM>=0;}
function dryWindow(f,duration,daylight,now=Date.now()){
 const generated=Date.parse(f.GeneratedAt);if(!Number.isFinite(generated)||now-generated>3*3600000||generated>now+300000)return null;
 const hours=validHours(f,now);const days=Array.isArray(f.DailyItems)?f.DailyItems:[];
 for(let i=0;i<hours.length;i++){
  const run=hours.slice(i,i+duration);if(run.length!==duration)continue;
  if(!run.every((h,j)=>rainKnown(h)&&h.PrecipMM<=0.1&&!/rain|drizzle|shower|snow|sleet|hail|thunder|storm/i.test(h.Description||'')&&(!j||Date.parse(h.Time)-Date.parse(run[j-1].Time)===3600000)))continue;
  const start=Date.parse(run[0].Time),end=Date.parse(run[run.length-1].Time)+3600000;
  if(daylight&&!days.some(d=>Date.parse(d.Sunrise)<=start&&Date.parse(d.Sunset)>=end))continue;
  return {start,end};
 }
 return null;
}
