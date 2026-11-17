// Unit tests for the agency engine (src/js/09-agency.js): the brand/quality gate and the "who does what next" state.
import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync,readdirSync} from 'node:fs';
const require=createRequire(import.meta.url);const {agencyState,brandLint,workerPrompt,attributeSales,expandBriefs}=require('../src/js/09-agency.js');
const j=f=>JSON.parse(readFileSync(new URL('../'+f,import.meta.url)));
const products=j('src/data/products.json'),briefs=expandBriefs(readdirSync(new URL('../briefs',import.meta.url)).filter(f=>f.endsWith('.json')).map(f=>j('briefs/'+f)));
const good=()=>structuredClone(briefs.find(b=>b.id==='plum-green-tea-garden-v1'));
test('every live brief passes the brand and quality gate',()=>{assert.ok(briefs.length>=2);for(const b of briefs){const l=brandLint(b,products);assert.ok(l.pass,b.id+': '+l.issues.join(' | '));}});
test('the gate catches slop, unverified claims and weak posts',()=>{
 const cases=[[b=>{b.slides[0].t='Elevate your cozy vibes with this candle tonight'},/Filler|10 words/],
  [b=>{b.caption+=' Now only $15'},/price/],[b=>{b.slides[1].t='10% of every sale is donated'},/10% of profits/],[b=>{b.caption+=' 20% off this week'},/discount/],
  [b=>{b.slides[2].t='Asian Plum · Green Tea · Sandalwood'},/notes do not match/],[b=>{b.slides[1].photo=b.slides[0].photo},/same photograph/],
  [b=>{b.slides[1].asset=b.slides[0].asset===12?12:b.slides[0].asset},/near-identical/],[b=>{b.slides[0].asset=7},/screenshot/],
  [b=>{b.caption='Nice candle meiyacandlestudio.com'},/hashtags|too short/],[b=>{b.slides.forEach(s=>delete s.cta)},/website/],
  [b=>{b.hypothesis=''},/test idea/],[b=>{b.slides=b.slides.slice(0,2)},/three or four frames/],[b=>{b.aiDisclosure=true},/not AI-generated/],
  [b=>{b.slides[0].t='Customers love it: 5-star reviews'},/review/],[b=>{b.kind='concept'},/Old AI-picture concept/]];
 for(const [mut,re] of cases){const b=good();mut(b);const l=brandLint(b,products);assert.equal(l.pass,false,String(re));assert.ok(l.issues.some(i=>re.test(i)),re+' not in '+l.issues.join(' | '));}});
const base=()=>({briefs,files:Object.fromEntries(briefs.map(b=>[b.id,{bg:b.slides.map(()=>true),finals:b.slides.map(()=>false)}])),campaigns:[],products,branding:{generationReady:false},tools:{posts:[]},decisions:{decisions:[]},tracked:[],now:'2026-11-17T12:00:00Z'});
test('a photo brief with its photos waits on the owner to send it to review',()=>{const a=agencyState(base());const p=a.posts.find(p=>p.id==='plum-green-tea-garden-v1');assert.equal(p.holder,'james');assert.equal(p.state,'active');assert.ok(a.you.some(t=>t.action&&t.action.type==='submit'&&t.post===p.id));
 const h=a.handoffs.find(h=>h.from==='stony'&&h.to==='james');assert.equal(h.state,'pending');});
