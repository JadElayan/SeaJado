'use strict';
/* ---------- THE AGENCY ENGINE ----------
   One pure function decides, from real files and saved records only, where every post is, what each desk has to do next,
   who is waiting on whom, and what the ChatGPT worker should do on its next run.
   The same code runs in the browser (office lines, desks, Today board) and in the local server (GET /api/agency, `worker-job tasks`).
   It never invents activity: a stage is "done" only when its file or record exists. */
const AGENCY_STAGES=[
  {key:'facts',agent:'liam',label:'Product facts'},
  {key:'research',agent:'kian',label:'Research'},
  {key:'brief',agent:'bilal',label:'Brief'},
  {key:'brand',agent:'stony',label:'Brand check'},
  {key:'slides',agent:'james',label:'Slides'},
  {key:'approval',agent:'owner',label:'Your approval'},
  {key:'publish',agent:'sam',label:'Posting'},
  {key:'results',agent:'marcus',label:'Results'}];
const AGENCY_EDGES=[
  ['liam','bilal','facts','Verified product facts'],
  ['kian','bilal','research','Cited research'],
  ['bilal','stony','brief','Brief for the brand check'],
  ['stony','james','brand','Brand-checked brief'],
  ['james','owner','slides','Finished slides for your review'],
  ['owner','sam','approval','Approved revision'],
  ['sam','marcus','publish','Published post'],
  ['marcus','bilal','results','Results for the next brief']];
