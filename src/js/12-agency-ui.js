'use strict';
/* ---------- The agency engine in the office ----------
   Lines, desk markers, the Today board and each desk's "Right now" all come from agencyState() (09-agency.js).
   Through the local server the inputs are the real files and records. Opened as a plain file the state is computed from the bundled
   briefs only, and says so. */
let agency=null,agencyOnline=false,agencyIn=null;
const bioDone=()=>{try{return JSON.parse(localStorage.getItem('meiya-bio-v1'))||[]}catch{return[]}};
function trackedKeys(){try{return loadPosts().flatMap(p=>[p.url,p.show,p.id].filter(Boolean))}catch{return[]}}
async function agencyRefresh(){let inputs=null;
  if(/^https?:$/.test(location.protocol)){try{const r=await fetch('/api/agency',{cache:'no-store'});if(r.ok){const d=await r.json();inputs=d.inputs;agencyOnline=true}}catch{}}
  if(!inputs){agencyOnline=false;const D=window.MEIYA_DATA||{};inputs={briefs:expandBriefs(window.MEIYA_BRIEFS||[]),files:null,campaigns:[],imageJobs:[],branding:D.branding,tools:D.tools,products:D.products,decisions:D.decisions,moments:D.moments}}
  agencyIn=inputs;agency=agencyState({...inputs,tracked:trackedKeys(),bioSet:bioDone()});flowRenderKey='';renderFlow();return agency}
window.agencyRefresh=agencyRefresh;

/* lines: one per handoff in the pipeline, coloured by what is actually there */
const FLOW_CLASS={done:'',pending:' pending',blocked:' blocked',idle:' idle'};
flowEvents=function(){return(agency?agency.handoffs:[]).map(h=>({id:'h-'+h.from+'-'+h.to,from:h.from,to:h.to,label:h.label,state:h.state}))};
const STATUS_MARK={'needs-you':['!','#e8493e','needs you'],blocked:['×','#b8322a','blocked'],working:['…','#d9a93a','has work'],clear:['✓','#3e9a62','clear'],'not-connected':['–','#7d8590','not connected']};
renderFlow=function(){const inOffice=scene==='office';flowSvg.style.display=inOffice?'block':'none';flowLegend.style.display=inOffice?'flex':'none';
  const evs=flowEvents(),key=JSON.stringify([evs,agency&&Object.values(agency.agents).map(a=>a.status)]);if(key===flowRenderKey)return;flowRenderKey=key;flowSvg.replaceChildren();
  const NS=flowSvg.namespaceURI;
  evs.forEach((e,idx)=>{const a=flowPoint(e.from),b=flowPoint(e.to);if(!a||!b||(a.x===b.x&&a.y===b.y))return;const path=document.createElementNS(NS,'path'),mid=(a.y+b.y)/2+((idx%3)-1)*6;
    path.setAttribute('d',`M${a.x} ${a.y} L${a.x} ${mid} L${b.x} ${mid} L${b.x} ${b.y}`);path.setAttribute('class','flowPath'+FLOW_CLASS[e.state]);path.setAttribute('aria-label',AGENCY_NAMES[e.from]+' to '+AGENCY_NAMES[e.to]+'. '+e.label);
    const title=document.createElementNS(NS,'title');title.textContent=AGENCY_NAMES[e.from]+' → '+AGENCY_NAMES[e.to]+': '+e.label;path.append(title);
    flowSvg.append(path)});
  if(agency)for(const [k,a] of Object.entries(agency.agents)){const p=flowPoint(k);if(!p)continue;const [sym,col,word]=STATUS_MARK[a.status]||STATUS_MARK.clear;
    const g=document.createElementNS(NS,'g');g.setAttribute('class','deskMark');g.setAttribute('transform',`translate(${p.x+(k==='owner'?30:24)} ${p.y-(k==='owner'?2:12)})`);
    const c=document.createElementNS(NS,'circle');c.setAttribute('r','5.5');c.setAttribute('fill',col);c.setAttribute('stroke','#1c1a17');c.setAttribute('stroke-width','1');
    const t=document.createElementNS(NS,'text');t.setAttribute('text-anchor','middle');t.setAttribute('y','2.6');t.textContent=sym;
    const tt=document.createElementNS(NS,'title');tt.textContent=a.name+' · '+word+'. '+a.now;g.append(c,t,tt);flowSvg.append(g)}};