test('a missing photograph blocks the post at James and turns the line red',()=>{const i=base();i.files['plum-green-tea-garden-v1'].bg[1]=false;const a=agencyState(i);assert.equal(a.posts.find(p=>p.id==='plum-green-tea-garden-v1').state,'blocked');assert.equal(a.handoffs.find(h=>h.to==='james').state,'blocked');});
test('a brief that fails the gate stops at Stony and goes to Claude to fix',()=>{const i=base();i.briefs=[...briefs.map(b=>structuredClone(b))];i.briefs[0].caption+=' 20% off today';const a=agencyState(i);const p=a.posts.find(p=>p.id===i.briefs[0].id);assert.equal(p.current,'brand');assert.equal(p.state,'blocked');assert.ok(a.claude.some(t=>t.post===p.id));});
test('campaign states move the post through you, Sam and Marcus; the worker gets only queued jobs',()=>{
 const run=(status,extra={})=>{const i=base();i.campaigns=[{id:'plum-green-tea-garden-v1',revision:2,status,title:'x',...extra}];return agencyState(i)};
 let a=run('review');assert.equal(a.posts[0].holder==='owner'||a.posts.some(p=>p.holder==='owner'),true);assert.equal(a.worker.filter(t=>t.stage==='publish').length,0);
 a=run('queued');const t=a.worker.find(t=>t.stage==='publish');assert.ok(t);assert.match(t.command,/claim plum-green-tea-garden-v1 2/);assert.match(workerPrompt(a),/claim plum-green-tea-garden-v1 2/);
 a=run('uncertain');assert.ok(a.you.some(t=>t.stage==='publish'&&t.state==='blocked'));assert.equal(a.worker.filter(t=>t.stage==='publish').length,0,'uncertain is never retried by the worker');
 a=run('published',{url:'https://www.tiktok.com/@matchastudy56/video/1'});assert.equal(a.posts.find(p=>p.id==='plum-green-tea-garden-v1').holder,'marcus');
 const i=base();i.tracked=['https://www.tiktok.com/@matchastudy56/video/1'];i.campaigns=[{id:'plum-green-tea-garden-v1',revision:2,status:'published',url:'https://www.tiktok.com/@matchastudy56/video/1'}];assert.equal(agencyState(i).posts.find(p=>p.id==='plum-green-tea-garden-v1').state,'done');
 a=run('rework',{feedback:'darker crop'});const p=a.posts.find(p=>p.id==='plum-green-tea-garden-v1');assert.equal(p.current,'slides');assert.ok(a.claude.some(t=>/darker crop/.test(t.text)));});
test('standing duties: stale catalog, untracked verified posts, open decisions, thin pipeline',()=>{const i=base();i.products={...products,checkedOn:'2026-10-01'};i.tools={posts:[{url:'https://www.tiktok.com/@m/video/9',views:1}]};i.decisions={decisions:[{id:'d',question:'Q?',status:'open'}]};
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
test('after a post goes live you get one bio-link task; it clears once done',()=>{const i=base();i.campaigns=[{id:'plum-green-tea-garden-v1',revision:1,status:'published',url:'https://www.tiktok.com/@m/video/1',publishedAt:'2026-11-16T02:00:00Z',account:'@matchastudy56'}];
 let a=agencyState(i);const t=a.you.find(t=>t.id==='sam:bio');assert.ok(t);assert.match(t.action.link,/utm_campaign=plum-green-tea-garden-v1/);i.bioSet=['plum-green-tea-garden-v1'];assert.ok(!agencyState(i).you.some(t=>t.id==='sam:bio'));});
test('hook variants wait until the original has been live 3 days, then become normal work',()=>{const i=base();const a0=agencyState(i),v=a0.posts.find(p=>p.id==='plum-green-tea-garden-v1-hb');assert.ok(v);assert.equal(v.state,'later');assert.ok(!a0.tasks.some(t=>t.post===v.id));
 i.campaigns=[{id:'plum-green-tea-garden-v1',revision:1,status:'published',publishedAt:'2026-11-10T02:00:00Z'}];const a1=agencyState(i);assert.equal(a1.posts.find(p=>p.id==='plum-green-tea-garden-v1-hb').state,'active');});
test('new photos go to Stony; three reviewed unused shots of one scent become a job for Claude',()=>{const i=base();i.assets=[{id:90,needsReview:true}];assert.ok(agencyState(i).worker.some(t=>t.id==='stony:photos'));
 i.assets=[91,92,93].map(id=>({id,scent:'02',crop:'media/x.jpg',needsReview:false}));assert.ok(agencyState(i).claude.some(t=>t.id==='claude:photos-02'));});
test('weekly report is requested after a sales read newer than the last report',()=>{const i=base();i.sales={checkedOn:'2026-11-16'};i.lastReport='2026-11-10';assert.ok(agencyState(i).worker.some(t=>t.id==='marcus:report'));i.lastReport='2026-11-16';assert.ok(!agencyState(i).worker.some(t=>t.id==='marcus:report'));});
