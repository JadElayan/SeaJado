// Unit tests for the agency engine (src/js/09-agency.js): the brand/quality gate and the "who does what next" state.
import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync,readdirSync} from 'node:fs';
const require=createRequire(import.meta.url);const {holidayPlan,agencyState,brandLint,workerPrompt,attributeSales,expandBriefs}=require('../src/js/09-agency.js');
const j=f=>JSON.parse(readFileSync(new URL('../'+f,import.meta.url)));
const products=j('src/data/products.json'),live=readdirSync(new URL('../briefs',import.meta.url)).filter(f=>f.endsWith('.json')).map(f=>j('briefs/'+f)),
 /* the brand-account posts were archived (owner: 2–3 posts at a time) but stay as test fixtures for the brand rules */
 briefs=expandBriefs([...live,j('briefs/archive/no04-product-card-v2.json'),j('briefs/archive/label-prints-v1.json')]);
const good=()=>structuredClone(briefs.find(b=>b.id==='no04-product-card-v2'));
test('every live brief passes the brand and quality gate',()=>{assert.ok(briefs.length>=2);for(const b of briefs){const l=brandLint(b,products);assert.ok(l.pass,b.id+': '+l.issues.join(' | '));}});
test('the gate catches slop, unverified claims and weak posts',()=>{
 const cases=[[b=>{b.slides[0].t='Elevate your cozy vibes with this candle tonight'},/Filler|10 words/],
  [b=>{b.caption+=' Now only $15'},/price/],[b=>{b.slides[1].t='10% of every sale is donated'},/10% of profits/],[b=>{b.caption+=' 20% off this week'},/discount/],
  [b=>{b.slides[2].t='Asian Plum · Green Tea · Sandalwood'},/notes do not match/],[b=>{b.slides[1].photo=b.slides[0].photo},/same photograph/],
  [b=>{b.slides[1].asset=b.slides[0].asset===12?12:b.slides[0].asset},/near-identical/],[b=>{b.slides[0].asset=7},/screenshot/],
  [b=>{b.caption='Nice candle meiyacandlestudio.com'},/hashtags|too short/],[b=>{b.slides.forEach(s=>delete s.cta)},/website/],
  [b=>{b.hypothesis=''},/test idea/],[b=>{b.slides=b.slides.slice(0,2)},/3 to 5 frames/],[b=>{b.aiDisclosure=false},/must carry the TikTok AI label/],
  [b=>{b.slides[0].t='Customers love it: 5-star reviews'},/review/],[b=>{b.kind='concept'},/Old AI-picture concept/]];
 for(const [mut,re] of cases){const b=good();mut(b);const l=brandLint(b,products);assert.equal(l.pass,false,String(re));assert.ok(l.issues.some(i=>re.test(i)),re+' not in '+l.issues.join(' | '));}});
const base=()=>({briefs,files:Object.fromEntries(briefs.map(b=>[b.id,{bg:b.slides.map(()=>true),finals:b.slides.map(()=>false)}])),campaigns:[],products,branding:{generationReady:false},tools:{posts:[]},decisions:{decisions:[]},tracked:[],now:'2026-11-17T12:00:00Z'});
test('a photo brief with its photos waits on the owner to send it to review',()=>{const a=agencyState(base());const p=a.posts.find(p=>p.id==='no04-product-card-v2');assert.equal(p.holder,'james');assert.equal(p.state,'active');assert.ok(a.you.some(t=>t.action&&t.action.type==='submit'&&t.post===p.id));
 const h=a.handoffs.find(h=>h.from==='stony'&&h.to==='james');assert.equal(h.state,'pending');});
