'use strict';
/* ---------- The two buildings beside Meiya HQ ----------
   Left: Conviction Desk (campus ambassador posts). Right: Personal HQ (calendar, goals, career).
   Their records live privately on this computer (.runtime/) through the local server; nothing is posted or sent from here. */
let bdKind='conviction',bdTab={conviction:'posts',personal:'calendar'},bdCareerTab='tailor';
const BD={conviction:{name:'Conviction Desk',role:'Campus ambassador · UC Irvine',badge:'7 POSTS A WEEK',shirt:'#24335f',hair:'#2a2220'},
  personal:{name:'Personal HQ',role:'Calendar · goals · career',badge:'JUST YOU',shirt:'#6a7f5a',hair:'#3a2a20'}};
async function bdGet(p){if(!/^https?:$/.test(location.protocol))throw Error('This is the preview file, not the app.');const r=await fetch(p,{cache:'no-store'});const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'The app did not answer');return j}
async function bdPost(p,body){const r=await fetch(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'Could not save');return j}
async function bdCopy(text,st){try{await navigator.clipboard.writeText(text);if(st)st.textContent='Copied.'}catch{const t=mk('textarea');t.value=text;t.style.cssText='position:fixed;top:-1000px';document.body.append(t);t.select();try{document.execCommand('copy');if(st)st.textContent='Copied.'}catch{if(st)st.textContent='Select the text and copy it.'}t.remove()}}
const bdBtn=(label,fn,cls)=>{const b=mk('button',cls||null,label);b.type='button';b.onclick=fn;return b};
const bdField=(label,node)=>{const l=mk('label','bdField');l.append(mk('span',null,label),node);return l};
const bdInput=(ph,val,type)=>{const i=mk('input');i.type=type||'text';i.placeholder=ph||'';if(val!=null)i.value=val;return i};
const bdArea=(ph,val,rows)=>{const t=mk('textarea');t.placeholder=ph||'';if(val!=null)t.value=val;t.rows=rows||4;return t};
const bdFmtDay=d=>new Date(d+'T12:00:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
function bdOffline(host,e){host.replaceChildren();const c=mk('div','owSoon');c.append(mk('h3',null,'Open AgentCity on your computer'),mk('p',null,'This building keeps its records privately on your computer, so it only works in the app you start with the launcher, not in this preview.'),mk('p','small',String(e&&e.message||'')));host.append(c)}

function enterBuilding(kind){const x=kind==='conviction'?26:77;zoomTo(x,55,()=>{bdKind=kind;scene='building';push();nav();buildingView(kind)})}
function buildingView(kind){bdKind=kind;const b=BD[kind],lb=el('leftBody'),rb=el('rightBody');lb.replaceChildren();rb.replaceChildren();rb.classList.add('flush');
  pctx.clearRect(0,0,80,112);r(0,0,80,112,kind==='conviction'?'#c9d1e6':'#cfdcbf',pctx);r(0,92,80,20,kind==='conviction'?'#9aa6c4':'#a7b896',pctx);sprite(4,-8,b.shirt,b.hair,pctx,3);
  const who=mk('div','who');who.append(pcWrap);const meta=mk('div'),h=mk('h2',null,b.name);h.id='npcName';meta.append(h,mk('div','role',b.role),mk('span','badge',b.badge));who.append(meta);lb.append(who);
  el('leftTitle').textContent=b.name;el('rightTitle').textContent=kind==='conviction'?'Conviction posts':'Your week, your goals, your career';
  const left=mk('div','bdLeft');lb.append(left);const root=mk('div','owRoot bdRoot'),tabs=mk('div','segs owTabs'),host=mk('div','host');root.append(tabs,host);rb.append(root);
  const T=kind==='conviction'?[['posts','Posts'],['week','This week'],['evidence','Evidence'],['write','Write next week']]:[['calendar','Calendar'],['goals','Goals'],['career','Career']];
  const go=k=>{bdTab[kind]=k;[...tabs.children].forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.k===k)));draw()};
  T.forEach(([k,n])=>{const x=bdBtn(n,()=>go(k));x.dataset.k=k;tabs.append(x)});
  const draw=async()=>{host.textContent='Loading…';try{const d=await bdGet(kind==='conviction'?'/api/conviction':'/api/personal');if(!host.isConnected)return;
    (kind==='conviction'?cvLeft:psLeft)(left,d,draw);host.replaceChildren();(kind==='conviction'?cvTab:psTab)(bdTab[kind],host,d,draw)}catch(e){bdOffline(host,e);left.replaceChildren(mk('p','small','Records stay on your computer.'))}};
  go(bdTab[kind]||T[0][0]);setTab('work');el('profile').scrollTop=0;h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}

