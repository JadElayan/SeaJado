'use strict';
/* ---------- NAVIGATION, HUD, SPLIT VIEW ---------- */
const hs=el('hotspots'),msg=el('sceneMsg'),pcWrap=el('portraitWrap');
function hotspot(label,x,y,w,h,fn,tip){const b=document.createElement('button');b.setAttribute('aria-label',label);b.dataset.label=tip||label;b.style.cssText='left:'+x/6.4+'%;top:'+y/3.6+'%;width:'+w/6.4+'%;height:'+h/3.6+'%';if(y<60)b.classList.add('low');b.onclick=fn;hs.append(b);return b}
function say(t){msg.textContent=t}
function chip(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;el('roster').append(b);return b}
function renderScene(){if(scene==='city')drawCity(motionTime);else if(scene==='office')drawOffice(motionTime)}
function nav(){
  const inProfile=scene==='profile';
  el('stage').hidden=inProfile;el('profile').style.display=inProfile?'flex':'none';
  el('goBack').hidden=scene==='city';el('goCity').hidden=scene==='city';
  el('roster').replaceChildren();hs.replaceChildren();el('cue').hidden=scene!=='city';msg.hidden=inProfile;el('roster').hidden=inProfile;
  document.body.dataset.scene=scene;
  if(scene==='city'){
    say('Welcome to Seajado. Click the MEIYA tower.');
    hotspot('Enter Meiya HQ',246,22,148,266,enterOffice,'Enter MEIYA HQ');
    hotspot('Matcha café',396,238,84,50,()=>say('Matcha café · a little corner of the street. Nothing to connect here.'),'Matcha café');
    hotspot('Future building · no project connected',118,60,94,228,()=>say('Future building · no project connected yet.'),'Future project');
    hotspot('Future building · no project connected',440,50,96,190,()=>say('Future building · no project connected yet.'),'Future project');
    hotspot('Future building · no project connected',20,160,76,128,()=>say('Future building · no project connected yet.'),'Future project');
    chip('Enter Meiya',enterOffice);
  }else if(scene==='office'){
    say('Click a teammate or your desk. Esc goes back.');
    hotspot('Open your desk and campaign overview',256,26,128,76,()=>visit(OWNER),'Your desk');
    desks.forEach((d,i)=>hotspot('Visit '+team[i].name+', '+team[i].role,d.x-4,d.y-22,90,96,()=>visit(i),team[i].name+' · '+team[i].role));
    hotspot('Leave the office and return to the city',290,326,60,34,()=>{scene='city';push();nav()},'Back to city');
    team.forEach((t,i)=>chip(t.name,()=>visit(i)));chip('Your desk',()=>visit(OWNER));
  }
  renderScene();
}
function zoomTo(x,y,done){if(transitioning)return;if(reducedMQ.matches||motionPaused){done();return}transitioning=true;const cam=el('camera');cam.style.transformOrigin=x+'% '+y+'%';cam.classList.add('zoom');setTimeout(()=>{cam.classList.remove('zoom');cam.style.transformOrigin='center';transitioning=false;done()},480)}
function push(){try{history.pushState({scene,selected},'')}catch{}}
function enterOffice(){zoomTo(50,55,()=>{scene='office';push();nav();el('goBack').focus({preventScroll:true})})}
function visit(i){selected=i;const d=i===OWNER?{x:262,y:60}:desks[i];zoomTo((d.x+40)/6.4,(d.y+20)/3.6,()=>{scene='profile';push();nav();profile(i)})}
function back(){if(scene==='profile')scene='office';else if(scene==='office')scene='city';else return;push();nav()}
el('goBack').onclick=back;el('goCity').onclick=()=>{scene='city';push();nav()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented){back()}});
addEventListener('popstate',e=>{const s=e.state&&e.state.scene;if(s){scene=s;selected=e.state.selected||0;nav();if(scene==='profile')profile(selected)}else{scene='city';nav()}});