flowLegend.innerHTML='<b>The agency, from real files</b><span class="g">green = handed over</span><span class="y">gold = waiting on the next desk</span><span class="r">red = blocked</span><span>dot on a desk: ! needs you · … has work · ✓ clear</span><span>Your desk → Today explains every line</span>';

/* ---- Today: one screen that says what needs you, what the worker will do and what Claude should write next ---- */
function todayView(){const root=mk('div','today');
  const draw=()=>{root.replaceChildren();if(!agency){root.append(mk('p','small','Working out today’s jobs…'));return}const a=agency;
    const mo=a.morning,mc=mk('section','card morning');mc.append(mk('h2',null,mo.greeting));
    if(mo.worked){const w=mo.worked;mc.append(mk('p','small','What worked'),mk('p','win','“'+w.title+'”: '+w.views.toLocaleString()+' views, '+Math.round(w.saves*1000/w.views)+' saves per 1,000, '+(Math.round(w.orders*100)/100)+' orders'+(w.revenue?' ($'+w.revenue.toFixed(2)+')':'')+'.'))}else mc.append(mk('p','small',mo.workedNote));
    if(mo.topQuestions.length)mc.append(mk('p','small','Customers are asking: '+mo.topQuestions.map(q=>'“'+q.q+'” ('+q.count+')').join(' · ')));
    mc.append(mk('p','small',(a.you.length?a.you.length+' '+(a.you.length===1?'thing needs':'things need')+' you':'Nothing needs you')+' · the worker has '+a.worker.length+' '+(a.worker.length===1?'job':'jobs')+' tonight'+(a.models&&a.models.worker?' on '+a.models.worker.chatgpt:'')+(mo.repliesWaiting?' · '+mo.repliesWaiting+' reply drafts waiting':'')));
    root.append(mc);
    root.append(mk('h2',null,a.summary.headline),mk('p','small',agencyOnline?'Read from your project files and saved records just now. Nothing here is guessed.':'Preview mode: this page was opened as a file, so it cannot see which slides exist or what is on your desk. Start the app with the launcher for the real state.'));
    /* pipeline board: every post across the eight desks */
    const tbl=mk('table','pipe'),hr=mk('tr');hr.append(mk('th',null,'Post'));a.stages.forEach(s=>hr.append(mk('th',null,AGENCY_NAMES[s.agent])));tbl.append(hr);
    a.posts.forEach(p=>{const tr=mk('tr'),name=mk('td','pname',p.title);tr.append(name);p.stages.forEach(s=>{const td=mk('td','st '+s.state,s.state==='done'?'✓':s.state==='active'?'●':s.state==='blocked'?'×':s.state==='unknown'?'?':s.state==='later'?'⏸':'');td.title=s.label+': '+(s.text||s.state);tr.append(td)});tbl.append(tr)});
    const wrap=mk('div','pipeWrap');wrap.append(tbl);root.append(mk('h3',null,'Every post, desk by desk'),wrap,mk('p','small','✓ done · ● at this desk now · × blocked · ⏸ waits its turn (hook test) · ? open the local server to know. Hover a cell for the reason.'));
    /* you */
    const yb=mk('section','card');yb.append(mk('h3',null,'Needs you ('+a.you.length+')'));if(!a.you.length)yb.append(mk('p','small','Nothing. You are not the bottleneck right now.'));
    a.you.forEach(t=>{const row=mk('div','task'),st=mk('span','small');row.append(mk('p',null,(t.title?'“'+t.title+'”: ':'')+t.text));if(t.blocks)row.append(mk('p','small','Holds up: '+t.blocks+' Answer it in a message to Claude or ChatGPT, or in inbox/.'));
      if(t.action){const b=mk('button','prim',t.action.label);b.onclick=async()=>{b.disabled=true;
        if(t.action.type==='submit'){const s=SHOWS.find(x=>x.id===t.action.id);if(s)await submitForReview(s,st)}
        else if(t.action.type==='review'){openDeskTab('Desk')}
        else if(t.action.type==='posted'){const url=prompt('Paste the TikTok link of the post you made:');if(url){const err=await postAction('posted',{id:t.action.id,url:url.trim()});st.textContent=err||'Marked as posted. Marcus reads its numbers in 1–2 days.'}}
        else if(t.action.type==='log-verified'){st.textContent=logVerifiedPosts()}
        else if(t.action.type==='open-desk'){const i=team.findIndex(x=>x.name===t.action.desk);if(i>=0)visit(i)}
        else if(t.action.type==='bio'){copyText(t.action.link,st,'Copied. Paste it into TikTok → Edit profile → Website.');try{localStorage.setItem('meiya-bio-v1',JSON.stringify([...bioDone(),t.action.id]))}catch{}}
        await agencyRefresh();draw()};row.append(b)}row.append(st);yb.append(row)});root.append(yb);
    /* worker */
    const wb=mk('section','card'),ws=mk('span','small');wb.append(mk('h3',null,'ChatGPT worker · next run ('+a.worker.length+')'),mk('p','small','The worker runs daily at 6 p.m. Pacific when your computer, the ChatGPT app and this server are on. To run it now, copy this message into ChatGPT.'));
    if(a.models&&a.models.worker)wb.append(mk('p','runOn','Run on: '+a.models.worker.chatgpt));a.worker.forEach(t=>{const p=mk('p',null,'['+AGENCY_NAMES[t.agent]+'] '+(t.title?'“'+t.title+'”: ':'')+t.text);p.append(mk('span','modelChip '+t.model.tier,t.model.chatgpt));p.title=t.model.why;wb.append(p)});if(!a.worker.length)wb.append(mk('p','small','No jobs for the worker. It will report that and stop.'));
    const cw=mk('button',null,'Copy message for ChatGPT');cw.onclick=()=>copyText(workerPrompt(a),ws,'Copied. Paste it into ChatGPT on this computer.');wb.append(cw,ws);root.append(wb);
    /* claude */
    const cb=mk('section','card'),cs=mk('span','small');cb.append(mk('h3',null,'For Claude ('+a.claude.length+')'),mk('p','small','Briefs, research and fixes are written by Claude into the project. Copy this into a Claude chat that has the repository.'));
    if(a.models&&a.models.claude)cb.append(mk('p','runOn','Run on: '+a.models.claude.claude+', '+a.models.claude.effort+' effort'));a.claude.forEach(t=>cb.append(mk('p',null,(t.title?'“'+t.title+'”: ':'')+t.text)));if(!a.claude.length)cb.append(mk('p','small','Nothing for Claude right now.'));
    const cc=mk('button',null,'Copy message for Claude');cc.onclick=()=>copyText(claudePrompt(a),cs,'Copied.');cb.append(cc,cs);root.append(cb)};
  draw();agencyRefresh().then(draw);const timer=setInterval(()=>{if(!root.isConnected){clearInterval(timer);return}agencyRefresh().then(draw)},15000);return root}