/* ================= Conviction Desk ================= */
const CV_STATUS={review:'In review',rework:'Sent back',approved:'Approved',scheduled:'Scheduled in X',posted:'Posted',skipped:'Skipped'};
const CV_CH={x:'X',linkedin:'LinkedIn',tiktok:'TikTok',instagram:'Instagram'};
function cvLeft(box,d,redraw){box.replaceChildren();const t=d.week.tracker;
  box.append(mk('p','owDate','Week of '+bdFmtDay(t.week)),mk('h3',null,'This week’s goals'));
  const g=mk('div','bdGoals');t.goals.forEach(x=>{const row=mk('div','bdGoal'),bar=mk('div','bdBar'),fill=mk('i');fill.style.width=Math.min(100,Math.round(x.value/x.target*100))+'%';bar.append(fill);
    const top=mk('div','bdGoalTop');top.append(mk('span',null,x.label),mk('b',null,x.value+' / '+x.target));row.append(top,bar);
    if(!x.auto){const ctl=mk('div','bdStep');const set=v=>bdPost('/api/conviction',{action:'week',key:x.k,value:Math.max(0,v)}).then(redraw).catch(e=>alert(e.message));ctl.append(bdBtn('−',()=>set(x.value-1),'small'),bdBtn('+',()=>set(x.value+1),'small'));row.append(ctl)}
    else row.append(mk('p','small','Counts posts scheduled or posted for a day this week.'));g.append(row)});box.append(g);
  box.append(mk('h3',null,'Referral link'));const ref=bdInput('https://… (from Slack after onboarding)',d.referralUrl||'','url'),st=mk('p','small');
  box.append(ref,bdBtn(d.referralSet?'Update link':'Save link',()=>bdPost('/api/conviction',{action:'referral',url:ref.value}).then(redraw).catch(e=>st.textContent=e.message)),st,
    mk('p','small',d.referralSet?'Posts with a referral line show your link beside “I may earn from qualifying referrals.”':'Until you add it, posts keep [LINK] and cannot be scheduled.'));
  if(d.instructions){const det=mk('details','bdDet');det.append(mk('summary',null,'Standing instructions'),mk('pre','bdPre',d.instructions),mk('p','small',d.instructionsSource||''));box.append(det)}
  box.append(mk('p','small','The ambassador brief stays internal: it was never imported here.'))}
function cvTab(k,host,d,redraw){({posts:cvPosts,week:cvWeek,evidence:cvEvidence,write:cvWrite}[k]||cvPosts)(host,d,redraw)}
function cvPosts(host,d,redraw){if(!d.posts.length){const c=mk('div','owSoon');c.append(mk('h3',null,'No posts yet'),mk('p',null,'Import the handoff once on this computer:'),mk('pre','bdPre','node tools/conviction.mjs import "C:/path/to/Jad-AI-Agency-Handoff.zip"'),mk('p','small','Every post starts in review. Nothing posts until you approve it and schedule it yourself.'));host.append(c);return}
  const order=['review','rework','approved','scheduled','posted','skipped'];
  for(const s of order){const list=d.posts.filter(p=>p.status===s);if(!list.length)continue;const g=mk('section','owGroup');g.append(mk('h4',null,CV_STATUS[s]+' · '+list.length));list.forEach(p=>g.append(cvCard(p,d,redraw)));host.append(g)}}