test('a missing photograph blocks the post at James and turns the line red',()=>{const i=base();i.files['no04-product-card-v2'].bg[1]=false;const a=agencyState(i);assert.equal(a.posts.find(p=>p.id==='no04-product-card-v2').state,'blocked');assert.equal(a.handoffs.find(h=>h.to==='james').state,'blocked');});
test('a brief that fails the gate stops at Stony and goes to Claude to fix',()=>{const i=base();i.briefs=[...briefs.map(b=>structuredClone(b))];i.briefs[0].caption+=' 20% off today';const a=agencyState(i);const p=a.posts.find(p=>p.id===i.briefs[0].id);assert.equal(p.current,'brand');assert.equal(p.state,'blocked');assert.ok(a.claude.some(t=>t.post===p.id));});
test('campaign states move the post through you, Sam and Marcus; the worker gets only queued jobs',()=>{
 const run=(status,extra={})=>{const i=base();i.campaigns=[{id:'no04-product-card-v2',revision:2,status,title:'x',...extra}];return agencyState(i)};
 let a=run('review');assert.equal(a.posts[0].holder==='owner'||a.posts.some(p=>p.holder==='owner'),true);assert.equal(a.worker.filter(t=>t.stage==='publish').length,0);
 a=run('queued');const t=a.worker.find(t=>t.stage==='publish');assert.ok(t);assert.match(t.command,/claim no04-product-card-v2 2/);assert.match(workerPrompt(a),/claim no04-product-card-v2 2/);
 a=run('uncertain');assert.ok(a.you.some(t=>t.stage==='publish'&&t.state==='blocked'));assert.equal(a.worker.filter(t=>t.stage==='publish').length,0,'uncertain is never retried by the worker');
 a=run('published',{url:'https://www.tiktok.com/@matchastudy56/video/1'});assert.equal(a.posts.find(p=>p.id==='no04-product-card-v2').holder,'marcus');
 const i=base();i.tracked=['https://www.tiktok.com/@matchastudy56/video/1'];i.campaigns=[{id:'no04-product-card-v2',revision:2,status:'published',url:'https://www.tiktok.com/@matchastudy56/video/1'}];assert.equal(agencyState(i).posts.find(p=>p.id==='no04-product-card-v2').state,'done');
 a=run('rework',{feedback:'darker crop'});const p=a.posts.find(p=>p.id==='no04-product-card-v2');assert.equal(p.current,'slides');assert.ok(a.claude.some(t=>/darker crop/.test(t.text)));});
test('standing duties: stale catalog, untracked verified posts, open decisions, thin pipeline',()=>{const i=base();i.briefs=[briefs.find(b=>b.id==='no04-product-card-v2')];i.products={...products,checkedOn:'2026-10-01'};i.tools={posts:[{url:'https://www.tiktok.com/@m/video/9',views:1}]};i.decisions={decisions:[{id:'d',question:'Q?',status:'open'}]};
 const a=agencyState(i);assert.ok(a.worker.some(t=>t.id==='liam:recheck'));assert.ok(a.you.some(t=>t.id==='marcus:log'));assert.ok(a.you.some(t=>t.id==='decision:d'));assert.ok(a.claude.some(t=>t.id==='bilal:next'));
 assert.equal(a.agents.kaylee.status,'not-connected');assert.ok(a.worker.some(t=>t.id==='augustine:thanks'),'thank-you drafting is a worker job');});
test('without file information the engine says it does not know instead of guessing',()=>{const i=base();i.files=null;const a=agencyState(i);assert.equal(a.filesKnown,false);for(const p of a.posts)assert.notEqual(p.stages.find(s=>s.key==='slides').state,'done');assert.ok(a.posts.every(p=>['unknown','later'].includes(p.stages.find(s=>s.key==='slides').state)));assert.ok(a.posts.filter(p=>!/-h[bcd]$/.test(p.id)).every(p=>p.stages.find(s=>s.key==='slides').state==='unknown'));});
test('confirmed offers pass; the same offers fail when not confirmed',()=>{
 const b=good();b.caption='No. 04, Asian Plum & Green Tea. Free shipping on orders over $40, or all four scents for $80. 10% of profits are donated. meiyacandlestudio.com #MeiyaCandleStudio #candletok #greentea';
 assert.ok(brandLint(b,products).pass,brandLint(b,products).issues.join(' | '));
 const none={...products,offers:{}};const l=brandLint(b,none);assert.equal(l.pass,false);for(const re of [/free shipping/,/donation/,/\$40/,/\$80/])assert.ok(l.issues.some(i=>re.test(i)),String(re));});