function claudePrompt(a){return['Use '+((a.models&&a.models.claude)?a.models.claude.claude+' at '+a.models.claude.effort+' effort':'Claude Opus 5.5 at high effort')+' for this: writing briefs decides what gets posted.','Work in the JadElayan/SeaJado repository (San Fran Jado, Meiya Candle Studio). Read README_FOR_CLAUDE.md, docs/AGENCY.md and docs/CONTENT_PLAYBOOK.md first.','',
  'Open jobs from the agency engine:',...(a.claude.length?a.claude.map((t,i)=>'  '+(i+1)+'. '+(t.title?'“'+t.title+'”: ':'')+t.text):['  (none) Check whether Marcus’s results suggest a new brief.']),'',
  'Write new posts as photo briefs in briefs/ (see docs/AGENCY.md for the format). Every brief must pass brandLint in src/js/09-agency.js (node --test tests/agency.test.mjs). Use only the products and notes in src/data/products.json. Never approve or publish.'].join('\n')}
function logVerifiedPosts(){const verified=((agencyIn||{}).tools||((window.MEIYA_DATA||{}).tools)||{}).posts||[],posts=loadPosts();let n=0;
  for(const v of verified){if(posts.some(p=>p.url===v.url))continue;const o={id:'v'+v.url.split('/').pop(),url:v.url,date:v.date,show:'matchastudy56-'+v.date,pillar:'Unknown',account:'@matchastudy56',hookType:'unknown',hook:'(verified TikTok post, hook not recorded)',caption:'',images:['unknown'],slideCount:0,cta:''};MET.forEach(k=>o[k]=+v[k]||0);posts.push(o);n++}
  savePosts(posts);return n?'Added '+n+' verified '+(n===1?'post':'posts')+' to Marcus’s tracker. Saves, clicks and orders were not returned, so they stay at 0 until you type them.':'They are already in the tracker.'}