function cvCard(p,d,redraw){const c=mk('article','owCard bdPost'),st=mk('p','small');st.setAttribute('aria-live','polite');const act=(body)=>bdPost('/api/conviction',{id:p.id,...body}).then(redraw).catch(e=>st.textContent=e.message);
  const head=mk('div','owHead');const bs=mk('div');bs.append(mk('span','owBadge'+(p.status==='review'||p.status==='rework'?' you':['scheduled','posted'].includes(p.status)?' done':''),CV_STATUS[p.status]),document.createTextNode(' '),mk('span','owBadge',CV_CH[p.channel]||p.channel));
  head.append(bs,mk('h3',null,p.title));if(p.day)head.append(mk('p','small','Goes out '+bdFmtDay(p.day)+(p.time?' at '+p.time:'')));c.append(head);
  const body=mk('div','bdPostBody'),media=mk('div','bdMedia');
  if(p.image){const im=mk('img');im.src='/api/conviction/asset/'+encodeURIComponent(p.image);im.alt=p.alt||'';media.append(im,mk('p','small',p.image))}
  else if(p.noImage)media.append(mk('p','small','Text-only post.'));else{const w=mk('div','bdMissing');w.append(mk('b',null,'Missing asset'),mk('p',null,p.missingAsset||'Add a real screenshot or the logo.'));media.append(w)}
  const editable=['review','rework','approved'].includes(p.status);
  if(editable){const pick=mk('select');pick.setAttribute('aria-label','Image for this post');[['','No image chosen'],...d.assets.map(a=>[a,a])].forEach(([v,n])=>{const o=mk('option',null,n);o.value=v;if(v===(p.image||''))o.selected=true;pick.append(o)});
    pick.onchange=()=>act({action:'image',image:pick.value||null});const up=mk('input');up.type='file';up.accept='image/png,image/jpeg';up.hidden=true;
    up.onchange=()=>{const f=up.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>bdPost('/api/conviction/upload',{name:f.name,data:String(rd.result).split(',')[1]}).then(r=>act({action:'image',image:r.image})).catch(e=>st.textContent=e.message);rd.readAsDataURL(f)};
    const row=mk('div','owActs');row.append(pick,bdBtn('Upload a screenshot',()=>up.click(),'small'),up);if(!p.image)row.append(bdBtn(p.noImage?'Needs an image':'Post without an image',()=>act({action:'image',image:null,noImage:!p.noImage}),'small'));media.append(row)}
  const text=mk('div','bdText');
  if(['review','rework'].includes(p.status)){const cap=bdArea('Caption',p.caption,6),alt=bdArea('Alt text for the image',p.alt,2);
    text.append(bdField('Caption',cap),bdField('Alt text',alt),bdBtn('Save changes',()=>act({action:'caption',caption:cap.value,alt:alt.value}),'small'))}
  else{text.append(mk('pre','bdPre',p.text));if(p.alt)text.append(mk('p','small','Alt text: '+p.alt))}
  if(p.channel==='x')text.append(mk('p','small'+(p.xLength>280?' bdBad':''),p.xLength+' / 280 characters on X'));
  if(editable){const rl=mk('label','bdCheck'),cb=mk('input');cb.type='checkbox';cb.checked=!!p.referral;cb.onchange=()=>act({action:'referral-line',on:cb.checked});rl.append(cb,document.createTextNode(' Add “I may earn from qualifying referrals: [LINK]”'));text.append(rl)}
  if(p.note&&p.status==='rework')text.append(mk('p','owWarn','Your note: '+p.note));
  body.append(media,text);c.append(body);
  if(p.evidence){const det=mk('details','bdDet');det.append(mk('summary',null,'Evidence'),mk('p','small',p.evidence));c.append(det)}
  if(p.issues.length&&!['posted','skipped'].includes(p.status)){const ul=mk('ul','bdIssues');p.issues.forEach(i=>ul.append(mk('li',null,i)));c.append(ul)}
  const a=mk('div','owActs');
  if(['review','rework'].includes(p.status)){a.append(bdBtn('Approve',()=>{if(confirm('Approve “'+p.title+'”? It still only goes out when you schedule it in X or post it yourself.'))act({action:'approve'})},'prim'),
    bdBtn('Send back',()=>{const n=prompt('What should change?');if(n!=null)act({action:'sendback',note:n})}),bdBtn('Skip',()=>act({action:'skip'})))}
  if(p.status==='approved'||p.status==='scheduled'){const day=bdInput('',p.day||'','date'),time=bdInput('',p.time||'09:00','time');day.onchange=time.onchange=()=>act({action:'plan',day:day.value,time:time.value});
    a.append(bdField('Day',day),bdField('Time',time),bdBtn('Copy post',()=>bdCopy(p.text,st)));
    if(p.channel==='x'){const o=mk('a','bdLinkBtn','Open X composer');o.href='https://x.com/compose/post';o.target='_blank';o.rel='noopener';a.append(o)}}
  if(p.status==='approved'){a.append(bdBtn(p.channel==='x'?'I scheduled it in X':'Planned',()=>act({action:'scheduled'}),'prim'),bdBtn('Undo approval',()=>act({action:'unapprove'})))}
  if(['approved','scheduled'].includes(p.status))a.append(bdBtn('Mark as posted',()=>{const u=prompt('Paste the link to the live post (optional):','');if(u!=null)act({action:'posted',url:u})}));
  if(p.status==='scheduled')a.append(bdBtn('Not scheduled after all',()=>act({action:'unschedule'})));
  if(p.status==='posted'&&p.url){const o=mk('a','bdLinkBtn','Open post');o.href=p.url;o.target='_blank';o.rel='noopener';a.append(o)}
  if(p.status==='skipped')a.append(bdBtn('Bring back',()=>act({action:'skip'})));
  c.append(a,st);return c}