test('sales attribution keeps exact and estimated orders apart and splits overlapping days',()=>{
 const r=attributeSales({checkedOn:'2026-11-20',byCampaign:[{campaign:'a',sessions:10,orders:1,revenue:24.99}],tiktokDaily:[{date:'2026-11-17',orders:2,revenue:50,sessions:30},{date:'2026-11-18',orders:1,revenue:24.99,sessions:9},{date:'2026-11-25',orders:1,revenue:80,sessions:3}]},[{key:'a',date:'2026-11-17'},{key:'b',date:'2026-11-18'}]);
 assert.equal(r.posts.a.exact.orders,1);assert.equal(r.posts.b.exact.orders,null,'unknown stays null');
 assert.equal(r.posts.a.estimate.orders,2.5);assert.equal(r.posts.b.estimate.orders,0.5);assert.equal(r.unattributed.orders,1,'orders outside any post window are not credited');});
test('the worker gets a weekly Shopify sales job, and it disappears after a fresh import',()=>{const i=base();assert.ok(agencyState(i).worker.some(t=>t.id==='marcus:sales'));i.sales={checkedOn:'2026-11-16'};assert.ok(!agencyState(i).worker.some(t=>t.id==='marcus:sales'));i.sales={checkedOn:'2026-11-01'};assert.ok(agencyState(i).worker.some(t=>t.id==='marcus:sales'));});
test('after a post goes live you get one bio-link task; it clears once done',()=>{const i=base();i.campaigns=[{id:'no04-product-card-v2',revision:1,status:'published',url:'https://www.tiktok.com/@m/video/1',publishedAt:'2026-11-16T02:00:00Z',account:'@matchastudy56'}];
 let a=agencyState(i);const t=a.you.find(t=>t.id==='sam:bio');assert.ok(t);assert.match(t.action.link,/utm_campaign=no04-product-card-v2/);i.bioSet=['no04-product-card-v2'];assert.ok(!agencyState(i).you.some(t=>t.id==='sam:bio'));});
test('hook variants wait until the original has been live 3 days, then become normal work',()=>{const i=base();const a0=agencyState(i),v=a0.posts.find(p=>p.id==='no04-product-card-v2-hb');assert.ok(v);assert.equal(v.state,'later');assert.ok(!a0.tasks.some(t=>t.post===v.id));
 i.campaigns=[{id:'no04-product-card-v2',revision:1,status:'published',publishedAt:'2026-11-10T02:00:00Z'}];const a1=agencyState(i);assert.equal(a1.posts.find(p=>p.id==='no04-product-card-v2-hb').state,'active');});
test('new photos go to Stony; three reviewed unused shots of one scent become a job for Claude',()=>{const i=base();i.assets=[{id:90,needsReview:true}];assert.ok(agencyState(i).worker.some(t=>t.id==='stony:photos'));
 i.assets=[91,92,93].map(id=>({id,scent:'02',crop:'media/x.jpg',needsReview:false}));assert.ok(agencyState(i).claude.some(t=>t.id==='claude:photos-02'));});
test('weekly report is requested after a sales read newer than the last report',()=>{const i=base();i.sales={checkedOn:'2026-11-16'};i.lastReport='2026-11-10';assert.ok(agencyState(i).worker.some(t=>t.id==='marcus:report'));i.lastReport='2026-11-16';assert.ok(!agencyState(i).worker.some(t=>t.id==='marcus:report'));});
/* ---- model routing: the owner's rules, enforced ---- */
const {routeModel,deskModel,MODEL_TIERS,AGENCY_DESK_MODELS}=require('../src/js/09-agency.js');
const rank=k=>MODEL_TIERS[k].rank;
test('rule 1: nothing customers or followers see runs below Sonnet (the writing tier), and never on Haiku',()=>{
 for(const t of [{id:'augustine:thanks',by:'worker'},{id:'x:publish',by:'worker',stage:'publish'}])for(const everPosted of [true,false]){const m=routeModel(t,{everPosted}).model;
  assert.equal(m.audience,'public');assert.ok(rank(m.tier)>=rank('write'),t.id+' got '+m.tier);assert.ok(!/Haiku/.test(m.claude),t.id+' must never use Haiku');}
 for(const k of ['augustine','kaylee','james','sam'])assert.ok(rank(deskModel(k).tier)>=rank('write'),k);});
