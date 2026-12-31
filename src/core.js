
'use strict';
(function(root){
let seq=0;
function newId(){seq+=1;return 'c'+Date.now().toString(36)+seq.toString(36)+Math.floor(Math.random()*1e6).toString(36);}
const DAY=86400000;
function startOfDay(ts){const d=new Date(ts);d.setHours(0,0,0,0);return d.getTime();}
function makeCard(front,back,deck,now){return{id:newId(),front:String(front||'').trim().slice(0,2000),back:String(back||'').trim().slice(0,2000),deck:String(deck||'General').trim().slice(0,80)||'General',ease:2.5,interval:0,reps:0,lapses:0,due:startOfDay(now==null?Date.now():now),created:now==null?Date.now():now};}
function grade(card,q,now){const t=now==null?Date.now():now;const c=Object.assign({},card);
 if(![0,3,4,5].includes(q))throw new Error('Invalid grade.');
 if(q===0){c.reps=0;c.lapses=(c.lapses||0)+1;c.interval=0;c.due=startOfDay(t);c.ease=Math.max(1.3,(c.ease||2.5)-0.2);return c;}
 c.ease=Math.min(3.5,Math.max(1.3,(c.ease||2.5)+(0.1-(5-q)*(0.08+(5-q)*0.02))));
 c.reps=(c.reps||0)+1;
 if(c.reps===1)c.interval=1;else if(c.reps===2)c.interval=6;
 else c.interval=Math.min(36500,Math.max(1,Math.round((c.interval||1)*c.ease*(q===3?0.85:q===5?1.3:1))));
 c.due=startOfDay(t)+c.interval*DAY;return c;}
function previewIntervals(card,now){const out={};for(const q of [0,3,4,5]){const g=grade(card,q,now);out[q]=g.interval;}return out;}
function isDue(card,now){return card.due<=startOfDay(now==null?Date.now():now)+DAY-1;}
function dueQueue(cards,deck,now){return (cards||[]).filter(c=>(!deck||c.deck===deck)&&isDue(c,now)).sort((a,b)=>a.due-b.due||a.created-b.created);}
function decksOf(cards){return Array.from(new Set((cards||[]).map(c=>c.deck))).sort();}
function stats(cards,now){const list=cards||[];return{total:list.length,due:dueQueue(list,'',now).length,newCards:list.filter(c=>!c.reps&&!c.lapses).length,mature:list.filter(c=>(c.interval||0)>=21).length,decks:decksOf(list).length};}
function parseTsv(text,now){const cards=[];let skipped=0;for(const line of String(text||'').split(/\r?\n/)){if(!line.trim())continue;const parts=line.split('\t');if(parts.length<2||parts.length>3||!parts[0].trim()||!parts[1].trim()||parts[0].trim().length>2000||parts[1].trim().length>2000||(parts[2]||'').trim().length>80){skipped+=1;continue;}cards.push(makeCard(parts[0],parts[1],parts[2]||'General',now));if(cards.length>10000)throw new Error('Import is capped at 10000 cards.');}return{cards,skipped};}
function sanitizeCards(input){if(!Array.isArray(input))throw new Error('Expected a list of cards.');if(input.length>10000)throw new Error('Import is capped at 10000 cards.');const seen=new Set();
 return input.map(x=>{if(!x||typeof x!=='object')throw new Error('Invalid card in import.');if(String(x.front||'').trim().length>2000||String(x.back||'').trim().length>2000||String(x.deck||'').trim().length>80)throw new Error('A card field is too long (front/back max 2000, deck max 80).');const c=makeCard(x.front,x.back,x.deck,Number(x.created)||Date.now());
  if(!c.front||!c.back)throw new Error('A card is missing its front or back.');
  c.id=typeof x.id==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x.id)?x.id:newId();if(seen.has(c.id))c.id=newId();seen.add(c.id);
  c.ease=Math.min(3.5,Math.max(1.3,Number(x.ease)||2.5));c.interval=Math.max(0,Math.min(36500,Math.round(Number(x.interval)||0)));
  c.reps=Math.min(1000000,Math.max(0,Math.round(Number(x.reps)||0)));c.lapses=Math.min(1000000,Math.max(0,Math.round(Number(x.lapses)||0)));
  const MAXT=Date.UTC(2100,0,1);c.created=Math.min(MAXT,Math.max(0,Number(x.created)||Date.now()));
  c.due=Number.isFinite(Number(x.due))?Math.min(MAXT,Math.max(0,Number(x.due))):startOfDay(Date.now());return c;});}
function searchCards(cards,q){const needle=String(q||'').trim().toLowerCase();if(!needle)return cards||[];return (cards||[]).filter(c=>[c.front,c.back,c.deck].join(' ').toLowerCase().includes(needle));}
function fmtDue(card,now){const days=Math.round((startOfDay(card.due)-startOfDay(now==null?Date.now():now))/DAY);if(days<0)return 'overdue '+(-days)+'d';if(days===0)return 'due today';if(days===1)return 'due tomorrow';return 'due in '+days+'d';}
const api={DAY,newId,startOfDay,makeCard,grade,previewIntervals,isDue,dueQueue,decksOf,stats,parseTsv,sanitizeCards,searchCards,fmtDue};
if(typeof module!=='undefined'&&module.exports)module.exports=api;root.FlashCore=api;
})(typeof window!=='undefined'?window:globalThis);