let cvNext=false;
function cvWeek(host,d,redraw){const st=mk('p','small'),start=cvNext?(()=>{const x=new Date(d.week.start+'T12:00:00');x.setDate(x.getDate()+7);return dayKey2(x)})():d.week.start,days=Array.from({length:7},(_,i)=>{const x=new Date(start+'T12:00:00');x.setDate(x.getDate()+i);return dayKey2(x)}),today=dayKey2(new Date());
  const sw=mk('div','segs flat');[[false,'This week'],[true,'Next week']].forEach(([v,n])=>{const b=bdBtn(n,()=>{cvNext=v;redraw()});b.setAttribute('aria-pressed',String(cvNext===v));sw.append(b)});host.append(sw);
  host.append(mk('h2',null,(cvNext?'Next week':'This week')+' on X · one post a day'),
  mk('p',null,'Approve posts, give each a day, then put them in X’s own scheduler: open the composer, paste, click the calendar icon, pick the day and time. Then press “I scheduled it in X”.'),
  mk('p','small','Why not post automatically: X’s API is pay-per-use and needs a developer key; AgentCity runs on your own accounts with no keys. X’s web composer schedules one post at a time for free. LinkedIn and TikTok are drafts you post yourself.'));
  const fill=bdBtn('Fill the empty days ahead with approved X posts',()=>bdPost('/api/conviction',{action:'fill-week',week:start}).then(redraw).catch(e=>st.textContent=e.message),'prim');host.append(fill,st);
  const grid=mk('div','bdWeek');for(const day of days){const cell=mk('div','bdDay'+(day<today?' past':'')),ps=d.posts.filter(p=>p.day===day&&p.status!=='skipped');cell.append(mk('b',null,bdFmtDay(day)));
    if(!ps.length)cell.append(mk('p','small',day<today?'Passed':'Empty: needs a post'));ps.forEach(p=>{const it=mk('div','bdSlot '+p.status);it.append(mk('span',null,(CV_CH[p.channel]||p.channel)+(p.time?' · '+p.time:'')),mk('p',null,p.title),mk('span','small',CV_STATUS[p.status]));if(p.status!=='posted')it.append(bdBtn('Copy',()=>bdCopy(p.text,st),'small'));cell.append(it)});grid.append(cell)}
  host.append(grid);const un=d.posts.filter(p=>p.status==='approved'&&!p.day);if(un.length)host.append(mk('p','small',un.length+' approved post'+(un.length===1?' has':'s have')+' no day yet.'))}
function cvEvidence(host,d,redraw){host.append(mk('h2',null,'Strategy evidence'),mk('p','small','From the '+(d.handoffDate||'handoff')+' record. Backtests are historical, never paper or live P&L. Refresh P&L before calling anything current.'));
  const tb=mk('table','bdTable'),hr=mk('tr');['Example','Historical card','Paper status'].forEach(x=>hr.append(mk('th',null,x)));tb.append(hr);d.evidence.forEach(r=>{const tr=mk('tr');[r.example,r.historical,r.paper].forEach(x=>tr.append(mk('td',null,x)));tb.append(tr)});host.append(tb);
  host.append(mk('h2',null,'Backtests to run'));d.backtests.forEach(b=>{const c=mk('div','owCard'),st=mk('p','small');c.append(mk('span','owBadge'+(b.status==='ran'?' done':' you'),b.status),mk('h3',null,b.title),mk('pre','bdPre',b.prompt));
    const res=bdArea('Result once you ran it in Conviction: return, drawdown, trade count, dates',b.result,3);c.append(res);
    const a=mk('div','owActs');a.append(bdBtn('Copy prompt',()=>bdCopy(b.prompt,st),'small'),bdBtn('Save as ran',()=>bdPost('/api/conviction',{action:'backtest',id:b.id,status:'ran',result:res.value}).then(redraw).catch(e=>st.textContent=e.message),'small prim'));
    if(b.status!=='to run')a.append(bdBtn('Back to “to run”',()=>bdPost('/api/conviction',{action:'backtest',id:b.id,status:'to run'}).then(redraw),'small'));c.append(a,st);host.append(c)});
  if(d.links&&d.links.length){host.append(mk('h2',null,'Reference links'));const ul=mk('ul');d.links.forEach(l=>{const li=mk('li'),a=mk('a',null,l.label);a.href=l.url;a.target='_blank';a.rel='noopener';li.append(a);ul.append(li)});host.append(ul)}}