test('rule 2: deciding gets Opus (strongest ChatGPT reasoning model): briefs, photo review, first upload, anything blocked',()=>{
 const cases=[[{id:'bilal:next',by:'claude'},{}],[{id:'stony:photos',by:'worker'},{}],[{id:'p:publish',by:'worker',stage:'publish'},{everPosted:false}],[{id:'marcus:sales',by:'worker',state:'blocked'},{}],[{id:'liam:recheck',by:'worker',state:'blocked'},{}]];
 for(const [t,ctx] of cases){const m=routeModel(t,ctx).model;assert.equal(m.tier,'decide',t.id);assert.match(m.claude,/Opus 5\.5/);assert.match(m.chatgpt,/strongest reasoning/);assert.equal(m.effort,'high');}
 for(const k of ['bilal','kian','stony'])assert.equal(deskModel(k).tier,'decide',k);});
test('rule 3 and cheap paths: routine work stays cheap, your own tasks use no model, Fable only for building',()=>{
 assert.equal(routeModel({id:'liam:recheck',by:'worker'},{}).model.tier,'lookup');
 assert.equal(routeModel({id:'marcus:sales',by:'worker'},{}).model.tier,'checklist');
 assert.equal(routeModel({id:'p:publish',by:'worker',stage:'publish'},{everPosted:true}).model.tier,'write','after the first upload, posting is a checklist but still public, so the writing floor applies');
 assert.equal(routeModel({id:'decision:x',by:'you'},{}).model.tier,'none');
 for(const [k,v] of Object.entries(MODEL_TIERS))if(k!=='build')assert.ok(!/Fable/.test(v.claude),k+' must not use Fable');
 assert.ok(Object.keys(AGENCY_DESK_MODELS).length===10);});
test('every job in the live state carries a model, and a run uses the highest tier any of its jobs needs',()=>{
 const i=base();i.campaigns=[{id:'no04-product-card-v2',revision:1,status:'queued'}];i.assets=[{id:99,needsReview:true}];const a=agencyState(i);
 assert.ok(a.tasks.every(t=>t.model&&MODEL_TIERS[t.model.tier]));assert.equal(a.models.worker.tier,'decide');assert.match(workerPrompt(a),/Run this on: ChatGPT’s strongest reasoning model/);assert.match(workerPrompt(a),/Model: ChatGPT default model\./);
 const j=base();j.campaigns=[{id:'old',revision:1,status:'published',url:'https://www.tiktok.com/@m/video/2',publishedAt:'2026-11-01T00:00:00Z'}];j.sales={checkedOn:'2026-11-01'};j.lastReport='2026-11-01';j.emails={date:'2026-11-17',drafted:0};j.products={...products,checkedOn:'2026-11-17'};
 const b=agencyState(j);assert.ok(b.worker.length>0);assert.notEqual(b.models.worker.tier,'decide','a routine week does not burn the strongest model');});
/* ---- ideas from other AI marketing teams ---- */
const {replyCheck}=require('../src/js/09-agency.js');
test('audience listener and comment replier are weekly/daily worker jobs; top questions become a Claude brief job',()=>{const i=base();i.tools={posts:[{url:'https://www.tiktok.com/@m/video/1',date:'2026-10-17',views:2505}]};
 let a=agencyState(i);assert.ok(a.worker.some(t=>t.id==='kian:audience'));assert.ok(a.worker.some(t=>t.id==='kaylee:replies'&&t.model.tier==='write'&&t.model.audience==='public'));
 i.audience={checkedOn:'2026-11-16',questions:[{q:'What does No. 04 smell like?',count:12}]};i.replies={lastRun:'2026-11-17',drafts:[{id:'a',status:'pending'},{id:'b',status:'done'}]};a=agencyState(i);
 assert.ok(!a.worker.some(t=>t.id==='kian:audience'));assert.ok(a.claude.some(t=>t.id==='bilal:questions'&&/No\. 04 smell/.test(t.text)));assert.ok(a.you.some(t=>t.id==='kaylee:post-replies'&&/1 reply draft/.test(t.text)));assert.equal(a.morning.repliesWaiting,1);});