function openDeskTab(name){const b=[...document.querySelectorAll('.ownerRight > .segs button')].find(x=>x.textContent===name);if(b)b.click()}

/* owner: Today becomes the first tab */
const agencyPrevOwner=ownerRight;
function agencyMapView(){const root=mk('div','today');const draw=()=>{root.replaceChildren();if(!agency){root.append(mk('p','small','Working it out…'));return}
    root.append(mk('h2',null,'The agency'),mk('p','small','Jobs taken from AI marketing teams that help a candle shop sell, and what each one really does here. Live means it runs today; drafts means it writes and you send.'));
    for(const d of agency.departments){const c=mk('section','card');c.append(mk('h3',null,d.name+' · '+d.jobs.length+' jobs'));const ul=mk('ul','jobs');d.jobs.forEach(([job,who,st,what])=>{const li=mk('li');li.append(mk('span','jstat '+st.replace(/\s+/g,'-'),st),mk('b',null,' '+job),mk('span','small',' · '+who+' · '+what));ul.append(li)});c.append(ul);root.append(c)}
    const sc=mk('section','card');sc.append(mk('h3',null,'Left out on purpose'));agency.scrapped.forEach(([what,why])=>sc.append(mk('p','small','• '+what+': '+why)));root.append(sc)};
  draw();if(!agency)agencyRefresh().then(draw);return root}