function cvWrite(host,d){const st=mk('p','small'),prompt=`${d.instructions||''}

TASK: Write next week's 7 Conviction posts for X, one per day (Monday to Sunday), plus 1 LinkedIn draft.
- Use only the evidence below and anything you verify fresh in Conviction. Backtests are historical: never call them paper or live P&L. Keep dates, sample size and drawdown when they change the story.
- Each X post must fit 280 characters (a link counts as 23). Concise and conversational. Ambassador title stays; never "intern".
- Visuals: the real Conviction logo or real screenshots only; if none exists, name the screenshot Jad must capture.
- Referral: where a post invites people to try Conviction, set "referral": true (the app adds "I may earn from qualifying referrals: [LINK]").
- Then have Claude independently review accuracy, clarity, disclosure and image-caption match before Jad sees it.
Save the posts as a JSON list of {"title","channel":"x"|"linkedin","caption","alt","evidence","missingAsset","referral"} and run:
  node tools/conviction.mjs add next-week.json
They arrive "In review". Never schedule or post.

ALREADY DRAFTED (avoid repeats): ${d.posts.map(p=>p.title).join('; ')}
EVIDENCE:
${d.evidence.map(r=>'- '+r.example+': '+r.historical+' | Paper: '+r.paper).join('\n')}
BACKTESTS RUN: ${d.backtests.filter(b=>b.status==='ran').map(b=>b.title+': '+b.result).join(' | ')||'none yet'}`;
  host.append(mk('h2',null,'Write next week in one batch'),mk('p',null,'Copy this to Claude Code (or ChatGPT) in your AgentCity folder. It writes 7 X posts and a LinkedIn draft, checks them, and adds them here in review.'),
    bdBtn('Copy the prompt',()=>bdCopy(prompt,st),'prim'),st,mk('pre','bdPre bdTall',prompt))}

/* ================= Personal HQ ================= */
function psLeft(box,d,redraw){box.replaceChildren();const today=new Date(),k=dayKey2(today),ev=(d.calendar.events||[]).filter(e=>e.day===k),soon=(d.calendar.events||[]).filter(e=>e.kind==='exam'||e.kind==='deadline').slice(0,3);
  box.append(mk('p','owDate',today.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})),mk('p','owBig',d.connected?(ev.length?ev.length+(ev.length===1?' thing':' things')+' today':'Nothing on the calendar today'):'Calendar not connected'));
  if(soon.length){box.append(mk('h3',null,'Coming up'));const ul=mk('ul','bdMini');soon.forEach(e=>ul.append(mk('li',null,(e.kind==='exam'?'Exam · ':'Due · ')+e.title+' · '+bdFmtDay(e.day))));box.append(ul)}
  box.append(mk('h3',null,'This week’s top 3'));const plan=bdArea('1. …\n2. …\n3. …',d.plan,4),st=mk('p','small');plan.onchange=()=>bdPost('/api/personal',{action:'plan',text:plan.value}).then(()=>st.textContent='Saved.').catch(e=>st.textContent=e.message);box.append(plan,st);
  const apps=d.career.applications;if(apps.length)box.append(mk('p','small',apps.filter(a=>a.status==='applied').length+' applied · '+apps.filter(a=>a.status==='interviewing').length+' interviewing · '+apps.filter(a=>a.status==='drafting').length+' drafting'))}