test('loop feeder: only with 2+ posts over 1,000 views; the winner is chosen by orders, then saves, per view; it clears once a brief builds on it',()=>{const i=base();
 const U=n=>'https://www.tiktok.com/@matchastudy56/video/'+n;i.results=[{post:'a',url:U(1),title:'A',views:5000,saves:50,orders:0},{post:'b',url:U(2),title:'B',views:2000,saves:10,orders:2},{post:'c',url:U(3),title:'C',views:400,saves:40,orders:5}];let a=agencyState(i);
 const t=a.claude.find(t=>t.id==='bilal:loop');assert.ok(t);assert.match(t.text,/“B”/);assert.equal(t.state,'later','waits while the desk already has 3 posts');
 {const j=structuredClone(i);j.results=[{post:'x',title:'Typed by hand',views:2496,saves:50},{post:'y',url:U(4),title:'Y',views:2505,saves:0},{post:'z',url:U(5),title:'Z',views:1200,saves:0}];assert.ok(!agencyState(j).claude.some(t=>t.id==='bilal:loop'),'an unverified row (no TikTok link) is never the winner, and nothing is a winner without saves or orders')}assert.equal(a.morning.worked.post,'b');
 i.results=[i.results[0]];a=agencyState(i);assert.ok(!a.claude.some(t=>t.id==='bilal:loop'));assert.equal(a.morning.worked,null);assert.match(a.morning.workedNote,/nothing can be compared/);
 i.results=[{post:'a',views:5000,saves:50},{post:'b',views:2000,saves:10,orders:2}];i.briefs=[...i.briefs,{...structuredClone(i.briefs[0]),id:'b-follow',basedOn:'b'}];assert.ok(!agencyState(i).claude.some(t=>t.id==='bilal:loop'));});
test('agency map keeps only what sells candles: no sales-call department, scrapped items say why',()=>{const a=agencyState(base());
 assert.deepEqual(a.departments.map(d=>d.name),['Research','Content','Publish','Community','The loop']);
 const all=a.departments.flatMap(d=>d.jobs.map(j=>j[0]));for(const no of ['Lead scorer','Call booker','CRM sync','Voiceover'])assert.ok(!all.some(j=>j.includes(no)),no);
 assert.ok(a.scrapped.some(([w])=>/Voiceover/.test(w)));assert.ok(a.scrapped.every(([,why])=>why.length>10));
 assert.ok(['Good morning.','Good afternoon.','Good evening.'].includes(a.morning.greeting));});
test('reply drafts get the same honesty checks as posts',()=>{assert.ok(replyCheck('No. 04 is plum and green tea with a soft vetiver base.',products).pass);
 for(const [bad,re] of [['Use code SAVE10 for 20% off!',/discount/],['It helps you sleep better',/health/],['10% of every sale is donated',/10% of profits/],['Only $15 today',/Price/],['See https://x.com',/links/],['Elevate your cozy vibes',/Filler/],['x'.repeat(160),/150/]]){const r=replyCheck(bad,products);assert.equal(r.pass,false,bad);assert.ok(r.issues.some(i=>re.test(i)),bad+' → '+r.issues.join(' | '))}
 assert.ok(replyCheck('Free shipping over $40, or all four for $80.',products).pass);});
test('in-app approval is the publishing authorization: the worker message says so, and still requires OWNER APPROVED for everything else',()=>{const i=base();i.campaigns=[{id:'no04-product-card-v2',revision:1,status:'queued'}];const a=agencyState(i),m=workerPrompt(a);
 assert.match(m,/approved in the app \(queued\) is authorized to publish at that exact revision/);assert.match(m,/no separate OWNER APPROVED line is needed/);assert.match(m,/Spending, price changes, new accounts and sending emails or messages still need OWNER APPROVED/);
 assert.match(a.worker.find(t=>t.stage==='publish').text,/authorizes publishing this exact version/);});