ownerRight=function(){const root=agencyPrevOwner(),tabs=root.querySelector('.segs'),host=root.querySelector('.host'),b=mk('button',null,'Today');
  b.onclick=()=>{[...tabs.children].forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');host.replaceChildren(todayView())};const mapB=mk('button',null,'Agency map');mapB.onclick=()=>{[...tabs.children].forEach(x=>x.setAttribute('aria-pressed','false'));mapB.setAttribute('aria-pressed','true');host.replaceChildren(agencyMapView())};tabs.prepend(b);b.after(mapB);b.click();return root};

/* every desk: what it holds right now, from the same engine */
const agencyPrevConn=agentConnectionView;
agentConnectionView=function(person){const box=mk('section','card nowCard'),k=person.name.toLowerCase(),fill=()=>{const a=agency&&agency.agents[k];box.replaceChildren(mk('h3',null,'Right now'));if(!a){box.append(mk('p','small','Working it out…'));return}
    const [sym,col,word]=STATUS_MARK[a.status]||STATUS_MARK.clear,badge=mk('span','badge',word.toUpperCase());badge.style.background=col;badge.style.color='#fff';box.append(badge,mk('p',null,a.now),mk('p','small','Next: '+a.next));
    const io=mk('ul','small');a.inbox.forEach(h=>io.append(mk('li',null,'From '+AGENCY_NAMES[h.from]+': '+h.label)));a.outbox.forEach(h=>io.append(mk('li',null,'To '+AGENCY_NAMES[h.to]+': '+h.label)));if(io.children.length)box.append(io);
    if(!agencyOnline)box.append(mk('p','small','Preview mode: start the local server for the real state.'))};
  fill();if(!agency)agencyRefresh().then(fill);const wrap=mk('div');wrap.append(box,agencyPrevConn(person));if(k==='marcus')salesCard().then(c=>box.after(c));if(k==='stony'){box.after(photoIntakeCard());photoCheckCard().then(c=>{if(c.childNodes.length)box.after(c)})}if(k==='kian'||k==='kaylee')listeningCard(k).then(c=>box.after(c));return wrap};

/* ---- Stony: photos waiting for a check (AI photos need the owner's label check before any post can use them) ---- */
async function photoCheckCard(){const box=mk('section','card photoCheck');if(!/^https?:$/.test(location.protocol))return box;
  let list=[];try{list=(await (await fetch('/api/photos/pending',{cache:'no-store'})).json()).photos||[]}catch{return box}
  if(!list.length)return box;box.append(mk('h3',null,'Photos to check ('+list.length+')'),mk('p','small','Look closely at each label: candle name, number, fragrance notes and small print must match the real candle exactly. A photo can only be used after you say yes.'));
  list.forEach(a=>{const row=mk('div','pcheck'),img=mk('img'),info=mk('div'),st=mk('p','small');img.src='/'+a.crop;img.alt='Photo '+a.id;img.loading='lazy';
    info.append(mk('p',null,(a.aiGenerated?'AI-generated · ':'')+'No.'+(a.scent||'?')+' · '+a.description),mk('p','small',a.provenance));
    const yes=mk('button','prim','Label is right'),no=mk('button','danger','Reject');
    const send=async ok=>{yes.disabled=no.disabled=true;let note='';if(!ok){note=prompt('What is wrong with it? (for example: the notes are misspelled)')||'Label not right'}
      try{const r=await fetch('/api/photos/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:a.id,ok,note})}),d=await r.json().catch(()=>({error:'Unknown action'}));if(!r.ok)throw Error(typeof friendlyError==='function'?friendlyError(d.error):d.error);row.remove();agencyRefresh()}catch(e){st.textContent=e.message;yes.disabled=no.disabled=false}};
    yes.onclick=()=>send(true);no.onclick=()=>send(false);const acts=mk('div','actions');acts.append(yes,no);info.append(acts,st);row.append(img,info);box.append(row)});return box}
/* ---- Stony: drop new product photos in; originals are kept, a 9:16 crop is made here, both go into the manifest ---- */
function photoIntakeCard(){const box=mk('section','card intake');box.append(mk('h3',null,'Add product photos'),mk('p','small','Pick photos from your computer. Each original is kept unchanged; a 9:16 crop is made for slides and both are recorded for Stony to review. Duplicates are refused.'));
  if(!/^https?:$/.test(location.protocol)){box.append(mk('p','small','Start the app with the launcher to add photos.'));return box}
  const inp=mk('input');inp.type='file';inp.accept='image/jpeg,image/png';inp.multiple=true;inp.setAttribute('aria-label','Product photos');
  const scent=mk('select');scent.setAttribute('aria-label','Which candle');[['','Which candle? (optional)'],['01','No.01 Yuzu & Sweet Orange'],['02','No.02 Jasmine & White Tea'],['03','No.03 Mandarin & Osmanthus'],['04','No.04 Asian Plum & Green Tea'],['group','Several candles']].forEach(([v,l])=>scent.append(new Option(l,v)));
  const note=mk('input');note.placeholder='Short description, e.g. “No.03 label close-up, window light”';note.setAttribute('aria-label','Photo description');
  const go=mk('button','prim','Add photos'),st=mk('p','small');st.setAttribute('aria-live','polite');
  go.onclick=async()=>{const files=[...inp.files];if(!files.length){st.textContent='Choose one or more photos first.';return}go.disabled=true;let ok=0;const errs=[];
    for(const [i,f] of files.entries()){st.textContent='Adding '+(i+1)+' of '+files.length+'…';try{const original=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f)});
      const img=await new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(Error('cannot read '+f.name));im.src=original});
      const W=img.naturalWidth,H=img.naturalHeight,cw=Math.min(W,H*9/16),ch=cw*16/9,cx=(W-cw)/2,cy=(H-ch)/2,cv=document.createElement('canvas');cv.width=1080;cv.height=1920;cv.getContext('2d').drawImage(img,cx,cy,cw,ch,0,0,1080,1920);
      const r=await fetch('/api/photos',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({original:original.replace('data:image/jpg','data:image/jpeg'),crop:cv.toDataURL('image/jpeg',.9),scent:scent.value||null,note:(note.value||f.name.replace(/\.[a-z]+$/i,'')),cropBox:[Math.round(cx),Math.round(cy),Math.round(cx+cw),Math.round(cy+ch)]})}),d=await r.json();if(!r.ok)throw Error(d.error);ok++}catch(e){errs.push(f.name+': '+e.message)}}
    st.textContent='Added '+ok+' of '+files.length+'.'+(errs.length?' '+errs.join(' '):'')+(ok?' Stony reviews them on the next worker run.':'');go.disabled=false;inp.value='';agencyRefresh()};
  box.append(inp,scent,note,go,st);return box}