const dayKey2=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function psTab(k,host,d,redraw){({calendar:psCalendar,goals:psGoals,career:psCareer}[k]||psCalendar)(host,d,redraw)}
const PS_KIND={exam:'Exam',deadline:'Due',class:'Class',event:'Event'};
function psCalendar(host,d,redraw){const st=mk('p','small');
  if(!d.connected){const c=mk('div','owCard');c.append(mk('h2',null,'Connect your Google Calendar'),mk('p',null,'Your daily Claude task already puts Gmail and Canvas dates into Google Calendar. This building just reads that calendar.'),
    mk('ol',null));const ol=c.lastChild;['Press “Open Google Calendar settings” (or say “connect my calendar”).','On the left, under “Settings for my calendars”, click the calendar your Gmail and Canvas dates go into.','Scroll to “Integrate calendar” and copy “Secret address in iCal format”.','Come back here and press “Paste and connect”. It stays on this computer only; never share it.'].forEach(x=>ol.append(mk('li',null,x)));
    const go=mk('a','bdLinkBtn','Open Google Calendar settings');go.href='https://calendar.google.com/calendar/r/settings';go.target='_blank';go.rel='noopener';
    const u=bdInput('https://calendar.google.com/calendar/ical/…/basic.ics','','url');u.className='bdWide';const connect=()=>bdPost('/api/personal',{action:'ics',url:u.value.trim()}).then(redraw).catch(e=>st.textContent=e.message);
    const paste=bdBtn('Paste and connect',async()=>{try{u.value=(await navigator.clipboard.readText()).trim()}catch{st.textContent='Your browser blocked reading the clipboard: click the box, press Ctrl+V, then Connect.';u.focus();return}connect()},'prim');
    const row=mk('div','owActs');row.append(go,paste);c.append(row,mk('p','small','Or paste it yourself:'),u,bdBtn('Connect',connect),st,
      mk('p','small','No “Secret address” on that page? School accounts (like UCI’s) often turn it off: use the personal Google account your daily Claude task writes to.'));host.append(c);return}
  const top=mk('div','owActs');top.append(bdBtn('Refresh',()=>bdGet('/api/personal?refresh=1').then(redraw).catch(e=>st.textContent=e.message),'small'),bdBtn('Disconnect',()=>{if(confirm('Remove the saved calendar address from this computer?'))bdPost('/api/personal',{action:'ics',url:''}).then(redraw)},'small'),st);host.append(top);
  if(d.calendar.error)host.append(mk('p','owWarn',d.calendar.error));
  const ev=d.calendar.events||[],due=ev.filter(e=>e.kind==='exam'||e.kind==='deadline');
  host.append(mk('h2',null,'Exams and deadlines · next 45 days'));if(!due.length)host.append(mk('p','small','None found. Titles with words like exam, midterm, quiz, due or assignment show up here.'));
  else{const ul=mk('ul','bdDueList');due.forEach(e=>{const li=mk('li','bdDue '+e.kind),txt=mk('div','bdDueText');txt.append(mk('p',null,e.title),mk('span','small',bdFmtDay(e.day)+(e.allDay?'':' · '+new Date(e.start).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}))+(e.location?' · '+e.location:'')));
    li.append(mk('span','bdKind',e.kind==='exam'?'EXAM':'DUE'),txt);ul.append(li)});host.append(ul)}
  host.append(mk('h2',null,'Next 14 days'));const end=new Date();end.setDate(end.getDate()+14);const by={};ev.filter(e=>new Date(e.start)<end).forEach(e=>(by[e.day]=by[e.day]||[]).push(e));
  const days=Object.keys(by).sort();if(!days.length)host.append(mk('p','small','Nothing on the calendar.'));days.forEach(k=>{const g=mk('div','bdCalDay');g.append(mk('b',null,bdFmtDay(k)));by[k].forEach(e=>{const r=mk('div','bdEv '+e.kind);r.append(mk('span',null,e.allDay?'All day':new Date(e.start).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})),mk('p',null,e.title+(e.location?' · '+e.location:'')));g.append(r)});host.append(g)});
  host.append(mk('p','small','Read from Google Calendar'+(d.calendar.fetchedAt?' at '+new Date(d.calendar.fetchedAt).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):'')+'. Change events in Google Calendar; this view only reads.'))}
function psGoals(host,d,redraw){const st=mk('p','small'),act=b=>bdPost('/api/personal',b).then(redraw).catch(e=>st.textContent=e.message);
  const f=mk('div','owCard bdForm'),text=bdInput('A goal: run 3 times a week, finish the portfolio, read 20 pages…'),area=mk('select'),per=bdInput('',null,'number'),by=bdInput('',null,'date');d.areas.forEach(a=>{const o=mk('option',null,a);area.append(o)});per.min=1;per.max=21;per.placeholder='—';
  f.append(mk('h2',null,'Add a goal'),bdField('Goal',text),bdField('Area',area),bdField('Times a week (optional)',per),bdField('By (optional)',by),bdBtn('Add goal',()=>act({action:'goal-add',text:text.value,area:area.value,perWeek:per.value,by:by.value}),'prim'),st);host.append(f);
  for(const a of d.areas){const gs=d.goals.filter(g=>g.area===a);if(!gs.length)continue;const sec=mk('section','owGroup');sec.append(mk('h4',null,a));
    gs.forEach(g=>{const c=mk('div','bdGoalCard'+(g.done?' done':''));const top=mk('div','bdGoalTop');top.append(mk('b',null,g.text),mk('span','small',(g.perWeek?g.thisWeek+' / '+g.perWeek+' this week':'')+(g.by?' · by '+bdFmtDay(g.by):'')));c.append(top);
      if(g.perWeek){const bar=mk('div','bdBar'),i=mk('i');i.style.width=Math.min(100,Math.round(g.thisWeek/g.perWeek*100))+'%';bar.append(i);c.append(bar)}
      const a2=mk('div','owActs');if(g.perWeek)a2.append(bdBtn('Did it today',()=>act({action:'goal-log',id:g.id}),'small prim'),bdBtn('Undo today',()=>act({action:'goal-unlog',id:g.id}),'small'));
      a2.append(bdBtn(g.done?'Not done':'Done',()=>act({action:'goal-done',id:g.id}),'small'),bdBtn('Remove',()=>{if(confirm('Remove this goal?'))act({action:'goal-remove',id:g.id})},'small'));c.append(a2);sec.append(c)});host.append(sec)}
  if(!d.goals.length)host.append(mk('p','small','No goals yet. Add one above: school, health, career, money, life.'))}
