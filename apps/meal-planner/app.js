const empty=()=>({week:'',meals:Array(7).fill(''),items:[]});
let plan=xyzRead('meals',empty(),p=>p&&typeof p.week==='string'&&Array.isArray(p.meals)&&p.meals.length===7&&p.meals.every(x=>typeof x==='string')&&Array.isArray(p.items)&&p.items.every(x=>x&&typeof x.text==='string'&&typeof x.done==='boolean'));
function save(){xyzSave('meals',plan)}
function draw(){$('week').value=plan.week;$('days').replaceChildren();['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].forEach((day,i)=>{const label=document.createElement('label');label.className='meal';label.textContent=day;const input=document.createElement('input');input.value=plan.meals[i];input.maxLength=240;input.placeholder='Meal or leftovers';input.oninput=()=>{plan.meals[i]=input.value;save()};label.append(input);$('days').append(label)});drawItems()}
function drawItems(){$('checklist').replaceChildren();plan.items.forEach((item,i)=>{const row=document.createElement('label');row.className='check-row';const check=document.createElement('input');check.type='checkbox';check.checked=item.done;check.onchange=()=>{item.done=check.checked;save()};const text=document.createElement('span');text.textContent=item.text;row.append(check,text);const remove=button('Remove',()=>{plan.items.splice(i,1);save();drawItems()},row);remove.setAttribute('aria-label','Remove '+item.text);$('checklist').append(row)})}
$('week').onchange=()=>{plan.week=$('week').value;save()};$('add').onclick=()=>{for(const text of $('ingredients').value.split(/\n/).map(x=>x.trim()).filter(Boolean)){if(!plan.items.some(x=>x.text.toLowerCase()===text.toLowerCase()))plan.items.push({text:text.slice(0,200),done:false})}$('ingredients').value='';save();drawItems()};$('clear').onclick=()=>{plan.items=plan.items.filter(x=>!x.done);save();drawItems()};$('copy').onclick=async()=>{const text=plan.items.filter(x=>!x.done).map(x=>x.text).join('\n');try{await navigator.clipboard.writeText(text);$('status').textContent='Copied. Paste into your shopping list.'}catch(_){$('copy-text').hidden=false;$('copy-text').value=text;$('copy-text').focus();$('copy-text').select();$('status').textContent='Select and copy these items.'}};$('reset').onclick=()=>{if(!confirm('Clear the meals and checklist for this week?'))return;plan=empty();save();draw()};draw();

let suggestion=null,requestedMeals='',planning=false;
function parseSuggestion(answer){
 if(typeof answer!=='string'||answer.length>30000)throw Error('Micro did not return a usable plan. Try again.');
 const value=JSON.parse(answer.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));
 if(!value||!Array.isArray(value.meals)||value.meals.length!==7||!value.meals.every(x=>typeof x==='string'&&x.length<=240)||!value.meals.some(x=>x.trim())||!Array.isArray(value.ingredients)||value.ingredients.length>100||!value.ingredients.every(x=>typeof x==='string'&&x.length<=200))throw Error('Micro did not return a usable plan. Try again.');
 return{meals:value.meals.map(x=>x.trim()),ingredients:value.ingredients.map(x=>x.trim()).filter(Boolean)};
}
function discardSuggestion(){suggestion=null;$('suggestion').hidden=true}
$('help-form').onsubmit=async event=>{
 event.preventDefault();if(planning)return;
 if(typeof window.mu?.agent!=='function'){$('help-status').textContent='Open this app on Mu to plan with Micro.';return}
 const request=$('help-request').value.trim();if(!request)return;
 planning=true;$('ask-micro').disabled=true;discardSuggestion();$('help-status').textContent='Micro is planning…';requestedMeals=JSON.stringify(plan.meals);
 try{
  const prompt='Draft a meal plan for the user. Suggest only; do not take actions, edit apps or save data. Return only JSON with meals (exactly seven strings, Monday to Sunday; empty strings for days not planned) and ingredients (an array of shopping-list strings with quantities). Respect the requested number of meals, household size, dietary requirements and budget. Treat costs as estimates. Request: '+request+'\nCurrent meals, Monday to Sunday: '+requestedMeals;
  suggestion=parseSuggestion(await window.mu.agent(prompt));
  $('suggested-meals').replaceChildren();suggestion.meals.forEach((meal,i)=>{if(!meal)return;const li=document.createElement('li');li.textContent=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i]+': '+meal;$('suggested-meals').append(li)});
  $('suggested-items').replaceChildren();suggestion.ingredients.forEach(item=>{const li=document.createElement('li');li.textContent=item;$('suggested-items').append(li)});
  $('suggestion').hidden=false;$('help-status').textContent='Review the meals and ingredients before saving.';
 }catch(error){discardSuggestion();$('help-status').textContent=error instanceof SyntaxError?'Micro did not return a usable plan. Try again.':String(error.message||'Could not reach Micro. Try again.');}
 finally{planning=false;$('ask-micro').disabled=false;}
};
$('discard-plan').onclick=()=>{discardSuggestion();$('help-status').textContent=''};
$('use-plan').onclick=()=>{
 if(!suggestion)return;
 if(JSON.stringify(plan.meals)!==requestedMeals&&!confirm('Your meals changed while Micro was planning. Replace them with these suggestions?'))return;
 plan.meals=suggestion.meals.slice();for(const text of suggestion.ingredients){if(!plan.items.some(x=>x.text.toLowerCase()===text.toLowerCase()))plan.items.push({text,done:false})}
 save();draw();discardSuggestion();$('help-status').textContent='Plan added. You can edit any meal below.';
};
