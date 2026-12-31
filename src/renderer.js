
'use strict';
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
let toastTimer=null;
function toast(msg){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t);}t.textContent=msg;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true;},3800);}
function confirmDialog(title,message,label){return new Promise(resolve=>{const back=document.createElement('div');back.className='modal-back';back.innerHTML='<div class="modal" role="dialog" aria-modal="true"><h3></h3><p></p><div class="row"><button class="btn btn-ghost" data-a="cancel">Cancel</button><button class="btn" data-a="ok"></button></div></div>';back.querySelector('h3').textContent=title;back.querySelector('p').textContent=message;back.querySelector('[data-a="ok"]').textContent=label||'Confirm';const done=v=>{back.remove();document.removeEventListener('keydown',onKey);resolve(v);};const onKey=e=>{if(e.key==='Escape')done(false);};document.addEventListener('keydown',onKey);back.addEventListener('click',e=>{if(e.target===back)done(false);const a=e.target.getAttribute&&e.target.getAttribute('data-a');if(a==='ok')done(true);if(a==='cancel')done(false);});document.body.appendChild(back);back.querySelector('[data-a="cancel"]').focus();});}
function promptDialog(title,label,initial){return new Promise(resolve=>{const back=document.createElement('div');back.className='modal-back';back.innerHTML='<div class="modal" role="dialog" aria-modal="true"><h3></h3><label><span></span><input></label><div class="row"><button class="btn btn-ghost" data-a="cancel">Cancel</button><button class="btn" data-a="ok">OK</button></div></div>';back.querySelector('h3').textContent=title;back.querySelector('label span').textContent=label;const input=back.querySelector('input');input.value=initial||'';const done=v=>{back.remove();document.removeEventListener('keydown',onKey);resolve(v);};const onKey=e=>{if(e.key==='Escape')done(null);if(e.key==='Enter')done(input.value);};document.addEventListener('keydown',onKey);back.addEventListener('click',e=>{if(e.target===back)done(null);const a=e.target.getAttribute&&e.target.getAttribute('data-a');if(a==='ok')done(input.value);if(a==='cancel')done(null);});document.body.appendChild(back);input.focus();input.select();});}
function showView(name){$$('.view').forEach(v=>v.classList.toggle('is-active',v.id==='view-'+name));$$('.nav-item').forEach(n=>n.classList.toggle('is-active',n.dataset.view===name));closeDrawer();}
function openDrawer(){$('#drawer').classList.add('is-open');$('#backdrop').hidden=false;$('#menuBtn').setAttribute('aria-expanded','true');}
function closeDrawer(){$('#drawer').classList.remove('is-open');$('#backdrop').hidden=true;$('#menuBtn').setAttribute('aria-expanded','false');}
document.addEventListener('DOMContentLoaded',()=>{
 $('#menuBtn').addEventListener('click',openDrawer);
 $('#drawerClose').addEventListener('click',closeDrawer);
 $('#backdrop').addEventListener('click',closeDrawer);
 $$('.nav-item').forEach(n=>n.addEventListener('click',()=>showView(n.dataset.view)));
 $$('.arj-links a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();if(window.appApi)window.appApi.openExternal(a.href);}));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer();});
 if(typeof initApp==='function')initApp();
});
async function saveText(name,text){const r=await window.appApi.saveText({name,text});if(r&&r.ok)toast('Saved to '+r.path);else if(r&&!r.canceled)toast(r.error||'Save failed.');return r;}
async function copyText(text,label){const r=await window.appApi.copy(text);toast(r&&r.ok?(label||'Copied.'):((r&&r.error)||'Copy failed.'));}

const C=window.FlashCore;const KEY='arjo-flashcards-v1';
let cards=[],editingId=null,queue=[],current=null,revealed=false,sessionDone=0,sessionAgain=0,loadWarning='';
function save(){try{localStorage.setItem(KEY,JSON.stringify(cards));return true;}catch(_){toast('Could not autosave (storage full?). Export JSON to keep your cards.');return false;}}
function load(){let raw=null;try{raw=localStorage.getItem(KEY);if(raw){cards=C.sanitizeCards(JSON.parse(raw));return;}}catch(_){try{if(raw)localStorage.setItem(KEY+'-corrupt-backup',raw);}catch(__){}loadWarning='Saved cards could not be read; a backup copy was kept on this device. Export JSON to keep your cards.';}
 cards=[C.makeCard('What does spaced repetition do?','Schedules reviews just before you would forget, growing intervals after each success.','General'),
 C.makeCard('Grade "Again" means…','You did not recall it; the card is relearned and due again today.','General')];}
function renderStats(){const s=C.stats(cards);
 $('#studyStats').textContent=s.total+' card(s) · '+s.due+' due · '+s.newCards+' new · '+s.mature+' mature · '+s.decks+' deck(s)';
 $('#cardStats').textContent='Showing '+C.searchCards(cards,$('#search').value).length+' of '+s.total+' card(s).';
 const sel=$('#studyDeck');const cur=sel.value;
 sel.innerHTML='<option value="">All decks</option>'+C.decksOf(cards).map(d=>'<option value="'+esc(d)+'">'+esc(d)+'</option>').join('');
 sel.value=C.decksOf(cards).includes(cur)?cur:'';}
function renderList(){const list=C.searchCards(cards,$('#search').value);
 $('#cardList').innerHTML=list.length?list.slice(0,500).map(c=>'<div class="card"><div class="row"><strong class="grow">'+esc(c.front)+'</strong><span class="badge">'+esc(c.deck)+'</span><span class="badge">'+esc(C.fmtDue(c))+'</span></div><p class="small muted">'+esc(c.back)+'</p><p class="small muted">Interval '+c.interval+'d · ease '+c.ease.toFixed(2)+' · reps '+c.reps+' · lapses '+c.lapses+'</p><div class="toolbar mt8"><button class="btn btn-ghost mini" data-edit="'+esc(c.id)+'">Edit</button><button class="btn btn-danger mini" data-del="'+esc(c.id)+'">Delete</button></div></div>').join('')
 +(list.length>500?'<p class="muted">First 500 shown; search to narrow.</p>':''):'<p class="muted">No cards yet. Add one above or import a TSV file.</p>';}
function renderAll(){renderStats();renderList();}
function showCurrent(){revealed=false;const fc=$('#flashCard');
 if(!current){fc.textContent=sessionDone?'Session complete: '+sessionDone+' graded, '+sessionAgain+' marked Again.':'Press Start session to study due cards.';
  $('#cardMeta').textContent='';$('#revealBtn').disabled=true;$('#gradeRow').hidden=true;return;}
 fc.textContent=current.front;
 $('#cardMeta').textContent=current.deck+' · '+C.fmtDue(current)+' · '+(queue.length+1)+' remaining in session';
 $('#revealBtn').disabled=false;$('#gradeRow').hidden=true;}
function initApp(){load();renderAll();showCurrent();if(loadWarning)toast(loadWarning);
 $('#startBtn').addEventListener('click',()=>{queue=C.dueQueue(cards,$('#studyDeck').value);sessionDone=0;sessionAgain=0;
  current=queue.shift()||null;showCurrent();
  if(!current)toast('Nothing due in this deck right now. That is the honest queue.');});
 $('#revealBtn').addEventListener('click',()=>{if(!current||revealed)return;revealed=true;$('#flashCard').textContent=current.back;
  const p=C.previewIntervals(current);
  $('#gradeHint').textContent='Next interval — Again: today · Hard: '+p[3]+'d · Good: '+p[4]+'d · Easy: '+p[5]+'d';
  $('#gradeRow').hidden=false;$('#revealBtn').disabled=true;});
 $('#gradeRow').addEventListener('click',e=>{const b=e.target.closest('[data-grade]');if(!b||!current||!revealed)return;revealed=false;
  const q=Number(b.dataset.grade);const latest=cards.find(c=>c.id===current.id);if(!latest){toast('That card was deleted; skipped without grading.');current=queue.shift()||null;renderAll();showCurrent();return;}const graded=C.grade(latest,q);
  cards=cards.map(c=>c.id===current.id?graded:c);save();sessionDone+=1;
  if(q===0){sessionAgain+=1;queue.push(graded);}
  current=queue.shift()||null;renderAll();showCurrent();});
 $('#saveCard').addEventListener('click',()=>{const front=$('#fFront').value,back=$('#fBack').value,deck=$('#fDeck').value;
  if(!front.trim()||!back.trim()){toast('Front and back are both required.');return;}
  if(editingId&&!cards.some(c=>c.id===editingId)){editingId=null;$('#saveCard').textContent='Add card';$('#cancelEdit').hidden=true;toast('That card no longer exists, so nothing was updated. Your text is kept above; press Add card to save it as a new card.');return;}
  let success;
  if(editingId){cards=cards.map(c=>c.id===editingId?Object.assign({},c,{front:front.trim().slice(0,2000),back:back.trim().slice(0,2000),deck:deck.trim().slice(0,80)||'General'}):c);success='Card updated. Schedule kept.';}
  else{if(cards.length>=10000){toast('Card limit reached (10000). Export and delete some cards first.');return;}cards.push(C.makeCard(front,back,deck));success='Card added and due today.';}
  editingId=null;$('#saveCard').textContent='Add card';$('#cancelEdit').hidden=true;
  $('#fFront').value='';$('#fBack').value='';const saved=save();renderAll();if(saved)toast(success);});
 $('#cancelEdit').addEventListener('click',()=>{editingId=null;$('#saveCard').textContent='Add card';$('#cancelEdit').hidden=true;$('#fFront').value='';$('#fBack').value='';});
 $('#search').addEventListener('input',renderAll);
 $('#cardList').addEventListener('click',async e=>{const ed=e.target.closest('[data-edit]');const del=e.target.closest('[data-del]');
  if(ed){const c=cards.find(x=>x.id===ed.dataset.edit);if(!c)return;editingId=c.id;$('#fFront').value=c.front;$('#fBack').value=c.back;$('#fDeck').value=c.deck;$('#saveCard').textContent='Save changes';$('#cancelEdit').hidden=false;window.scrollTo(0,0);}
  if(del){const c=cards.find(x=>x.id===del.dataset.del);if(!c)return;
   if(!await confirmDialog('Delete card','Delete "'+c.front.slice(0,80)+'"?','Delete'))return;
   cards=cards.filter(x=>x.id!==c.id);const saved=save();renderAll();if(saved)toast('Card deleted.');}});
 $('#deleteDeck').addEventListener('click',async()=>{const decks=C.decksOf(cards);if(!decks.length){toast('No decks yet.');return;}
  const name=await promptDialog('Delete deck','Deck name ('+decks.join(', ')+')',decks[0]);if(name===null)return;
  const n=cards.filter(c=>c.deck===name.trim()).length;if(!n){toast('No deck with that exact name.');return;}
  if(!await confirmDialog('Delete deck','Delete deck "'+name.trim()+'" and its '+n+' card(s)?','Delete deck'))return;
  cards=cards.filter(c=>c.deck!==name.trim());const saved=save();renderAll();if(saved)toast('Deck deleted.');});
 $('#importTsv').addEventListener('click',async()=>{const r=await window.appApi.openText({filters:[{name:'Tab-separated cards',extensions:['tsv','txt','csv']}]});
  if(!r.ok){if(!r.canceled)toast(r.error);return;}
  try{const res=C.parseTsv(r.text);if(!res.cards.length){toast('No valid front<TAB>back lines found. Nothing imported.');return;}
   if(cards.length+res.cards.length>10000){toast('Import rejected: it would exceed the 10000-card limit. Nothing imported.');return;}cards=cards.concat(res.cards);const saved=save();renderAll();if(saved)toast('Imported '+res.cards.length+' card(s), skipped '+res.skipped+' line(s).');}
  catch(err){toast('Import rejected: '+err.message);}});
 $('#importJson').addEventListener('click',async()=>{const r=await window.appApi.openText({filters:[{name:'Flashcards JSON',extensions:['json']}]});
  if(!r.ok){if(!r.canceled)toast(r.error);return;}
  try{const data=JSON.parse(r.text);const imported=C.sanitizeCards(Array.isArray(data)?data:data.cards);
   if(!await confirmDialog('Import JSON','Replace all '+cards.length+' current card(s) with '+imported.length+' imported card(s)?','Replace'))return;
   cards=imported;const saved=save();renderAll();if(saved)toast('Imported '+cards.length+' card(s).');}
  catch(err){toast('Import rejected: '+err.message+' Current cards unchanged.');}});
 $('#exportJson').addEventListener('click',()=>saveText('flashcards.json',JSON.stringify({app:'ARJO Flashcards',version:1,cards},null,2)));}
