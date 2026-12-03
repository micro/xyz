/* Pure adventure state: no network, user input evaluation or AI calls. */
function newExpedition(){return {scene:'camp',notebook:false,stamps:[],examined:[]}}
function travel(state,destination){if(!scenes[state.scene].paths.includes(destination))return state;return {...state,scene:destination}}
function examine(state){return {...state,notebook:state.notebook||state.scene==='camp',examined:[...new Set([...state.examined,state.scene])]}}
function answer(state,index){const s=scenes[state.scene];if(!state.notebook||!state.examined.includes(state.scene)||!s.puzzle||index!==s.puzzle.correct)return state;return {...state,stamps:[...new Set([...state.stamps,state.scene])]}}
function finished(state){return state.scene==='camp'&&Object.keys(scenes).filter(k=>k!=='camp').every(k=>state.stamps.includes(k))}
if(typeof module!=='undefined')module.exports={newExpedition,travel,examine,answer,finished};
