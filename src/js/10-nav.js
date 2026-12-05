'use strict';
/* ---------- NAVIGATION, HUD, SPLIT VIEW ---------- */
const hs=el('hotspots'),msg=el('sceneMsg'),pcWrap=el('portraitWrap');
function hotspot(label,x,y,w,h,fn,tip){const b=document.createElement('button');b.setAttribute('aria-label',label);b.dataset.label=tip||label;b.style.cssText='left:'+x/6.4+'%;top:'+y/3.6+'%;width:'+w/6.4+'%;height:'+h/3.6+'%';if(y<60)b.classList.add('low');b.onclick=fn;hs.append(b);return b}
let typeTimer=null;
function say(t){clearInterval(typeTimer);const out=el('dlgText');el('dlgSr').textContent=t;if(reducedMQ.matches||motionPaused){out.textContent=t;return}out.textContent='';let i=0;typeTimer=setInterval(()=>{i+=2;out.textContent=t.slice(0,i);if(i>=t.length)clearInterval(typeTimer)},22)}
(function guideFace(){const g=el('dlgFace').getContext('2d');g.imageSmoothingEnabled=false;const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  R(0,0,32,32,'#e9dfc2');R(7,14,18,15,'#2f2326');R(8,15,16,13,'#efe6d0');R(8,15,16,2,'#fff');R(11,19,10,6,'#c9372f');R(14,11,4,4,'#2f2326');R(15,12,2,3,'#555');R(13,3,6,8,'#ffb347');R(14,5,4,6,'#ffd45a');R(15,2,2,3,'#ff9a3c')})();
const WXLABEL={auto:'Auto',day:'Clear',overcast:'Overcast',rain:'Rain',night:'Night'};
function updateClock(){const d=new Date();let h=d.getHours();const m=String(d.getMinutes()).padStart(2,'0'),ap=h>=12?'PM':'AM';h=h%12||12;el('clock').textContent='MEIYA HQ · '+h+':'+m+' '+ap+' · '+wxLabel();el('wxToggle').textContent='Weather: '+WXLABEL[WX.mode]}
function setWeather(m){WX.mode=m;try{localStorage.setItem('meiya-weather-v1',m)}catch{}wxStep(0,true);updateClock();renderScene()}
function chip(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;el('roster').append(b);return b}
function renderScene(){if(scene==='city')drawCity(motionTime);else if(scene==='office')drawOffice(motionTime);else if(scene==='cafe')drawCafe(motionTime)}
function nav(){
  const inProfile=scene==='profile'||scene==='building';
  el('stage').hidden=inProfile;el('profile').style.display=inProfile?'flex':'none';
  el('goBack').hidden=scene==='city';el('goCity').hidden=scene==='city';
  el('roster').replaceChildren();hs.replaceChildren();el('cue').hidden=scene!=='city';msg.hidden=inProfile;el('roster').hidden=inProfile;
  document.body.dataset.scene=scene;
  if(scene==='city'){
    say('Welcome to '+((window.MEIYA_DATA||{}).workspace||{}).city+'. Click the '+String(((window.MEIYA_DATA||{}).workspace||{}).business||'MEIYA').split(' ')[0].toUpperCase()+' tower.');
    hotspot('Enter Meiya HQ',246,22,148,266,enterOffice,'Enter MEIYA HQ');
    hotspot('Enter the matcha café',396,238,84,50,enterCafe,'Matcha café');
    hotspot('Enter the Conviction Desk: campus ambassador posts',118,60,94,228,()=>enterBuilding('conviction'),'Conviction Desk');
    hotspot('Enter Personal HQ: calendar, goals and career',440,50,96,190,()=>enterBuilding('personal'),'Personal HQ');
    hotspot('Future building · no project connected',20,160,76,128,()=>say('Future building · no project connected yet.'),'Future project');
    chip('Enter Meiya',enterOffice);chip('Conviction Desk',()=>enterBuilding('conviction'));chip('Personal HQ',()=>enterBuilding('personal'));chip('Matcha café',enterCafe);
  }else if(scene==='cafe'){
    say('Matcha café. Just for atmosphere: nothing is sold or connected here.');
    hotspot('Talk to the barista',300,100,46,52,()=>say('Barista: “Welcome! The menu is just decoration. The real candles are back at HQ.”'),'Barista');
    hotspot('Menu board',262,14,116,80,()=>say('Menu: matcha, latte, iced, hojicha, tea. Decor only.'),'Menu');
    hotspot('Back to the street',550,290,68,70,()=>{scene='city';push();nav()},'Back to the street');
    chip('Back to the street',()=>{scene='city';push();nav()});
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
function push(){try{history.pushState({scene,selected,building:typeof bdKind!=='undefined'?bdKind:null},'')}catch{}}
function enterCafe(){zoomTo(68,73,()=>{scene='cafe';push();nav();el('goBack').focus({preventScroll:true})})}
function enterOffice(){zoomTo(50,55,()=>{scene='office';push();nav();el('goBack').focus({preventScroll:true})})}
function visit(i){selected=i;const d=i===OWNER?{x:262,y:60}:desks[i];zoomTo((d.x+40)/6.4,(d.y+20)/3.6,()=>{scene='profile';push();nav();profile(i)})}
function back(){if(scene==='profile')scene='office';else if(scene==='office'||scene==='cafe'||scene==='building')scene='city';else return;push();nav()}
el('goBack').onclick=back;el('goCity').onclick=()=>{scene='city';push();nav()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented){back()}});
addEventListener('popstate',e=>{const s=e.state&&e.state.scene;if(s){scene=s;selected=e.state.selected||0;nav();if(scene==='profile')profile(selected);else if(scene==='building')buildingView(e.state.building||'conviction')}else{scene='city';nav()}});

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
    const t=team[i];sprite(4,-8,t.shirt,t.hair,pctx,3);h.textContent=t.name;role.textContent=t.role+(t.nick?' · goes by “'+t.nick+'”':'');badge.textContent=t.badge;
    el('leftTitle').textContent=t.name+' · '+t.role;
    const dl=mk('dl');[['Now',t.now],['Next',t.next],['Best model for this job',t.model]].forEach(([k,v])=>{dl.append(mk('dt',null,k),mk('dd',null,v))});lb.append(dl);
    if(t.plan.length){lb.append(mk('h3',null,'Plan'));const ul=mk('ul','plan');t.plan.forEach(p=>ul.append(mk('li',null,p)));lb.append(ul)}
    const lab=mk('label',null,'Desk note');lab.htmlFor='roleNote';const ta=mk('textarea');ta.id='roleNote';ta.value=store.notes[t.name]||'';ta.placeholder='Leave a note for '+t.name+'…';const st=mk('p','small');st.setAttribute('aria-live','polite');ta.oninput=()=>{store.notes[t.name]=ta.value;save();st.textContent='Saved on this device.'};lb.append(lab,ta,st);
    let w;if(t.work==='slides'){w=[(t.name==='James'?'James’s work · slideshows':'Marcus’s work · slide layouts'),'Drafts only · pick a slideshow, step through slides, export PNGs',slidesView];rb.classList.add('flush')}else w=WORK[t.work];
    el('rightTitle').textContent=w[0];rb.append(mk('p','artline',w[1]));rb.append(w[2]());rb.prepend(agentConnectionView(t))
  }else{
    sprite(4,-8,'#668a72','#584335',pctx,3);h.textContent='Your desk';role.textContent='Meiya campaign overview';badge.textContent='LOCAL DRAFT WORKSPACE';el('leftTitle').textContent='Your desk · overview';
    const stats=mk('div','stats');{const c=deskCounts();[c.waiting+' waiting for you',c.approved+' approved',c.rework+' sent back',c.posted+' posted',c.total+' drafts in all'].forEach(s=>stats.append(mk('span',null,s)))};lb.append(stats);
    lb.append(mk('p',null,'This is your desk. Interns submit posts here; open the Desk tab on the right, then approve or send back. Approved posts go to Sam’s queue. Nothing posts by itself.'));
    lb.append(mk('h3',null,'Leave a request'));
    const ta=mk('textarea');ta.value=store.feedback||'';ta.placeholder='What should the team change?';ta.setAttribute('aria-label','Request for the campaign team');ta.oninput=()=>{store.feedback=ta.value;save()};
    const row=mk('div','actions'),cp=mk('button',null,window.openai?.sendFollowUpMessage?'Send to ChatGPT':'Copy request'),dn=mk('button',null,'Download request'),st=mk('p','small');st.setAttribute('aria-live','polite');
    cp.onclick=async()=>{if(!ta.value.trim()){st.textContent='Write a request first.';return}if(window.openai?.sendFollowUpMessage){await window.openai.sendFollowUpMessage({prompt:ta.value,title:'Send office request'});st.textContent='Request handed to ChatGPT.'}else{try{await navigator.clipboard.writeText(ta.value);st.textContent='Copied. Paste it into ChatGPT or Claude.'}catch{ta.select();st.textContent='Select and copy the request.'}}};
    dn.onclick=()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([ta.value],{type:'text/plain'}));a.href=u;a.download='meiya-request.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);st.textContent='Downloaded. Nothing was sent.'};
    row.append(cp,dn);lb.append(ta,row,st,mk('p','small','Local only: this page is not connected to ChatGPT or Claude. See the GitHub repo for the shared workflow.'));
    el('rightTitle').textContent='Your desk · what the interns submitted';rb.append(mk('p','artline','Waiting for you, approved, sent back, posted · nothing posts by itself'));rb.append(ownerRight());rb.classList.add('flush')
  }
  el('profile').scrollTop=0;el('npcName').setAttribute('tabindex','-1');el('npcName').focus({preventScroll:true});
}

/* motion */
let last=0;
function frame(ts){if(!motionPaused&&(scene==='city'||scene==='office'||scene==='cafe')&&!transitioning&&ts-last>66){const dt=ts-last>200?66:ts-last;motionTime+=dt;last=ts;wxStep(dt);renderScene()}else if(ts-last>200)last=ts;requestAnimationFrame(frame)}
function setMotion(on){motionPaused=!on;const b=el('motionToggle');b.textContent=on?'Motion on':'Motion off';b.setAttribute('aria-pressed',String(on));renderScene()}
el('motionToggle').onclick=()=>setMotion(motionPaused);
reducedMQ.addEventListener?.('change',e=>{if(e.matches)setMotion(false)});
buildCity();buildOffice();buildCafe();wxStep(0,true);updateClock();setInterval(updateClock,20000);
el('wxToggle').onclick=()=>setWeather(WX_MODES[(WX_MODES.indexOf(WX.mode)+1)%WX_MODES.length]);
setMotion(!motionPaused);
try{history.replaceState({scene:'city',selected:0},'')}catch{}
nav();requestAnimationFrame(frame);
window.meiya={get scene(){return scene},setMotion,setWeather,get weather(){return {...WX}}};