test('formats and accounts: creator posts are plain, personal and end with where to buy; brand posts stay on the brand account',()=>{
 const c=()=>structuredClone(briefs.find(b=>b.id==='green-tea-like-v1'));assert.ok(brandLint(c(),products).pass,brandLint(c(),products).issues.join(' | '));
 const cases=[[b=>{b.slides[0].t='Meiya No. 04 for your desk'},/reads as an ad/],[b=>{b.slides[0].t='Matcha gift ideas'},/sound like a person/],[b=>{b.slides[2].t='that is all';delete b.slides[2].s},/where to buy/],
  [b=>{b.slides=b.slides.slice(0,1)},/2 to 8 frames/],[b=>{b.format='scent-scene'},/belongs on @meiyacandlestudio/],[b=>{b.account='@someone'},/Unknown account/],[b=>{b.format='viral-hack'},/Choose a format/],
  [b=>{b.slides[0]={n:1,t:'if you like matcha',layout:'scene',ai:true,scene:'An iced matcha latte on a wooden table, soft daylight, calm and simple, plenty of space.'}},/AI-generated scene picture/],
  [b=>{b.slides.forEach(s=>{s.layout='note';delete s.photo})},/real photo of the candle/],
  [b=>{b.slides[1].layout='note'},/typed in TikTok/],[b=>{b.slides[1].t='this one smells exactly like the green tea you order'},/8 words or fewer/],
  [b=>{b.caption+=' #a #b #c'},/1 to 3 hashtags/],[b=>{b.slides[1].zoom=5},/zoom must be between 1 and 3/]];
 for(const [mut,re] of cases){const b=c();mut(b);const l=brandLint(b,products);assert.equal(l.pass,false,String(re));assert.ok(l.issues.some(i=>re.test(i)),re+' not in '+l.issues.join(' | '))}
 const brand=structuredClone(briefs.find(b=>b.id==='no04-product-card-v2'));assert.equal(brand.account,'@meiyacandlestudio');assert.ok(brandLint(brand,products).pass);});
test('Molly Tea is allowed for No.02 only (owner confirmed), never for another candle',()=>{
 assert.ok(brandLint(structuredClone(briefs.find(b=>b.id==='molly-tea-like-v1')),products).pass);
 const b=structuredClone(briefs.find(b=>b.id==='green-tea-like-v1'));b.caption=b.caption.replace('#greentea','#greentea like Molly Tea');const l=brandLint(b,products);assert.ok(l.issues.some(i=>/third-party scent comparison/.test(i)),l.issues.join(' | '));});
test('posts whose words are typed in TikTok are posted by the owner, never handed to the worker',()=>{const i=base();i.tools={posts:[],connectedAccounts:['@matchastudy56']};
 i.campaigns=[{id:'no04-product-card-v2',revision:1,status:'queued',account:'@meiyacandlestudio'},{id:'jasmine-gift-v1',revision:1,status:'queued',account:'@matchastudy56',textInApp:true},{id:'green-tea-like-v1',revision:1,status:'queued',account:'@matchastudy56'}];const a=agencyState(i);
 assert.ok(!a.worker.some(t=>t.post==='no04-product-card-v2'));assert.ok(!a.worker.some(t=>t.post==='jasmine-gift-v1'));assert.ok(a.worker.some(t=>t.post==='green-tea-like-v1'&&t.stage==='publish'),'a post with its words baked in can still go to the worker');
 const own=a.you.find(t=>t.post==='jasmine-gift-v1');assert.ok(own&&own.action&&own.action.type==='posted',JSON.stringify(own));
 const p=a.posts.find(p=>p.id==='no04-product-card-v2');assert.equal(p.state,'blocked');assert.match(p.stages.find(s=>s.key==='publish').text,/not connected to @meiyacandlestudio/);});
test('AI photos: a post using one must carry the AI label; the product card must show the live price',()=>{const c=()=>structuredClone(briefs.find(b=>b.id==='no04-product-card-v2'));assert.ok(brandLint(c(),products).pass,brandLint(c(),products).issues.join(' | '));
 let b=c();b.aiDisclosure=false;assert.ok(brandLint(b,products).issues.some(i=>/must carry the TikTok AI label/.test(i)));
 b=c();b.provenance='Studio photos.';assert.ok(brandLint(b,products).issues.some(i=>/which images are AI-generated/.test(i)));
 b=c();b.slides[0].s='';assert.ok(brandLint(b,products).issues.some(i=>/current price/.test(i)));});