/* ---- Kian: what customers ask; Kaylee: reply drafts you paste into TikTok ---- */
async function listeningCard(who){const box=mk('section','card listening');
  if(!/^https?:$/.test(location.protocol)){box.append(mk('h3',null,who==='kian'?'What customers ask':'Reply drafts'),mk('p','small','Start the app with the launcher to see these.'));return box}
  let d;try{d=await (await fetch('/api/replies',{cache:'no-store'})).json()}catch{box.append(mk('p','small','Unavailable.'));return box}
  if(who==='kian'){box.append(mk('h3',null,'What customers ask'));if(!d.audience){box.append(mk('p','small','Not read yet. The worker reads comments once a week and counts the questions people ask.'));return box}
    box.append(mk('p','small','From comments, read '+d.audience.checkedOn+'. '+d.audience.method));const ol=mk('ol');d.audience.questions.forEach(q=>ol.append(mk('li',null,q.q+' ('+q.count+')')));box.append(ol);return box}
  const pend=d.drafts.filter(x=>x.status==='pending');box.append(mk('h3',null,'Reply drafts ('+pend.length+')'),mk('p','small','Kaylee drafts a reply to each comment worth answering. Copy it into TikTok yourself, then mark it done. Nothing is posted for you.'));
  if(!pend.length)box.append(mk('p','small',d.lastRun?'All caught up. Last read '+d.lastRun+'.':'No comments read yet.'));
  pend.forEach(x=>{const c=mk('div','task'),ta=mk('textarea'),st=mk('span','small'),cp=mk('button','prim','Copy reply'),dn=mk('button',null,'Mark done'),sk=mk('button',null,'Skip'),op=mk('a',null,'Open the post');
    ta.value=x.reply;ta.setAttribute('aria-label','Reply draft');op.href=x.postUrl;op.target='_blank';op.rel='noopener';c.append(mk('p',null,'Comment: “'+x.comment+'”'),ta);
    if(x.issues&&x.issues.length)c.append(mk('p','workflowNotice','Stony: '+x.issues.join(' ')));
    cp.onclick=()=>copyText(ta.value,st,'Copied. Paste it as a reply in TikTok.');
    const mark=async s=>{try{const r=await fetch('/api/replies',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:x.id,status:s,reply:ta.value})});if(!r.ok)throw Error((await r.json()).error);c.remove();agencyRefresh()}catch(e){st.textContent=e.message}};
    dn.onclick=()=>mark('done');sk.onclick=()=>mark('skipped');const row=mk('div','actions');row.append(cp,dn,sk,op,st);c.append(row);box.append(c)});return box}
/* ---- Marcus: sales by post, from the worker's weekly Shopify read ---- */
async function salesCard(){const box=mk('section','card salesCard');box.append(mk('h3',null,'Sales by post (Shopify)'));
  if(!/^https?:$/.test(location.protocol)){box.append(mk('p','small','Start the app with the launcher to see sales. Opened as a file, it cannot read the private sales record.'));return box}
  let d;try{const r=await fetch('/api/sales',{cache:'no-store'});if(!r.ok)throw Error();d=await r.json()}catch{box.append(mk('p','small','Sales record unavailable.'));return box}
  if(!d.sales){box.append(mk('p',null,'No sales have been read yet.'),mk('p','small','The ChatGPT worker reads Shopify once a week (it is on its task list). Until then every verdict uses views and likes only.'));return box}
  const a=d.attribution,s=d.sales;box.append(mk('p','small','Read '+s.checkedOn+' for '+s.period.from+' to '+s.period.to+'. Method: '+s.method));
  const t=mk('table','pipe'),h=mk('tr');['Post','Exact orders','Exact revenue','Estimated orders','Estimated revenue'].forEach(x=>h.append(mk('th',null,x)));t.append(h);
  const money=v=>v===null||v===undefined?'unknown':'$'+(+v).toFixed(2),cnt=v=>v===null||v===undefined?'unknown':String(v);
  for(const p of d.posts){const r=a.posts[p.key];if(!r)continue;const tr=mk('tr');tr.append(mk('td','pname',p.title),mk('td',null,cnt(r.exact.orders)),mk('td',null,money(r.exact.revenue)),mk('td',null,String(r.estimate.orders)),mk('td',null,money(r.estimate.revenue)));t.append(tr)}
  const extra=Object.keys(a.posts).filter(k=>!d.posts.some(p=>p.key===k));for(const k of extra){const r=a.posts[k],tr=mk('tr');tr.append(mk('td','pname',k+' (tagged link, post not published here)'),mk('td',null,cnt(r.exact.orders)),mk('td',null,money(r.exact.revenue)),mk('td',null,'–'),mk('td',null,'–'));t.append(tr)}
  const w=mk('div','pipeWrap');w.append(t);box.append(w,mk('p','small','Exact = the tagged link was used. Estimated = TikTok-referred orders on the day of a post or the next, split between posts live then. Not credited to any post: '+a.unattributed.orders+' orders, '+money(a.unattributed.revenue)+'.'));
  const st=mk('span','small'),ap=mk('button','prim','Apply to Marcus’s tracker');ap.onclick=()=>{st.textContent=applySales(d)};box.append(ap,st);return box}