const AGENCY_NAMES={liam:'Liam',kian:'Kian',bilal:'Bilal',stony:'Stony',james:'James',owner:'You',sam:'Sam',marcus:'Marcus',augustine:'Augustine',kaylee:'Kaylee'};
const AGENCY_LOCKED=['queued','publishing','scheduled','published','uncertain'];
/* From docs/brand/asset-manifest.json: shots that are (near-)copies of another. Two of them in one post look like a repeated frame. */
const AGENCY_DUPLICATES={11:10,15:14,18:17,19:14,26:25,27:24};
const AGENCY_BANNED_ASSETS={6:'stylised pour image (not a product fact)',7:'TikTok screenshot',8:'TikTok screenshot'};
const AGENCY_CLAIMS=[
  [/\d+\s?%\s?off|discount|on sale\b|\bsale\b(?! ?price)|coupon|promo code/i,'a discount'],[/palestine|gaza/i,'a donation recipient'],[/molly tea/i,'a third-party scent comparison'],
  [/\bheal|anxiety|stress relief|sleep better|therap|non-?toxic|clean[- ]burning|chemical[- ]free/i,'a health or safety claim'],
  [/best[- ]sell|sold out|#1\b|award/i,'a popularity claim'],[/\breviews?\b|customers? (say|love)|5[- ]star/i,'a customer review'],
  [/hand[- ]?poured|handmade|hand[- ]made|small[- ]batch/i,'a manufacturing claim']];

/* Phrases that read as filler. A post that leans on them says nothing specific about this candle. */
const AGENCY_SLOP=/elevate your|cozy vibes|vibes\b|perfect for (any|every)|indulge|transform your|self[- ]care|treat yourself|must[- ]have|game[- ]?changer|level up|obsessed|you need this|trust me|luxur(y|ious)|unforgettable|experience the|sanctuary|ambiance|aesthetic af|run don.?t walk|link in bio/i;
/* Stony's checklist. Automatic rules taken from docs/brand/BRAND_GUIDE_V1.md. Passing it is not a human sign-off. */
function brandLint(brief,products,decisions){
  const issues=[],notes=[],slides=Array.isArray(brief.slides)?brief.slides:[],prods=(products&&products.products)||[];
  const text=[brief.title,brief.caption,...slides.map(s=>[s.k,s.t,s.s].filter(Boolean).join(' '))].filter(Boolean).join(' \n ');
  if(brief.kind!=='photo'){issues.push('Old AI-picture concept. The brand guide asks for real product photographs first; rewrite it as a photo brief.');return{pass:false,issues,notes}}
  if(slides.length<3||slides.length>4)issues.push('Use three or four frames (this has '+slides.length+').');
  slides.forEach(s=>{
    if(!/^photo-\d+-[a-z0-9-]+\.jpg$/.test(s.photo||''))issues.push('Slide '+s.n+' has no staged product photograph.');
    if(AGENCY_BANNED_ASSETS[s.asset])issues.push('Slide '+s.n+' uses asset '+s.asset+': '+AGENCY_BANNED_ASSETS[s.asset]+'.');
    const words=String(s.t||'').trim().split(/\s+/).filter(Boolean).length;
    if(words>12)issues.push('Slide '+s.n+' has '+words+' words. Keep one short thought per slide (12 words or fewer).');
    if(s.s&&String(s.s).length>90)issues.push('Slide '+s.n+' has a long second line.');
    const m=/([A-Z][A-Za-z ]+(?: · [A-Z][A-Za-z ]+){2,})/.exec(String(s.t||''));
    if(m){const got=m[1].split(' · ').map(x=>x.trim().toLowerCase()).join('|'),ok=prods.some(p=>(brief.products||[]).includes(p.no)&&p.notes.map(x=>x.toLowerCase()).join('|')===got);
      if(!ok)issues.push('Slide '+s.n+' fragrance notes do not match the verified catalog for this candle.');else notes.push('Slide '+s.n+' fragrance notes match the live product page.')}});
  /* worth posting: a real hook, something specific, no filler, a test that can be measured */
  const hook=String((slides[0]||{}).t||'').trim(),hw=hook.split(/\s+/).filter(Boolean).length;
  if(!hook)issues.push('Slide 1 has no line. The first frame needs one short, specific line.');else if(hw>10)issues.push('The slide 1 line has '+hw+' words. Keep the hook to 10 words or fewer.');
  const slop=AGENCY_SLOP.exec(text);if(slop)issues.push('Filler phrase “'+slop[0]+'”. Say something specific to this candle instead.');
  const photos=slides.map(s=>s.photo).filter(Boolean);if(new Set(photos).size!==photos.length)issues.push('The same photograph is used on two slides. Every frame needs its own picture.');
  const shots=slides.map(s=>AGENCY_DUPLICATES[s.asset]||s.asset);if(new Set(shots).size!==shots.length)issues.push('Two slides use near-identical shots (asset manifest). Viewers see a repeated frame; pick a different angle.');
  const named=prods.filter(p=>(brief.products||[]).includes(p.no));if(named.length&&!named.some(p=>text.toLowerCase().includes(p.name.toLowerCase())||p.name.split(' & ').every(w=>text.toLowerCase().includes(w.toLowerCase()))))issues.push('The post never names the candle it shows.');
  const cap=String(brief.caption||''),tags=(cap.match(/#[A-Za-z0-9_]+/g)||[]).length;
  if(cap.length<40)issues.push('The caption is too short to say what this is.');if(cap.length>400)issues.push('The caption is over 400 characters. Cut it.');
  if(tags<3||tags>5)issues.push('Use three to five hashtags (this has '+tags+').');
  if(!/meiyacandlestudio\.com/i.test(cap))issues.push('The caption does not give the website.');
  if(!slides.some(s=>s.cta))issues.push('No frame points to the website.');
  if(String(brief.hypothesis||'').length<30)issues.push('No test idea. Say what this post is trying to learn.');
  if(String(brief.measurement||'').length<30)issues.push('No measurement plan. Say which numbers decide whether it worked.');
  if(!(brief.research||[]).length||!(brief.research||[]).every(r=>/^https:\/\//.test(r.url||'')&&r.observed&&r.decision))issues.push('Every research source needs a link, what was seen and what was decided from it.');
  for(const [re,what] of AGENCY_CLAIMS){const m=re.exec(text);if(m)issues.push('Mentions '+what+' (“'+m[0]+'”). Not verified, so it cannot be used yet.')}
  /* offers and prices: only what the owner confirmed and the store shows */
  const off=(products&&products.offers)||{},allowed=new Set(prods.map(p=>Number(p.price)));if(off.freeShipping&&off.freeShipping.live)allowed.add(off.freeShipping.threshold);if(off.bundle&&off.bundle.live)allowed.add(off.bundle.price);
  for(const m of text.matchAll(/\$\s?(\d+(?:\.\d{1,2})?)/g))if(!allowed.has(Number(m[1])))issues.push('Mentions the price “'+m[0]+'”, which is not a current price or confirmed offer.');
  if(/free shipping/i.test(text)&&!(off.freeShipping&&off.freeShipping.live))issues.push('Mentions free shipping, which is not confirmed.');
  if(/\bbundle\b/i.test(text)&&!(off.bundle&&off.bundle.live))issues.push('Mentions a bundle, which is not confirmed.');
  if(/donat|charit|give back|\bprofits?\b/i.test(text)){const d=off.donation;
    if(!(d&&d.live))issues.push('Mentions the donation, which is not confirmed.');
    else if(/of (every |each |all )?(sales?|purchases?|orders?)\b/i.test(text)||!/10% of profits/i.test(text))issues.push('Donation wording must be exactly “10% of profits” (owner confirmed profits, not sales).')}
  for(const no of brief.products||[]){if(!prods.some(p=>p.no===no))issues.push('Candle No.'+no+' is not in the verified catalog.')}
  if(!(brief.products||[]).length)issues.push('The brief does not say which candle it shows.');
  if(brief.aiDisclosure!==false)issues.push('Photo briefs must be marked as not AI-generated (aiDisclosure: false).');
  if(!brief.facts||!brief.facts.checkedOn)issues.push('Liam has not recorded when the product facts were checked.');
  if(!issues.length)notes.push('Real photographs only, '+slides.length+' frames, no unverified claims.');
  return{pass:!issues.length,issues,notes}}

function agencyState(input){
  const briefs=input.briefs||[],files=input.files||null,campaigns=input.campaigns||[],jobs=input.imageJobs||[],branding=input.branding||{},tools=input.tools||{},products=input.products||{},
    decisions=((input.decisions||{}).decisions||[]).filter(d=>d.status==='open'),tracked=input.tracked||null,now=input.now?new Date(input.now):new Date();
  const days=d=>d?Math.floor((now-new Date(d+'T00:00:00Z'))/864e5):null;
  const posts=[],tasks=[];
  const stageOf=(key,state,text,by)=>({key,agent:AGENCY_STAGES.find(s=>s.key===key).agent,label:AGENCY_STAGES.find(s=>s.key===key).label,state,text,by:by||null});
  const fromCampaign=(c,st)=>{ /* stages 6-8 from the saved campaign record */
    if(!c){st.push(stageOf('approval','waiting','Not on your desk yet.'),stageOf('publish','waiting',''),stageOf('results','waiting',''));return}
    if(c.status==='review')st.push(stageOf('approval','active','Waiting for you to approve or send back (revision '+c.revision+').','you'));
    else if(c.status==='rework')st.push(stageOf('approval','done','You sent it back.'));
    else st.push(stageOf('approval','done','You approved revision '+c.revision+'.'));
    if(c.status==='queued')st.push(stageOf('publish','active','Approved. Waiting for the ChatGPT worker to send it to Metricool.','worker'));
    else if(c.status==='publishing')st.push(stageOf('publish','active','The worker has claimed it. No confirmation yet.','worker'));
    else if(c.status==='scheduled')st.push(stageOf('publish','active','Scheduled in Metricool. Not published until a TikTok link is recorded.','worker'));
    else if(c.status==='uncertain')st.push(stageOf('publish','blocked','The result is unknown. Check Metricool before anything is retried.','you'));
    else if(c.status==='published')st.push(stageOf('publish','done','Published'+(c.url?': '+c.url:'')+'.'));
    else st.push(stageOf('publish','waiting',''));
    if(c.status==='published'){const has=tracked?tracked.includes(c.url)||tracked.includes(c.id):null;
      st.push(has===true?stageOf('results','done','Logged in the tracker.'):stageOf('results','active',has===null?'Read the numbers from Metricool 24-48 hours after posting.':'Published but not in the tracker yet.','worker'))}
    else st.push(stageOf('results','waiting',''))};

  for(const b of briefs){
    const c=campaigns.find(x=>x.id===b.id),f=files?files[b.id]:null,lint=brandLint(b,products,input.decisions),st=[],photo=b.kind==='photo';
    const age=days(b.facts&&b.facts.checkedOn);
    st.push(b.facts&&b.facts.checkedOn?stageOf('facts','done','Checked against the store on '+b.facts.checkedOn+'.'):stageOf('facts','active','Check name, notes and status on the live product page.','worker'));
    st.push((b.research||[]).length?stageOf('research','done',b.research.length+' cited sources.'):stageOf('research','active','Needs at least one cited source.','claude'));
    st.push(b.caption&&(b.slides||[]).length?stageOf('brief','done',b.slides.length+' frames and a caption.'):stageOf('brief','active','Write the frames and caption.','claude'));
    st.push(lint.pass?stageOf('brand','done','Passes Stony’s checklist. Your approval is still the human check.'):stageOf('brand','blocked',lint.issues[0],'claude'));
    if(c&&c.status!=='rework')st.push(stageOf('slides','done','Slides sent to your desk.'));
    else if(c&&c.status==='rework')st.push(stageOf('slides','active','You asked for changes: “'+String(c.feedback||'').slice(0,140)+'”. Edit the brief, then send a new revision.','claude'));
    else if(!files)st.push(stageOf('slides','unknown','Open the app through the local server to see which files exist.'));
    else if(!f)st.push(stageOf('slides','unknown','The server does not list this brief yet.'));
    else if(photo){
      if(!f.bg.every(Boolean))st.push(stageOf('slides','blocked','A staged photograph is missing from media/.','claude'));
      else st.push(stageOf('slides','active',f.finals.every(Boolean)?'Slides are built. Send them to your review.':'Photographs are ready. One click builds the slides and sends them to your review.','you'))}
    else{const j=[...jobs].reverse().find(x=>x.briefId===b.id);
      if(f.bg.every(Boolean))st.push(stageOf('slides','active','Pictures exist. Check every label, then build the slides.','you'));
      else st.push(stageOf('slides',branding.generationReady===true?'active':'blocked',branding.generationReady===true?(j?'Image request '+j.state+'.':'Waiting for an image request.'):'Picture generation is on hold (brand guide v1).','worker'))}
    fromCampaign(c&&c.status==='rework'?null:c,st);
    /* everything after the first unfinished stage is simply "not reached" */
    let hit=false;for(const s of st){if(hit&&s.state!=='done')s.state='waiting';if(!hit&&s.state!=='done')hit=true}
    const cur=st.find(s=>s.state!=='done')||null;
    posts.push({id:b.id,title:b.title,kind:photo?'photo':'concept',day:b.day||0,products:b.products||[],lint,stages:st,current:cur?cur.key:null,holder:cur?cur.agent:null,state:cur?cur.state:'done',campaignStatus:c?c.status:null,revision:c?c.revision:null,facts:age})}
  for(const c of campaigns){if(briefs.some(b=>b.id===c.id))continue; /* saved campaigns whose brief is archived or was imported directly */
    const st=['facts','research','brief','brand','slides'].map(k=>stageOf(k,'done','Imported with the finished campaign.'));
    if(c.status==='rework'){st[4]=stageOf('slides','active','You asked for changes: “'+String(c.feedback||'').slice(0,140)+'”.','worker');st.push(stageOf('approval','waiting',''),stageOf('publish','waiting',''),stageOf('results','waiting',''))}else fromCampaign(c,st);
    let hit=false;for(const s of st){if(hit&&s.state!=='done')s.state='waiting';if(!hit&&s.state!=='done')hit=true}
    const cur=st.find(s=>s.state!=='done')||null;
    posts.push({id:c.id,title:c.title,kind:'imported',day:0,products:[],lint:null,stages:st,current:cur?cur.key:null,holder:cur?cur.agent:null,state:cur?cur.state:'done',campaignStatus:c.status,revision:c.revision,facts:null})}
  posts.sort((a,b)=>a.day-b.day||a.id.localeCompare(b.id));

  /* ---- tasks: one per post at its current stage, plus standing duties ---- */
  const add=t=>tasks.push(t);
  for(const p of posts){const s=p.stages.find(x=>x.key===p.current);if(!s||s.state==='unknown')continue;
    const t={id:p.id+':'+s.key,agent:s.agent,by:s.by||'worker',post:p.id,title:p.title,stage:s.key,state:s.state,text:s.text};
    if(s.key==='slides'&&s.by==='you')t.action={type:'submit',id:p.id,label:'Build slides and send to my review'};
    if(s.key==='approval')t.action={type:'review',id:p.id,label:'Open and review'};
    if(s.key==='publish'&&p.campaignStatus==='queued')t.command='node tools/worker-job.mjs claim '+p.id+' '+p.revision;
    if(s.key==='publish'&&p.campaignStatus==='uncertain')t.action={type:'review',id:p.id,label:'Open the record'};
    add(t)}
  const catalogAge=days(products.checkedOn);
  if(catalogAge===null||catalogAge>14)add({id:'liam:recheck',agent:'liam',by:'worker',state:'active',text:catalogAge===null?'No verified catalog is saved. Read the live Shopify products and update src/data/products.json.':'The catalog was last checked '+catalogAge+' days ago. Recheck Shopify and update src/data/products.json.'});
  const sales=input.sales||null,salesAge=sales&&sales.checkedOn?days(sales.checkedOn):null;
  if(salesAge===null||salesAge>=7)add({id:'marcus:sales',agent:'marcus',by:'worker',stage:'results',state:'active',text:(salesAge===null?'No Shopify sales have been read yet.':'Shopify sales were last read '+salesAge+' days ago.')+' Read the last 14 days from Shopify (totals only, no customer details): sessions, orders and revenue grouped by utm_campaign, plus TikTok-referred sessions, orders and revenue per day. Also read each post\'s views, likes, comments, shares and saves from Metricool. Save it as JSON and run: node tools/worker-job.mjs sales <file>. Format: docs/AGENCY.md (Sales by post). Unknown numbers stay null.',command:'node tools/worker-job.mjs sales <file.json>'});
  const verified=(tools.posts||[]);
  if(tracked){const missing=verified.filter(v=>!tracked.includes(v.url)).length;if(missing)add({id:'marcus:log',agent:'marcus',by:'you',state:'active',text:missing+' verified TikTok '+(missing===1?'post is':'posts are')+' not in the tracker yet.',action:{type:'log-verified',label:'Add them to the tracker'}})}
  const inFlight=posts.filter(p=>p.campaignStatus!=='published').length;
  if(inFlight<3)add({id:'bilal:next',agent:'bilal',by:'claude',state:'active',text:'Only '+inFlight+' unpublished '+(inFlight===1?'post is':'posts are')+' in the pipeline. Write the next brief from Marcus’s results and Stony’s photo list.'});
  for(const d of decisions)add({id:'decision:'+d.id,agent:'owner',by:'you',state:'active',text:d.question,blocks:d.blocks,askedBy:d.askedBy});

  /* ---- handoffs: the lines in the office ---- */
  const idx=k=>AGENCY_STAGES.findIndex(s=>s.key===k);
  const handoffs=AGENCY_EDGES.map(([from,to,stage,what])=>{
    let passed=[],waiting=[],blocked=[];
    if(stage==='results'){if(verified.length)passed=verified.map(v=>v.url);if(sales)passed.push('sales:'+sales.checkedOn)}
    for(const p of posts){const i=idx(stage),s=p.stages[i],nxt=p.stages.find(x=>x.agent===to&&idx(x.key)>i);
      if(!s)continue;
      if(s.state==='done'){passed.push(p.id);if(nxt&&p.current===nxt.key){(nxt.state==='blocked'?blocked:waiting).push(p.id)}}}
    const state=blocked.length?'blocked':waiting.length?'pending':passed.length?'done':'idle';
    const label=what+': '+(state==='idle'?'nothing handed over yet':passed.length+' handed over'+(waiting.length?', '+waiting.length+' waiting on '+AGENCY_NAMES[to]:'')+(blocked.length?', '+blocked.length+' blocked at '+AGENCY_NAMES[to]:''));
    return{from,to,stage,what,state,passed:passed.length,waiting:waiting.length,blocked:blocked.length,label}});

  /* ---- each desk: what it holds now ---- */
  const agents={};
  for(const key of Object.keys(AGENCY_NAMES)){const mine=tasks.filter(t=>t.agent===key),blocked=mine.filter(t=>t.state==='blocked'),active=mine.filter(t=>t.state==='active');
    const inbox=handoffs.filter(h=>h.to===key),outbox=handoffs.filter(h=>h.from===key);
    let status=blocked.length?'blocked':active.length?(active.some(t=>t.by==='you')?'needs-you':'working'):'clear',now,next;
    if(key==='augustine'||key==='kaylee'){status='not-connected';now=key==='augustine'?'Drafts only. No email tool is connected, so nothing can be sent.':'Drafts only. No outreach or comment tool is connected, so nothing can be sent.';next='Connect a tool in ChatGPT, or keep using the drafts by hand.'}
    else if(mine.length){const t=blocked[0]||active[0];now=(t.title?'“'+t.title+'”: ':'')+t.text;next=mine.length>1?(mine.length-1)+' more in the queue.':'Nothing else queued.'}
    else{const done=posts.filter(p=>p.stages.some(s=>s.agent===key&&s.state==='done')).length;now=done?'Nothing waiting. '+done+' '+(done===1?'post has':'posts have')+' passed this desk.':'Nothing waiting.';next=key==='stony'&&branding.generationReady!==true?'AI picture generation stays on hold; real photographs do not need it.':'Waits for the next handoff.'}
    agents[key]={key,name:AGENCY_NAMES[key],status,now,next,tasks:mine,inbox,outbox}}

  /* ---- what the ChatGPT worker should do on its next run, in order ---- */
  const order={publish:0,results:1,facts:2,slides:3};
  const worker=tasks.filter(t=>t.by==='worker').sort((a,b)=>(order[a.stage]??9)-(order[b.stage]??9));
  const you=tasks.filter(t=>t.by==='you'),claude=tasks.filter(t=>t.by==='claude');
  const summary={waitingOnYou:you.length,worker:worker.length,claude:claude.length,blocked:tasks.filter(t=>t.state==='blocked').length,posts:posts.length,
    headline:you.length?you.length+' '+(you.length===1?'thing needs':'things need')+' you':worker.length?'Nothing needs you. The worker has '+worker.length+' '+(worker.length===1?'job':'jobs')+' for its next run.':'Nothing is waiting.'};
  return{generatedAt:now.toISOString(),filesKnown:!!files,stages:AGENCY_STAGES,posts,tasks,handoffs,agents,you,worker,claude,summary,
    hold:{generationReady:branding.generationReady===true,reason:branding.reason||''},sales:sales?{checkedOn:sales.checkedOn,age:salesAge,period:sales.period}:null,catalog:{checkedOn:products.checkedOn||null,age:catalogAge}}}

/* The message to paste into ChatGPT for an interactive run. Built from the same task list the scheduled worker reads. */
function workerPrompt(a){
  const L=['You are the shared San Fran Jado worker for Meiya Candle Studio. Work in the local project folder with the server running.',
    'First run: node tools/worker-job.mjs tasks   (it prints this same list from the live server; trust it over this message if they differ).','',
    'Jobs for this run, in order:'];
  if(!a.worker.length)L.push('  (none) Nothing is queued for you. Report that and stop.');
  a.worker.forEach((t,i)=>L.push('  '+(i+1)+'. ['+AGENCY_NAMES[t.agent]+'] '+(t.title?'“'+t.title+'”: ':'')+t.text+(t.command?'  Command: '+t.command:'')));
  L.push('','Rules: never approve a post, never publish anything that is not queued by the owner, never retry an uncertain result, never invent a number.',
    'Posts made from the owner’s real photographs need no AI label. Posts with AI pictures need disclosures.aiGenerated: true on the receipt.',
    'If a job cannot be done, say exactly why and leave it as it is. Finish by listing what you did with IDs and links.');
  return L.join('\n')}

if(typeof module==='object'&&module.exports)module.exports={agencyState,brandLint,workerPrompt,AGENCY_STAGES,AGENCY_EDGES,AGENCY_NAMES};

/* ---------- SALES BY POST (Marcus) ----------
   The worker reads Shopify once a week and imports totals only (no customer data):
   exact   = sessions/orders/revenue whose utm_campaign is the post id (the tagged link was used);
   estimate= orders Shopify credits to TikTok as referrer, on the day of a post or the next day, split evenly between posts live then.
   Exact and estimated numbers are never added together silently. */
const SALES_WINDOW_DAYS=2;
function attributeSales(sales,posts){
  const out={},empty=()=>({exact:{sessions:null,orders:null,revenue:null},estimate:{orders:0,revenue:0,sessions:0},days:[]});
  const list=(posts||[]).filter(p=>p&&p.key&&/^\d{4}-\d{2}-\d{2}/.test(p.date||''));list.forEach(p=>out[p.key]=empty());
  if(!sales)return{posts:out,unattributed:{orders:0,revenue:0,sessions:0},period:null};
  for(const r of sales.byCampaign||[]){const o=out[r.campaign]||(out[r.campaign]=empty());o.exact={sessions:r.sessions??null,orders:r.orders??null,revenue:r.revenue??null}}
  const dayN=d=>Math.floor(Date.parse(d.slice(0,10)+'T00:00:00Z')/864e5),un={orders:0,revenue:0,sessions:0};
  for(const d of sales.tiktokDaily||[]){const n=dayN(d.date),live=list.filter(p=>{const s=dayN(p.date);return n>=s&&n<s+SALES_WINDOW_DAYS});
    for(const k of ['orders','revenue','sessions']){const v=+d[k]||0;if(!v)continue;if(!live.length){un[k]+=v;continue}live.forEach(p=>{out[p.key].estimate[k]+=v/live.length})}
    live.forEach(p=>out[p.key].days.push(d.date))}
  for(const o of Object.values(out))for(const k of ['orders','revenue','sessions'])o.estimate[k]=Math.round(o.estimate[k]*100)/100;
  for(const k of Object.keys(un))un[k]=Math.round(un[k]*100)/100;
  return{posts:out,unattributed:un,period:sales.period||null,checkedOn:sales.checkedOn||null,method:sales.method||''}}
if(typeof module==='object'&&module.exports)module.exports.attributeSales=attributeSales;