/* split view: person on the left, real work on the right. Panes scroll; the page never does. */
function setTab(t){el('profile').dataset.tab=t;[['tabPerson','person'],['tabWork','work']].forEach(([id,k])=>el(id).setAttribute('aria-selected',String(k===t)))}
el('tabPerson').onclick=()=>setTab('person');el('tabWork').onclick=()=>setTab('work');
function profile(i){
  const lb=el('leftBody'),rb=el('rightBody');lb.replaceChildren();rb.replaceChildren();rb.classList.remove('flush');
  pctx.clearRect(0,0,80,112);r(0,0,80,112,'#a9bc91',pctx);r(0,92,80,20,'#8b9e76',pctx);
  const who=mk('div','who');who.append(pcWrap);const meta=mk('div');
  const h=mk('h2'),role=mk('div','role'),badge=mk('span','badge');h.id='npcName';meta.append(h,role,badge);who.append(meta);lb.append(who);
  setTab('work');
  if(i<OWNER){
    const t=team[i];sprite(4,-8,t.shirt,t.hair,pctx,3);h.textContent=t.name;role.textContent=t.role;badge.textContent=t.badge;
    el('leftTitle').textContent=t.name+' · '+t.role;
    const dl=mk('dl');[['Now',t.now],['Next',t.next],['Best model for this job',t.model]].forEach(([k,v])=>{dl.append(mk('dt',null,k),mk('dd',null,v))});lb.append(dl);
    if(t.plan.length){lb.append(mk('h3',null,'Plan'));const ul=mk('ul','plan');t.plan.forEach(p=>ul.append(mk('li',null,p)));lb.append(ul)}
    const lab=mk('label',null,'Desk note');lab.htmlFor='roleNote';const ta=mk('textarea');ta.id='roleNote';ta.value=store.notes[t.name]||'';ta.placeholder='Leave a note for '+t.name+'…';const st=mk('p','small');st.setAttribute('aria-live','polite');ta.oninput=()=>{store.notes[t.name]=ta.value;save();st.textContent='Saved on this device.'};lb.append(lab,ta,st);
    let w;if(t.work==='slides'){w=[(t.name==='James'?'James’s work · slideshows':'Gabby’s work · slide layouts'),'Drafts only · pick a slideshow, step through slides, export PNGs',slidesView];rb.classList.add('flush')}else w=WORK[t.work];
    el('rightTitle').textContent=w[0];rb.append(mk('p','artline',w[1]));rb.append(w[2]())
  }else{
    sprite(4,-8,'#668a72','#584335',pctx,3);h.textContent='Your desk';role.textContent='Meiya campaign overview';badge.textContent='LOCAL DRAFT WORKSPACE';el('leftTitle').textContent='Your desk · overview';
    const stats=mk('div','stats');['35 draft posts','105 slides','0 connected','0 scheduled','0 published'].forEach(s=>stats.append(mk('span',null,s)));lb.append(stats);
    lb.append(mk('p',null,'Plan: one post per account per day at 6 pm Pacific. Main account: @meiyacandlestudio.'));
    lb.append(mk('h3',null,'Leave a request'));
    const ta=mk('textarea');ta.value=store.feedback||'';ta.placeholder='What should the team change?';ta.setAttribute('aria-label','Request for the campaign team');ta.oninput=()=>{store.feedback=ta.value;save()};
    const row=mk('div','actions'),cp=mk('button',null,window.openai?.sendFollowUpMessage?'Send to ChatGPT':'Copy request'),dn=mk('button',null,'Download request'),st=mk('p','small');st.setAttribute('aria-live','polite');
    cp.onclick=async()=>{if(!ta.value.trim()){st.textContent='Write a request first.';return}if(window.openai?.sendFollowUpMessage){await window.openai.sendFollowUpMessage({prompt:ta.value,title:'Send office request'});st.textContent='Request handed to ChatGPT.'}else{try{await navigator.clipboard.writeText(ta.value);st.textContent='Copied. Paste it into ChatGPT or Claude.'}catch{ta.select();st.textContent='Select and copy the request.'}}};
    dn.onclick=()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([ta.value],{type:'text/plain'}));a.href=u;a.download='meiya-request.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);st.textContent='Downloaded. Nothing was sent.'};
    row.append(cp,dn);lb.append(ta,row,st,mk('p','small','Local only: this page is not connected to ChatGPT or Claude. See the GitHub repo for the shared workflow.'));
    el('rightTitle').textContent='Upcoming posts · drafts';rb.append(mk('p','artline','Drafts only · nothing posted or scheduled'));rb.append(ownerRight());rb.classList.add('flush')
  }
  el('profile').scrollTop=0;el('npcName').setAttribute('tabindex','-1');el('npcName').focus({preventScroll:true});
}

/* motion */
let last=0;
function frame(ts){if(!motionPaused&&(scene==='city'||scene==='office')&&!transitioning&&ts-last>66){motionTime+=ts-last>200?66:ts-last;last=ts;renderScene()}else if(ts-last>200)last=ts;requestAnimationFrame(frame)}
function setMotion(on){motionPaused=!on;const b=el('motionToggle');b.textContent=on?'Motion on':'Motion off';b.setAttribute('aria-pressed',String(on));renderScene()}
el('motionToggle').onclick=()=>setMotion(motionPaused);
reducedMQ.addEventListener?.('change',e=>{if(e.matches)setMotion(false)});
buildCity();buildOffice();
setMotion(!motionPaused);
try{history.replaceState({scene:'city',selected:0},'')}catch{}
nav();requestAnimationFrame(frame);
window.meiya={get scene(){return scene},setMotion};