/* Career: saved resume → paste a job description → ATS match → Claude writes the cover letter and tailored resume */
function psCareer(host,d,redraw){const segs=mk('div','segs flat');[['tailor','Tailor for a role'],['apps','Applications'],['outreach','Outreach'],['resume','My resume']].forEach(([k,n])=>{const b=bdBtn(n,()=>{bdCareerTab=k;redraw()});b.setAttribute('aria-pressed',String(k===bdCareerTab));segs.append(b)});
  host.append(segs);const box=mk('div','bdCareer');host.append(box);({tailor:psTailor,apps:psApps,outreach:psOutreach,resume:psResume}[bdCareerTab]||psTailor)(box,d,redraw)}
function psResume(box,d,redraw){const st=mk('p','small'),t=bdArea('Paste your resume as plain text (copy it from your PDF or Google Doc).',d.career.resume?d.career.resume.text:'',18);
  box.append(mk('h2',null,'Your saved resume'),mk('p',null,'Save it once. Every role you tailor for starts from this. Keep it true and complete: Claude only rewords and reorders what is here.'),t,bdBtn('Save resume',()=>bdPost('/api/personal',{action:'resume',text:t.value}).then(()=>{st.textContent='Saved.';redraw()}).catch(e=>st.textContent=e.message),'prim'),st);
  if(d.career.resume)box.append(mk('p','small','Saved '+new Date(d.career.resume.updatedAt).toLocaleString()+' · '+d.career.resume.text.split(/\s+/).length+' words'))}
function psTailor(box,d,redraw){if(!d.career.resume){const c=mk('div','owSoon');c.append(mk('h3',null,'First, save your resume'),mk('p',null,'Paste it once under “My resume”. After that you only paste job descriptions.'),bdBtn('Add my resume',()=>{bdCareerTab='resume';redraw()},'prim'));box.append(c);return}
  const st=mk('p','small'),co=bdInput('Company'),ro=bdInput('Role title'),url=bdInput('Job link (optional)','','url'),jd=bdArea('Paste the whole job description here.','',10);
  box.append(mk('h2',null,'Tailor for a role'),mk('p',null,'Paste the posting. AgentCity reads it, shows which keywords an ATS will look for, and gives you one prompt for Claude that writes the cover letter and a tailored resume from your saved resume.'),
    bdField('Company',co),bdField('Role',ro),bdField('Link',url),bdField('Job description',jd),bdBtn('Read it',()=>bdPost('/api/personal',{action:'app-add',company:co.value,role:ro.value,url:url.value,jd:jd.value}).then(r=>{bdOpenApp=r.career.applications[0].id;bdCareerTab='apps';redraw()}).catch(e=>st.textContent=e.message),'prim'),st)}
let bdOpenApp=null;
const PS_APP={drafting:'Drafting',applied:'Applied',interviewing:'Interviewing',offer:'Offer',rejected:'Rejected',withdrawn:'Withdrawn'};
function psApps(box,d,redraw){const apps=d.career.applications;if(!apps.length){box.append(mk('p','small','No applications yet. Start with “Tailor for a role”.'));return}
  const open=apps.find(a=>a.id===bdOpenApp);if(open){psApp(box,open,d,redraw);return}
  box.append(mk('h2',null,'Applications'));const ul=mk('ul','owList');apps.forEach(a=>{const li=mk('li');li.append(mk('span','owBadge'+(a.status==='offer'||a.status==='interviewing'?' done':a.status==='drafting'?' you':''),PS_APP[a.status]),mk('p',null,a.role+' · '+a.company),
    bdBtn('Open',()=>{bdOpenApp=a.id;redraw()},'small'),mk('span','small','ATS match '+(a.ats.score??'–')+'%'+(a.atsTailored?' → tailored '+a.atsTailored.score+'%':'')+(a.appliedOn?' · applied '+bdFmtDay(a.appliedOn):'')));ul.append(li)});box.append(ul)}