function applySales(d){const posts=loadPosts(),a=d.attribution;let n=0,add=0;
  const metric=k=>(d.sales.posts||[]).find(p=>p.campaign===k||p.url===k);
  for(const p of d.posts){const r=a.posts[p.key];if(!r)continue;let row=posts.find(x=>x.show===p.key||x.url===p.key||(p.url&&x.url===p.url));
    if(!row){const show=SHOWS.find(s=>s.id===p.key);row=show?snapshot(show,p.date):{id:'v'+String(p.key).split('/').pop(),url:p.url,date:p.date,show:p.key,pillar:'Unknown',account:'@matchastudy56',hookType:'unknown',hook:'(hook not recorded)',caption:'',images:['unknown'],slideCount:0,cta:''};if(!show)MET.forEach(k=>row[k]=0);if(p.url)row.url=p.url;posts.push(row);add++}
    row.orders=Math.round(((r.exact.orders||0)+r.estimate.orders)*100)/100;row.revenue=Math.round(((r.exact.revenue||0)+r.estimate.revenue)*100)/100;row.visits=Math.round(((r.exact.sessions||0)+r.estimate.sessions)*100)/100;
    row.salesNote='exact '+(r.exact.orders??'unknown')+' + estimated '+r.estimate.orders+' orders, read '+d.sales.checkedOn;
    const m=metric(p.key)||(p.url&&metric(p.url));if(m)for(const k of ['views','likes','comments','shares','saves'])if(m[k]!==null&&m[k]!==undefined)row[k]=m[k];n++}
  savePosts(posts);return n?'Updated '+n+' posts'+(add?' (added '+add+')':'')+'. Orders and revenue include estimates; the note on each row says how much was exact.':'No published posts to credit yet.'}
/* the left pane's Now / Next come from the engine too, so no desk shows stale hand-written status */
const agencyPrevProfile=profile;profile=function(i){agencyPrevProfile(i);if(i>=OWNER)return;const dd=el('leftBody').querySelectorAll('dl dd'),m=deskModel(team[i].name.toLowerCase());if(dd[2])dd[2].textContent=m.claude+' · '+m.chatgpt+'. '+m.why;
  if(!agency)return;const a=agency.agents[team[i].name.toLowerCase()];if(!a)return;if(dd[0])dd[0].textContent=a.now;if(dd[1])dd[1].textContent=a.next};
/* which version is serving this desk (and whether a restart is needed to use newer files) */
const verChip=mk('div','verChip');document.querySelector('.brand').append(verChip);
async function versionRefresh(){if(!/^https?:$/.test(location.protocol)){verChip.textContent='Preview (no server)';return}try{const vr=await fetch('/api/version',{cache:'no-store'});if(!vr.ok){verChip.classList.add('stale');verChip.textContent='Restart the app to update';verChip.title='The running app is older than these screens. Close the black window and start it again.';return}const v=await vr.json();
  verChip.classList.toggle('stale',!!v.stale);verChip.textContent=v.runningShort?(v.stale?'Restart the app to update':'Version '+v.runningShort):'Version unknown';verChip.title=v.note+(v.runningShort?' Running '+v.runningShort+(v.disk?', files on disk '+v.disk.slice(0,7):'')+'.':'');window.meiyaVersion=v;
  const lu=v.lastUpdate;if(!v.stale&&lu&&lu.status==='skipped'){verChip.classList.add('stale');verChip.textContent='Update skipped · see To do';verChip.title=lu.reason}}catch{verChip.textContent=''}}
versionRefresh();setInterval(versionRefresh,60000);
agencyRefresh();setInterval(agencyRefresh,30000);
