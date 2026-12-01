/* Yum Capsule — vanilla JavaScript. Data stays on this device. */
(() => {
  'use strict';
  const KEY = 'yum-capsule-v1';
  const $ = (selector) => document.querySelector(selector);
  const page = document.body.dataset.page;
  const uid = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  // Keep starter IDs stable so existing menus can be expanded without duplicates.
  const starterMeals = [
    ['curry', 'Curry rice', 'Homemade'],
    ['ramen', 'Ramen', 'Takeout'],
    ['sandwich', 'Sandwich', 'Homemade'],
    ['croissant', 'Croissant', 'Takeout'],
    ['tomato-eggs', 'Tomato & eggs with rice', 'Homemade'],
    ['egg-fried-rice', 'Egg fried rice', 'Homemade'],
    ['scallion-noodles', 'Scallion oil noodles', 'Homemade'],
    ['dumplings', 'Pan-fried dumplings', 'Homemade'],
    ['wonton-soup', 'Wonton soup', 'Homemade'],
    ['congee', 'Chicken congee', 'Homemade'],
    ['mapo-tofu', 'Mapo tofu with rice', 'Homemade'],
    ['beef-broccoli', 'Beef & broccoli rice bowl', 'Homemade'],
    ['tomato-pasta', 'Tomato pasta', 'Homemade'],
    ['pesto-pasta', 'Pesto pasta', 'Homemade'],
    ['salmon-rice', 'Salmon rice bowl', 'Homemade'],
    ['avocado-toast', 'Avocado toast', 'Homemade'],
    ['omelet', 'Mushroom omelet', 'Homemade'],
    ['chicken-salad', 'Chicken salad', 'Homemade'],
    ['kimchi-rice', 'Kimchi fried rice', 'Homemade'],
    ['udon', 'Stir-fried udon', 'Homemade'],
    ['pancakes', 'Banana pancakes', 'Homemade'],
    ['yogurt-bowl', 'Yogurt & fruit bowl', 'Homemade'],
    ['sushi', 'Sushi rolls', 'Takeout'],
    ['poke', 'Poke bowl', 'Takeout'],
    ['bibimbap', 'Bibimbap', 'Takeout'],
    ['korean-chicken', 'Korean fried chicken', 'Takeout'],
    ['pho', 'Beef pho', 'Takeout'],
    ['pad-thai', 'Pad Thai', 'Takeout'],
    ['thai-curry', 'Thai green curry', 'Takeout'],
    ['malatang', 'Malatang', 'Takeout'],
    ['beef-noodles', 'Braised beef noodle soup', 'Takeout'],
    ['dim-sum', 'Dim sum', 'Takeout'],
    ['roast-duck', 'Roast duck over rice', 'Takeout'],
    ['pizza', 'Margherita pizza', 'Takeout'],
    ['burger', 'Burger & fries', 'Takeout'],
    ['burrito', 'Burrito bowl', 'Takeout'],
    ['tacos', 'Tacos', 'Takeout'],
    ['falafel', 'Falafel wrap', 'Takeout'],
    ['bagel', 'Bagel with cream cheese', 'Takeout'],
    ['waffles', 'Strawberry waffles', 'Takeout']
  ].map(([id,name,type]) => ({id,name,type}));
  const initial = () => ({version:1, starterVersion:2, meals:starterMeals.map(m=>({...m})), memories:[], lastPick:null, category:'All', draft:null, sound:true});
  let data, writable = true, busy = false, undoAction = null, noticeTimer;
  function warn(message) { const box=$('#storage-warning'); box.textContent=message; box.hidden=false; }
  const validMeal = m => m && typeof m.id==='string' && typeof m.name==='string' && m.name.length>0 && m.name.length<=80 && ['Homemade','Takeout'].includes(m.type);
  const validDate = d => typeof d==='string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d+'T12:00:00'));
  const validMemory = m => m && typeof m.id==='string' && typeof m.name==='string' && m.name.length>0 && m.name.length<=80 && typeof m.note==='string' && m.note.length<=500 && validDate(m.date) && ['Breakfast','Lunch','Dinner','Snack'].includes(m.time) && ['Happy','Cozy','Okay'].includes(m.mood);
  try {
    const saved=localStorage.getItem(KEY);
    data=saved===null?initial():JSON.parse(saved);
    if (!data || data.version!==1 || !Array.isArray(data.meals) || !data.meals.every(validMeal) || !Array.isArray(data.memories) || !data.memories.every(validMemory)) throw new Error('Invalid saved data');
    if (!['All','Homemade','Takeout'].includes(data.category)) data.category='All';
    if (!validMeal(data.lastPick)) data.lastPick=null;
    if (data.draft && !validMemory(data.draft)) data.draft=null;
    if (typeof data.sound!=='boolean') data.sound=true;
  } catch (error) {
    data=initial(); writable=false;
    warn('Your saved data could not be opened. It has not been overwritten. This visit is a temporary preview; please check browser storage settings.');
    console.warn('[Yum Capsule] Storage unavailable:',error.name);
  }
  function save(next,action) {
    if (!writable) { warn('Saving is unavailable in this browser. Your changes have not been saved.'); return false; }
    try { localStorage.setItem(KEY,JSON.stringify(next)); data=next; console.info(`[Yum Capsule] ${action}`); return true; }
    catch (error) { warn('Could not save. Browser storage may be full or blocked. Your previous records are safe; please free space and try again.'); console.warn('[Yum Capsule] Save failed:',error.name); return false; }
  }
  // Add the 36 new choices once. Preserve personal meals, memories, drafts,
  // preferences, and any of the original four meals the user already removed.
  if (writable && (data.starterVersion || 1) < 2) {
    const additions = starterMeals.slice(4).filter(meal => !data.meals.some(existing =>
      existing.id === meal.id || (existing.name.trim().toLocaleLowerCase() === meal.name.toLocaleLowerCase() && existing.type === meal.type)
    ));
    save({...data, starterVersion:2, meals:[...data.meals, ...additions]}, 'Starter menu expanded');
  }
  function el(tag,text,className) { const node=document.createElement(tag); if(text!==undefined)node.textContent=text; if(className)node.className=className; return node; }
  function link(text,href,className='text-link') { const node=el('a',text,className); node.href=href; return node; }
  function empty(target,title,copy,href,label) { const block=el('div',undefined,'empty'); block.append(el('h3',title),el('p',copy),link(label,href)); target.append(block); }
  function notice(text,undo=null) { clearTimeout(noticeTimer); $('#notice-text').textContent=text; $('#notice').hidden=false; undoAction=undo; $('#undo').hidden=!undo; if(!undo) noticeTimer=setTimeout(()=>$('#notice').hidden=true,4500); }
  $('#undo').addEventListener('click',()=>{ if(undoAction && undoAction()) { undoAction=null; $('#notice').hidden=true; refresh(); } });
  function formatDate(date) { return new Date(date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}); }
  const ordered = () => [...data.memories].sort((a,b)=>b.date.localeCompare(a.date)||(b.created||'').localeCompare(a.created||''));

  // Sounds are synthesized locally; no audio downloads or autoplay.
  let audio;
  function playSound(kind) {
    if (!data.sound) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if(!Audio) return;
      audio ||= new Audio();
      audio.resume().then(()=> {
        const notes = kind==='turn' ? [[0,180,.045],[.09,240,.045],[.18,320,.06]] : kind==='pop' ? [[0,523,.12],[.10,659,.12],[.21,784,.2]] : [[0,660,.08],[.10,880,.14]];
        notes.forEach(([delay,hz,duration])=>{ const osc=audio.createOscillator(), gain=audio.createGain(); const start=audio.currentTime+delay; osc.type=kind==='turn'?'triangle':'sine'; osc.frequency.setValueAtTime(hz,start); gain.gain.setValueAtTime(0,start); gain.gain.linearRampToValueAtTime(.055,start+.008); gain.gain.exponentialRampToValueAtTime(.001,start+duration); osc.connect(gain); gain.connect(audio.destination); osc.start(start); osc.stop(start+duration+.02); });
      }).catch(()=>{});
    } catch(error) { console.warn('[Yum Capsule] Audio not available'); }
  }
  const soundButton=el('button',data.sound?'Sound on':'Sound off','sound-toggle');
  soundButton.type='button'; soundButton.setAttribute('aria-pressed',String(data.sound)); soundButton.setAttribute('aria-label','Sound effects');
  $('.site-header').append(soundButton);
  soundButton.addEventListener('click',()=>{ if(save({...data,sound:!data.sound},'Sound preference saved')) { soundButton.textContent=data.sound?'Sound on':'Sound off'; soundButton.setAttribute('aria-pressed',String(data.sound)); if(data.sound)playSound('save'); } });

  // Tiny food drawings, made from CSS shapes, fly out from the clicked control.
  function foodBurst(source) {
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect=source.getBoundingClientRect();
    for(let i=0;i<12;i++) {
      const particle=el('span',undefined,`food-particle food-${['toast','rice','egg'][i%3]}`);
      particle.setAttribute('aria-hidden','true');
      particle.style.left=`${rect.left+rect.width/2}px`; particle.style.top=`${rect.top+rect.height/2}px`;
      const angle=(i/12)*Math.PI*2;
      particle.style.setProperty('--dx',`${Math.cos(angle)*(65+Math.random()*75)}px`);
      particle.style.setProperty('--dy',`${Math.sin(angle)*(65+Math.random()*80)-45}px`);
      particle.style.setProperty('--spin',`${Math.random()*300-150}deg`);
      document.body.append(particle); setTimeout(()=>particle.remove(),1100);
    }
  }
  function pick(source,onResult) {
    if(busy) return;
    let pool=data.meals.filter(m=>data.category==='All'||m.type===data.category);
    if(!pool.length) { $('#pick-status').textContent='No meals in this category yet. Add one in My Menu, or choose another category.'; return; }
    if(pool.length>1 && data.lastPick) pool=pool.filter(m=>m.id!==data.lastPick.id);
    const meal=pool[Math.floor(Math.random()*pool.length)];
    if(!save({...data,lastPick:{...meal}},'Meal picked')) return;
    busy=true; $('#pick-status').textContent='Turning your little food machine…';
    document.querySelectorAll('#pick,#machine-pick,#again').forEach(b=>b.disabled=true);
    const machine=$('.machine'); machine?.classList.add('spinning'); playSound('turn'); foodBurst(source);
    setTimeout(()=>{ playSound('pop'); },380);
    setTimeout(()=>{ machine?.classList.remove('spinning'); busy=false; document.querySelectorAll('#pick,#machine-pick,#again').forEach(b=>b.disabled=false); $('#pick-status').textContent=''; onResult(); },1000);
  }
  function recent() {
    const box=$('#recent-memories'); if(!box)return; box.replaceChildren();
    const memories=ordered().slice(0,3);
    if(!memories.length) { empty(box,'Your first food memory starts here.','A lovely lunch? A quick snack? Save the little things.','write.html','Write a memory'); return; }
    memories.forEach(m=>{ const article=el('article'); article.append(el('h3',m.name),el('span',formatDate(m.date),'date'),el('p',m.note||`Feeling ${m.mood.toLowerCase()}`)); box.append(article); });
  }
  function renderMenu() {
    const list=$('#meal-list'); if(!list)return; list.replaceChildren(); $('#meal-count').textContent=`${data.meals.length} meals`;
    if(!data.meals.length) { const item=el('li'); empty(item,'The machine is empty.','Add a meal using the form, then come back for a surprise.','#meal-name','Add your first meal'); list.append(item); }
    data.meals.forEach(m=>{
      const row=el('li'), info=el('div'), remove=el('button','Remove','quiet-button'); info.append(el('h3',m.name),el('small',m.type)); remove.type='button'; remove.setAttribute('aria-label',`Remove ${m.name}`);
      remove.addEventListener('click',()=>{ const index=data.meals.findIndex(x=>x.id===m.id); if(!save({...data,meals:data.meals.filter(x=>x.id!==m.id)},'Meal deleted'))return; renderMenu(); $('#meal-name').focus(); notice(`${m.name} removed.`,()=>{ const meals=[...data.meals]; meals.splice(Math.min(index,meals.length),0,m); return save({...data,meals},'Meal restored'); }); });
      row.append(info,remove); list.append(row);
    });
  }
  function renderResult() {
    const box=$('#result-content'); if(!box)return; box.replaceChildren();
    const m=data.lastPick;
    if(!m) { empty(box,'A little surprise is waiting.','Turn the machine to find your next meal.','index.html','Choose a category'); $('#again').textContent='Pick my meal'; return; }
    box.append(el('p',m.type,'result-type'),el('h1',m.name+'!'),el('p','One less decision. One tasty possibility.'));
    box.append(link('Eat this today',`write.html?pick=${encodeURIComponent(m.id)}`,'button'));
    $('#again').textContent='Pick again';
  }
  function renderDiary() {
    const box=$('#memories'); if(!box)return; box.replaceChildren(); $('#diary-count').textContent=`${data.memories.length} ${data.memories.length===1?'memory':'memories'} saved`;
    if(!data.memories.length) empty(box,'A diary waiting to be filled.','Your saved meals will appear here. Start with something you ate today.','write.html','Keep your first memory');
    ordered().forEach(m=>{
      const article=el('article',undefined,'memory'); article.append(el('span',`${formatDate(m.date)} · ${m.time}`,'date'),el('h2',m.name)); if(m.note)article.append(el('p',m.note,'memory-note')); article.append(el('span',`Feeling ${m.mood.toLowerCase()}`,'memory-mood'));
      const actions=el('div',undefined,'memory-actions'); actions.append(link('Edit',`write.html?edit=${encodeURIComponent(m.id)}`));
      const remove=el('button','Delete','quiet-button'); remove.type='button'; remove.setAttribute('aria-label',`Delete memory: ${m.name}`);
      remove.addEventListener('click',()=>{ if(!save({...data,memories:data.memories.filter(x=>x.id!==m.id)},'Memory deleted'))return; renderDiary(); $('.diary-heading a').focus(); notice('Memory deleted.',()=>save({...data,memories:[...data.memories,m]},'Memory restored')); }); actions.append(remove); article.append(actions); box.append(article);
    });
  }
  function refresh() { recent(); renderMenu(); renderDiary(); renderResult(); }
  if(page==='index') {
    document.querySelectorAll('[name=category]').forEach(r=>{ r.checked=r.value===data.category; r.addEventListener('change',()=>{ if(!save({...data,category:r.value},'Category saved')) { document.querySelectorAll('[name=category]').forEach(n=>n.checked=n.value===data.category); } $('#pick-status').textContent=''; }); });
    ['#pick','#machine-pick'].forEach(s=>$(s).addEventListener('click',()=>pick($(s),()=>location.assign('result.html'))));
  }
  if(page==='result') $('#again').addEventListener('click',()=>pick($('#again'),()=>{ renderResult(); const title=$('#result-content h1'); title?.setAttribute('tabindex','-1'); title?.focus(); }));
  if(page==='menu') $('#meal-form').addEventListener('submit',event=>{
    event.preventDefault(); const name=$('#meal-name').value.trim(), type=$('#meal-type').value;
    if(!name) { $('#menu-status').textContent='Please enter a meal name.'; $('#meal-name').focus(); return; }
    if(data.meals.some(m=>m.name.toLocaleLowerCase()===name.toLocaleLowerCase() && m.type===type)) { $('#menu-status').textContent='This meal is already in your machine.'; return; }
    if(save({...data,meals:[...data.meals,{id:uid(),name,type}]},'Meal added')) { $('#meal-name').value=''; $('#meal-name').focus(); $('#menu-status').textContent=`${name} is ready for the next spin.`; renderMenu(); playSound('save'); foodBurst($('#meal-form .button')); }
  });
  if(page==='write') {
    const params=new URLSearchParams(location.search), editing=data.memories.find(m=>m.id===params.get('edit'));
    const picked=params.get('pick')===data.lastPick?.id?data.lastPick:null;
    const draftKey=editing?`edit:${editing.id}`:picked?`pick:${picked.id}`:'new';
    const draft=data.draft?.context===draftKey?data.draft:null;
    const seed=draft||editing||{id:uid(),name:picked?.name||'',date:today(),time:'Lunch',note:'',mood:'Happy'};
    $('#memory-meal').value=seed.name; $('#memory-date').value=seed.date; $('#memory-date').max=today(); $('#meal-time').value=seed.time; $('#memory').value=seed.note;
    document.querySelectorAll('[name=mood]').forEach(r=>r.checked=r.value===seed.mood);
    $('#writing-meal').textContent=seed.name||'One little food memory';
    if(editing) { $('#write-title').textContent='A memory, revisited.'; $('#save-memory').textContent='Save changes'; }
    if(params.has('edit')&&!editing) $('#draft-status').textContent='That memory was not found. You can save a new one.';
    else if(draft) $('#draft-status').textContent='Your unfinished memory is back.';
    const readForm=()=>({id:editing?.id||seed.id,name:$('#memory-meal').value.trim(),date:$('#memory-date').value,time:$('#meal-time').value,note:$('#memory').value.trim(),mood:$('[name=mood]:checked').value,context:draftKey});
    $('#memory-form').addEventListener('input',()=>{ const d=readForm(); $('#writing-meal').textContent=d.name||'One little food memory'; if(validMemory(d)&&save({...data,draft:d},'Draft saved')) $('#draft-status').textContent='Draft saved in this browser.'; });
    $('#memory-form').addEventListener('submit',event=>{
      event.preventDefault(); if(busy)return; const m=readForm();
      if(!validMemory(m)||m.date>today()) { $('#draft-status').textContent='Please add a meal name and a valid date, today or earlier.'; return; }
      m.created=editing?.created||new Date().toISOString(); delete m.context;
      const memories=editing?data.memories.map(x=>x.id===editing.id?m:x):[...data.memories,m];
      if(save({...data,memories,draft:null},editing?'Memory updated':'Memory saved')) { busy=true; $('#save-memory').disabled=true; $('#draft-status').textContent='Memory saved! Opening your diary…'; playSound('save'); foodBurst($('#save-memory')); setTimeout(()=>location.assign('diary.html'),750); }
    });
  }
  window.addEventListener('storage',event=>{ if(event.key===KEY) { warn('Your data changed in another tab. Reload this page before making more changes.'); writable=false; } });
  refresh();
})();