function psApp(box,a,d,redraw){const st=mk('p','small'),act=b=>bdPost('/api/personal',{id:a.id,...b}).then(redraw).catch(e=>st.textContent=e.message);
  box.append(bdBtn('← All applications',()=>{bdOpenApp=null;redraw()},'small'),mk('h2',null,a.role+' · '+a.company));
  const sel=mk('select');d.career.appStatuses.forEach(s=>{const o=mk('option',null,PS_APP[s]);o.value=s;if(s===a.status)o.selected=true;sel.append(o)});sel.onchange=()=>act({action:'app-status',status:sel.value});
  const row=mk('div','owActs');row.append(bdField('Status',sel));if(a.url){const l=mk('a','bdLinkBtn','Open posting');l.href=a.url;l.target='_blank';l.rel='noopener';row.append(l)}row.append(bdBtn('Delete',()=>{if(confirm('Delete this application?')){bdOpenApp=null;act({action:'app-remove'})}},'small'));box.append(row);
  const ats=mk('div','owCard');ats.append(mk('h3',null,'ATS keyword match · your saved resume: '+(a.ats.score??'–')+'%'+(a.atsTailored?' · tailored resume: '+a.atsTailored.score+'%':'')));
  const kw=(label,list,cls)=>{if(!list.length)return;const w=mk('div','bdKw');w.append(mk('span','small',label));list.forEach(k=>w.append(mk('span','bdTag '+cls,k)));ats.append(w)};
  kw('In your resume',a.ats.found,'ok');kw('Missing (add only if true)',(a.atsTailored||a.ats).missing,'miss');ats.append(mk('p','small','ATS systems match the posting’s exact words. Never add a skill you do not have.'));box.append(ats);
  const gen=mk('div','owCard');const paste=bdArea('Paste Claude’s whole reply here (with the === COVER LETTER === and === RESUME === lines).','',6);
  gen.append(mk('h3',null,a.coverLetter||a.resume?'Write it again':'Write the cover letter and resume'),mk('p',null,'1. Copy the prompt. 2. Paste it into Claude (or ChatGPT). 3. Paste the reply back here.'),bdBtn('Copy the prompt',()=>bdCopy(a.prompt,st),'prim'),paste,bdBtn('Save the reply',()=>act({action:'app-result',text:paste.value}),'small'),st);box.append(gen);
  const doc=(title,key,txt)=>{if(!txt)return;const c=mk('div','owCard'),t=bdArea('',txt,12),s2=mk('p','small');c.append(mk('h3',null,title),t,(()=>{const r=mk('div','owActs');r.append(bdBtn('Save edits',()=>bdPost('/api/personal',{action:'app-edit',id:a.id,[key]:t.value}).then(()=>s2.textContent='Saved.'),'small'),bdBtn('Copy',()=>bdCopy(t.value,s2),'small'),bdBtn('Print or save as PDF',()=>bdPrint(title+' · '+a.company,t.value),'small'));return r})(),s2);box.append(c)};
  doc('Cover letter','coverLetter',a.coverLetter);doc('Tailored resume','resume',a.resume);if(a.gaps&&!/^none\.?$/i.test(a.gaps))box.append(mk('p','owWarn','Gaps Claude did not add (true to your resume): '+a.gaps));
  const det=mk('details','bdDet');det.append(mk('summary',null,'Job description'),mk('pre','bdPre',a.jd));box.append(det)}
function bdPrint(title,text){const w=open('','_blank');if(!w){alert('Allow pop-ups to print.');return}const d=w.document;d.title=title;const s=d.createElement('style');s.textContent='body{font:11pt/1.45 Arial,Helvetica,sans-serif;color:#000;max-width:7.2in;margin:.5in auto;white-space:pre-wrap}@page{margin:.5in}';d.head.append(s);d.body.textContent=text;setTimeout(()=>w.print(),200)}
function psOutreach(box,d,redraw){const st=mk('p','small'),act=b=>bdPost('/api/personal',b).then(redraw).catch(e=>st.textContent=e.message);
  const f=mk('div','owCard bdForm'),n=bdInput('Name'),c=bdInput('Company'),ro=bdInput('Their role'),u=bdInput('LinkedIn or profile link','','url');
  f.append(mk('h2',null,'Outreach'),mk('p','small','One list, so nobody gets messaged twice. Messages are written and sent by you.'),bdField('Name',n),bdField('Company',c),bdField('Role',ro),bdField('Link',u),bdBtn('Add contact',()=>act({action:'contact-add',name:n.value,company:c.value,role:ro.value,url:u.value}),'prim'),st);box.append(f);
  const ul=mk('ul','owList');d.career.contacts.forEach(x=>{const li=mk('li'),sel=mk('select');d.career.contactStatuses.forEach(s=>{const o=mk('option',null,s);if(s===x.status)o.selected=true;sel.append(o)});sel.setAttribute('aria-label','Status for '+x.name);sel.onchange=()=>act({action:'contact-status',id:x.id,status:sel.value});
    const name=x.url?(()=>{const a=mk('a',null,x.name);a.href=x.url;a.target='_blank';a.rel='noopener';return a})():mk('span',null,x.name);const p=mk('p');p.append(name,document.createTextNode(' · '+[x.role,x.company].filter(Boolean).join(', ')));
    li.append(mk('span','owBadge'+(x.status==='replied'||x.status==='call booked'?' done':x.status==='to contact'?' you':''),x.status),p,sel);if(x.note)li.append(mk('span','small',x.note));ul.append(li)});box.append(ul)}