test('generation: scents without good photos get a studio-shot job; generated photos wait for your label check and are not counted until checked',()=>{
 const i=base();i.branding={generationReady:true};i.assets=[{id:29,scent:'04',crop:'m',needsReview:false},{id:30,scent:'04',crop:'m',needsReview:false},{id:12,scent:'04',crop:'m',needsReview:false},{id:5,scent:'01'}];
 let a=agencyState(i);for(const no of ['01','02','03'])assert.ok(a.worker.some(t=>t.id==='james:studio-'+no),no);assert.ok(!a.worker.some(t=>t.id==='james:studio-04'));
 const j=a.worker.find(t=>t.id==='james:studio-01');assert.match(j.text,/assets 5/);assert.equal(j.model.tier,'decide');
 i.assets.push({id:40,scent:'01',crop:'m',needsReview:true,aiGenerated:true});a=agencyState(i);
 assert.ok(!a.worker.some(t=>t.id==='james:studio-01'),'no second batch while one waits for the label check');assert.ok(a.you.some(t=>t.id==='stony:label-check'&&/40/.test(t.text)));assert.ok(!a.worker.some(t=>t.id==='stony:photos'));
 i.branding={generationReady:false};assert.ok(!agencyState(i).worker.some(t=>t.id.startsWith('james:studio-')),'no generation while generation is off');});

test('holiday planner: ideas open before each date, chosen ideas become Claude jobs (max 3 on the desk), skipped ones disappear',()=>{
 const M=j('src/data/moments.json'),D=j('src/data/decisions.json'),now=new Date('2026-11-18T12:00:00Z');
 let p=holidayPlan(M,products,D,{ideas:{}},[],[],now);
 assert.deepEqual(p.toDecide.map(i=>i.id).slice(0,2),['friendsgiving-host','black-friday-free-shipping'],'soonest first');
 assert.equal(p.ideas.find(i=>i.id==='ship-by-christmas').status,'needs-you','no date invented for the shipping cutoff');
 assert.equal(p.ideas.find(i=>i.id==='lunar-new-year-mandarins').status,'upcoming');
 assert.ok(p.ideas.some(i=>i.id==='gift-matcha-friend-christmas'&&i.generated),'who × candle × moment ideas are generated');
 const D2=structuredClone(D);D2.decisions.find(d=>d.id==='ship-by-christmas').date='2026-12-16';
 assert.equal(holidayPlan(M,products,D2,{ideas:{}},[],[],new Date('2026-12-08T12:00:00Z')).ideas.find(i=>i.id==='ship-by-christmas').status,'open');
 const P2=structuredClone(products);P2.offers.bundle.live=false;assert.equal(holidayPlan(M,P2,D,{ideas:{}},[],[],now).ideas.find(i=>i.id==='cyber-monday-bundle').status,'blocked','an idea never relies on an offer that is not live');
 p=holidayPlan(M,products,D,{ideas:{'shop-small':{action:'skip'},'friendsgiving-host':{action:'make'}}},[],[],now);
 assert.ok(!p.toDecide.some(i=>i.id==='shop-small'||i.id==='friendsgiving-host'));assert.deepEqual(p.chosen.map(i=>i.id),['friendsgiving-host']);
 assert.equal(holidayPlan(M,products,D,{ideas:{}},[{id:'x',ideaId:'friendsgiving-host'}],[],now).ideas.find(i=>i.id==='friendsgiving-host').status,'made');
 const i=base();i.now='2026-11-18T12:00:00Z';i.moments=M;i.ideaState={ideas:{'friendsgiving-host':{action:'make'},'cyber-monday-bundle':{action:'make'}}};const a=agencyState(i);
 const jobs=a.claude.filter(t=>t.id.startsWith('idea:'));assert.equal(jobs.length,2);assert.ok(jobs.every(t=>/ideaId/.test(t.text)));
 const inFlight=a.posts.filter(p=>p.campaignStatus!=='published'&&p.state!=='later').length;assert.equal(jobs.filter(t=>t.state==='active').length,Math.max(0,Math.min(2,3-inFlight)),'only fills the desk up to 3');});
