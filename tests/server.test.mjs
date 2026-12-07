// HTTP-level tests: starts the real server on a free port with an isolated runtime folder. Nothing touches the owner's real .runtime.
import {test,before,after} from 'node:test';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {mkdtemp,readFile} from 'node:fs/promises';import os from 'node:os';import path from 'node:path';import net from 'node:net';import {fileURLToPath} from 'node:url';import {safeStaticPath} from '../server/static-guard.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const freePort=()=>new Promise(r=>{const s=net.createServer().listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>r(p));});});
let proc,port,base,dir,token;
const J={'Content-Type':'application/json'};
before(async()=>{dir=await mkdtemp(path.join(os.tmpdir(),'seajado-srv-'));{/* start from the seed with this month's Metricool balance verified (a new month otherwise blocks approvals, as it should) */const {monthKey}=await import('../server/workflow.mjs'),{writeFile}=await import('node:fs/promises'),seed=JSON.parse(await readFile(new URL('../server/seed.json',import.meta.url),'utf8'));seed.quota.month=monthKey();await writeFile(path.join(dir,'workflow.json'),JSON.stringify(seed));}port=await freePort();base='http://127.0.0.1:'+port;
 {const {mkdir:mk,copyFile}=await import('node:fs/promises');await mk(path.join(dir,'intake/docs/brand'),{recursive:true});await copyFile(path.join(root,'docs/brand/asset-manifest.json'),path.join(dir,'intake/docs/brand/asset-manifest.json'));await copyFile(path.join(root,'docs/brand/derivatives.json'),path.join(dir,'intake/docs/brand/derivatives.json'));}
 proc=spawn(process.execPath,['server/server.mjs'],{cwd:root,env:{...process.env,PORT:String(port),SEAJADO_RUNTIME:dir,SEAJADO_MEDIA:path.join(dir,'media'),SEAJADO_INTAKE_ROOT:path.join(dir,'intake')},stdio:['ignore','pipe','pipe']});
 await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('server did not start')),8000);proc.stdout.on('data',d=>{if(String(d).includes('running at')){clearTimeout(t);res();}});proc.on('exit',c=>rej(Error('server exited '+c)));});
 token=JSON.parse(await readFile(path.join(dir,'worker-session.json'),'utf8')).token;});
after(()=>{proc?.kill();});
const post=(p,body,h={})=>fetch(base+p,{method:'POST',headers:{...J,...h},body:JSON.stringify(body)});
test('image requests require owner-origin POST; photo briefs never request generated images',async()=>{assert.equal((await post('/api/images/request',{id:'green-tea-like-v1'})).status,403);const r=await post('/api/images/request',{id:'green-tea-like-v1'},{Origin:base});assert.equal(r.status,400);assert.match((await r.json()).error,/real photographs/);const jobs=(await (await fetch(base+'/api/images')).json()).jobs;
 for(const id of ['green-tea-like-v1','molly-tea-like-v1','jasmine-gift-v1'])assert.ok(!jobs.some(j=>j.briefId===id),'real-photo posts never ask for generated pictures: '+id);
 assert.ok(!jobs.some(j=>/-h[bcd]$/.test(j.briefId)),'hook variants never trigger a second generation');});
test('static guard: secrets and runtime files are never served, including Windows-style paths',()=>{
 for(const lib of [path,path.win32]){const r=lib===path.win32?'C:\\proj':'/proj';
  for(const bad of ['/.runtime/worker-session.json','/src/../.runtime/x','/src/%2e%2e/.runtime/x','/src/x\\..\\..\\.runtime\\worker-session.json','/media/a\\..\\..\\.runtime\\workflow.json','/server/server.mjs','/.git/config','/src/.hidden','/src/%00']){assert.equal(safeStaticPath(r,bad,lib),null,lib===path.win32?'win32 '+bad:bad);}
  assert.ok(safeStaticPath(r,'/src/js/01-core.js',lib));assert.ok(safeStaticPath(r,'/media/meiya-tea-corner-v1.mp4',lib));assert.ok(safeStaticPath(r,'/meiya-office.html',lib));}});
test('server serves the app and blocks private files over HTTP',async()=>{
 assert.equal((await fetch(base+'/src/index.html')).status,200);
 for(const p of ['/.runtime/worker-session.json','/src/..%2f.runtime%2fworker-session.json','/src/x%5c..%5c..%5c.runtime%5cworker-session.json','/server/seed.json'])assert.ok((await fetch(base+p)).status>=400,p);});
test('host and origin checks',async()=>{
 const approve={id:'tea-corner-v1',revision:1};
 assert.equal((await post('/api/approve',approve)).status,403,'no origin');
 assert.equal((await post('/api/approve',approve,{Origin:'http://evil.example'})).status,403,'foreign origin');
 assert.equal((await fetch(base+'/api/approve',{method:'POST',headers:{'Content-Type':'text/plain',Origin:base},body:'{}'})).status,403,'wrong content type');
 assert.equal((await fetch(`http://localhost:${port}/api/workflow`)).status,200,'localhost is accepted');});
test('worker routes need the session token',async()=>{
 assert.equal((await post('/api/worker/claim',{id:'x',revision:1})).status,403);
 assert.equal((await post('/api/worker/claim',{id:'x',revision:1},{'X-Seajado-Worker':'0'.repeat(64)})).status,403);
 assert.equal((await fetch(base+'/api/workflow')).headers.get('content-type'),'application/json');
 assert.ok(!JSON.stringify(await (await fetch(base+'/api/workflow')).json()).includes(token),'token never returned to the browser');});
test('approve → claim → receipt over HTTP, with AI-label confirmation',async()=>{
 const W={'X-Seajado-Worker':token},o={Origin:base};
 const a=await (await post('/api/approve',{id:'tea-corner-v1',revision:1},o)).json();assert.equal(a.campaign.status,'queued');assert.equal(a.workflow.quota.remaining,19);
 const again=await (await post('/api/approve',{id:'tea-corner-v1',revision:1},o)).json();assert.equal(again.workflow.quota.remaining,19,'second approve does not reserve twice');
 const c=await (await post('/api/worker/claim',{id:'tea-corner-v1',revision:1},W)).json();assert.equal(c.campaign.status,'publishing');
 assert.equal((await post('/api/worker/claim',{id:'tea-corner-v1',revision:1},W)).status,400,'double claim refused');
 const bad=await post('/api/worker/receipt',{id:'tea-corner-v1',claimId:c.campaign.claimId,result:{status:'scheduled',providerId:'fx-1',evidence:'fx-1'}},W);assert.equal(bad.status,400,'no AI-label confirmation');
 const good=await (await post('/api/worker/receipt',{id:'tea-corner-v1',claimId:c.campaign.claimId,result:{status:'scheduled',providerId:'fx-1',evidence:'fx-1 test fixture',disclosures:{aiGenerated:true}}},W)).json();assert.equal(good.campaign.status,'scheduled');assert.equal(good.campaign.url,null,'scheduled is not published');});
test('briefs: each photo brief reports its committed photographs and no finished slides yet',async()=>{
 const d=await (await fetch(base+'/api/briefs')).json();assert.ok(d.briefs.length>=2);
 const raw=Object.fromEntries((await Promise.all(d.briefs.map(async b=>[b.id,JSON.parse(await readFile(path.join(root,'briefs',b.id.replace(/-h[bcd]$/,'')+'.json'),'utf8'))]))));
 for(const b of d.briefs){const slides=raw[b.id].slides;slides.forEach((s,i)=>{if(s.layout!=='scene')assert.ok(b.bg[i],b.id+' slide '+(i+1)+' photo exists in media/')});assert.ok(b.finals.every(x=>x===false),b.id+' no slides built yet');}});
const PNG='data:image/png;base64,'+Buffer.concat([Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]),Buffer.alloc(32)]).toString('base64');
test('slides: only same-origin, known brief, real PNG',async()=>{
 const o={Origin:base},id='molly-tea-like-v1';
 assert.equal((await post('/api/slides',{id,n:1,png:PNG})).status,403,'no origin');
 assert.equal((await post('/api/slides',{id:'nope',n:1,png:PNG},o)).status,400,'unknown brief');
 assert.equal((await post('/api/slides',{id,n:9,png:PNG},o)).status,400,'bad slide number');
 assert.equal((await post('/api/slides',{id,n:1,png:'data:image/png;base64,'+Buffer.from('not a png at all').toString('base64')},o)).status,400,'not a png');
 assert.equal((await post('/api/slides',{id:'../x',n:1,png:PNG},o)).status,400,'path trick');
 assert.equal((await post('/api/slides',{id,n:1,png:PNG},o)).status,200);
 const d=await (await fetch(base+'/api/briefs')).json();assert.equal(d.briefs.find(b=>b.id===id).finals[0],true);});
test('agency: the engine answers who holds each post, and submit puts a photo post on the owner desk (never approved)',async()=>{
 const o={Origin:base},id='green-tea-like-v1';let a=await (await fetch(base+'/api/agency')).json();
 assert.equal(a.posts.find(p=>p.id===id).holder,'james');assert.ok(a.handoffs.length===8);assert.match(a.workerPrompt,/never approve/);assert.ok(!JSON.stringify(a).includes(token),'token never in agency state');
 assert.equal((await post('/api/briefs/submit',{id})).status,403,'no origin');
 const early=await post('/api/briefs/submit',{id},o);assert.equal(early.status,400);assert.match((await early.json()).error,/missing/);
 for(let n=1;n<=3;n++)assert.equal((await post('/api/slides',{id,n,png:PNG},o)).status,200);
 const r=await (await post('/api/briefs/submit',{id},o)).json();assert.equal(r.campaign.status,'review');assert.equal(r.campaign.aiDisclosure,true,'posts with AI studio images must carry the AI label');assert.equal(r.campaign.images.length,3);assert.equal(r.campaign.textInApp,undefined,'words are on the picture by default, so the worker can post it');
 assert.equal((await post('/api/post-prefs',{id,textMode:'app'})).status,403,'same-origin only');assert.equal((await post('/api/post-prefs',{id,textMode:'shout'},o)).status,400);
 assert.equal((await post('/api/post-prefs',{id,textMode:'app'},o)).status,200);const r2=await (await post('/api/briefs/submit',{id},o)).json();assert.equal(r2.campaign.textInApp,true,'the owner chose to type the words in TikTok');assert.equal(r2.campaign.tiktokText.length,3);
 assert.equal((await post('/api/post-prefs',{id,textMode:'picture'},o)).status,200);
 a=await (await fetch(base+'/api/agency')).json();const p=a.posts.find(p=>p.id===id);assert.equal(p.holder,'owner');assert.equal(p.campaignStatus,'review');
 assert.ok(a.you.some(t=>t.post===id&&t.stage==='approval'));const again=await (await post('/api/briefs/submit',{id},o)).json();assert.equal(again.campaign.revision,3,'rebuilt slides arrive as a new revision');assert.equal(again.campaign.status,'review');});

test('sales: worker-only import of totals, customer fields rejected, attribution served to Marcus',async()=>{
 const W={'X-Seajado-Worker':token},ok={period:{from:'2026-11-03',to:'2026-11-16'},checkedOn:'2026-11-16',method:'Shopify analytics: sessions and orders by UTM campaign; TikTok referrer by day',byCampaign:[{campaign:'tea-corner-v1',sessions:12,orders:1,revenue:24.99}],tiktokDaily:[{date:'2026-10-17',sessions:40,orders:2,revenue:49.98}],posts:[{url:'https://www.tiktok.com/@matchastudy56/video/7697471355226311966',views:2505,likes:202,comments:4,shares:7,saves:null}]};
 assert.equal((await post('/api/worker/sales',ok)).status,403,'token required');
 for(const [bad,why] of [[{...ok,byCampaign:[{campaign:'x',orders:1,email:'a@b.c'}]},/not allowed/],[{...ok,tiktokDaily:[{date:'2026-11-01',orders:-1}]},/non-negative/],[{...ok,customers:[]},/not allowed/],[{...ok,method:'guess'},/method/],[{...ok,checkedOn:'2099-01-01'},/future/],[{...ok,byCampaign:[],tiktokDaily:[]},/Nothing to import/]]){
  const r=await post('/api/worker/sales',bad,W);assert.equal(r.status,400);assert.match((await r.json()).error,why);}
 assert.equal((await post('/api/worker/sales',ok,W)).status,200);
 const s=await (await fetch(base+'/api/sales')).json();assert.equal(s.sales.byCampaign[0].orders,1);assert.equal(s.attribution.posts['https://www.tiktok.com/@matchastudy56/video/7697471355226311966'].estimate.orders,1,'two verified posts went up that day, so the 2 TikTok orders are split as estimates');
 assert.ok(!JSON.stringify(s).includes('@b.c'));
 const a=await (await fetch(base+'/api/agency')).json();assert.ok(!a.worker.some(t=>t.id==='marcus:sales')||a.sales.age>=7,'fresh import clears the weekly job');
 assert.ok((await fetch(base+'/.runtime/sales.json')).status>=400,'sales file is never served');});
const jpeg=(w,h)=>{const sof=Buffer.from([0xff,0xc0,0,17,8,h>>8,h&255,w>>8,w&255,3,1,0x11,0,2,0x11,1,3,0x11,1]);return 'data:image/jpeg;base64,'+Buffer.concat([Buffer.from([0xff,0xd8,0xff,0xe0,0,16,0x4a,0x46,0x49,0x46,0,1,1,0,0,1,0,1,0,0]),sof,Buffer.from([0xff,0xd9])]).toString('base64')};
test('photo intake: original kept, 9:16 crop saved, catalogued for Stony, duplicates refused',async()=>{
 const o={Origin:base},body={original:jpeg(3000,4000),crop:jpeg(1080,1920),scent:'02',note:'No.02 label close-up'};
 assert.equal((await post('/api/photos',body)).status,403,'no origin');
 assert.equal((await post('/api/photos',{...body,crop:jpeg(1080,1080)},o)).status,400,'crop must be 9:16');
 assert.equal((await post('/api/photos',{...body,scent:'09'},o)).status,400,'unknown scent');
 const r=await (await post('/api/photos',body,o)).json();assert.equal(r.asset.needsReview,true);assert.equal(r.asset.scent,'02');assert.equal(r.asset.width,3000);assert.match(r.asset.crop,/^media\/photo-\d+-no-02-label-close-up\.jpg$/);
 const again=await post('/api/photos',body,o);assert.equal(again.status,400);assert.match((await again.json()).error,/already catalogued/);
 const m=JSON.parse(await readFile(path.join(dir,'intake/docs/brand/asset-manifest.json'),'utf8'));assert.ok(!m.some(a=>a.id===r.asset.id),'the tracked photo list is never edited (it blocked updates)');
 assert.ok(r.asset.id>=1001,'local photos are numbered from 1001');const own=JSON.parse(await readFile(path.join(dir,'owner-photos.json'),'utf8'));assert.ok(own.photos.some(a=>a.id===r.asset.id));
 const a=await (await fetch(base+'/api/agency')).json();assert.ok(a.worker.some(t=>t.id==='stony:photos'&&/review-photo/.test(t.text)));
 const W={'X-Seajado-Worker':token};assert.equal((await post('/api/worker/photo-review',{id:r.asset.id,ok:true,description:'No.02 label close-up, sharp',scent:'02'})).status,403);
 const rv=await (await post('/api/worker/photo-review',{id:r.asset.id,ok:true,description:'No.02 label close-up, sharp',scent:'02'},W)).json();assert.equal(rv.asset.needsReview,false);
 const pend=await (await fetch(base+'/api/photos/pending')).json();assert.ok(!pend.photos.some(p=>p.id===r.asset.id));});
test('tracker lives on the computer: saved, read back, customer-shaped fields refused',async()=>{const o={Origin:base};
 assert.equal((await post('/api/tracker',{rows:[]})).status,403);
 assert.equal((await post('/api/tracker',{rows:[{id:'p1',views:10,email:'a@b.c'}]},o)).status,400);
 assert.equal((await post('/api/tracker',{rows:[{id:'p1',show:'no04-product-card-v2',views:1200,saves:30}]},o)).status,200);
 assert.equal((await (await fetch(base+'/api/tracker')).json()).rows[0].views,1200);});
test('email drafts are counted, never sent, and the weekly report is written from local records',async()=>{const W={'X-Seajado-Worker':token};
 assert.equal((await post('/api/worker/emails',{drafted:-1},W)).status,400);assert.equal((await post('/api/worker/emails',{drafted:2},W)).status,200);
 const a=await (await fetch(base+'/api/agency')).json();assert.ok(!a.worker.some(t=>t.id==='augustine:thanks'),'drafted today, so no new job');assert.match(a.agents.augustine.now,/Drafted 2/);
 const {spawnSync}=await import('node:child_process'),out=spawnSync(process.execPath,['tools/weekly-report.mjs'],{cwd:root,env:{...process.env,SEAJADO_RUNTIME:dir,SEAJADO_REPORTS:path.join(dir,'reports')},encoding:'utf8'});
 assert.equal(out.status,0,out.stderr);const day=new Date().toISOString().slice(0,10);const md=await readFile(path.join(dir,'reports',day+'.md'),'utf8');
 assert.match(md,/# Weekly report/);assert.match(md,/no04-product-card-v2/);assert.ok(!md.includes(token));});
test('listening: audience and reply imports are worker-only, refuse usernames, blank @handles, flag bad replies; you mark them done',async()=>{const W={'X-Seajado-Worker':token},o={Origin:base},url='https://www.tiktok.com/@matchastudy56/video/7697471355226311966';
 assert.equal((await post('/api/worker/audience',{checkedOn:'2026-11-17',method:'Metricool comments, last 30 days',questions:[{q:'What does it smell like?',count:3}]})).status,403);
 const badA=await post('/api/worker/audience',{checkedOn:'2026-11-17',method:'Metricool comments, last 30 days',questions:[{q:'x?',count:1,username:'amy'}]},W);assert.equal(badA.status,400);assert.match((await badA.json()).error,/not allowed/);
 assert.equal((await post('/api/worker/audience',{checkedOn:'2026-11-17',method:'Metricool comments, last 30 days',questions:[{q:'Is it soy wax?',count:2},{q:'What does No. 04 smell like?',count:9}]},W)).status,200);
 const r=await (await post('/api/worker/replies',{checkedOn:'2026-11-17',drafts:[{postUrl:url,comment:'@amy_b look! what does it smell like',reply:'No. 04 is plum and green tea with a soft vetiver base.'},{postUrl:url,comment:'discount?',reply:'Use code SAVE10 for 20% off'}]},W)).json();assert.equal(r.saved.added,2);
 const again=await (await post('/api/worker/replies',{checkedOn:'2026-11-17',drafts:[{postUrl:url,comment:'@amy_b look! what does it smell like',reply:'dup'}]},W)).json();assert.equal(again.saved.added,0,'the same comment is not drafted twice');
 const list=await (await fetch(base+'/api/replies')).json();assert.ok(!JSON.stringify(list).includes('amy_b'),'usernames are blanked');assert.equal(list.audience.questions[0].count,9,'most-asked first');
 const flagged=list.drafts.find(d=>/SAVE10/.test(d.reply));assert.ok(flagged.issues.some(i=>/discount/.test(i)));
 assert.equal((await post('/api/replies',{id:list.drafts[0].id,status:'done'})).status,403,'same-origin only');assert.equal((await post('/api/replies',{id:list.drafts[0].id,status:'done'},o)).status,200);
 const a=await (await fetch(base+'/api/agency')).json();assert.equal(a.repliesPending,1);assert.ok(a.you.some(t=>t.id==='kaylee:post-replies'));assert.equal(a.morning.topQuestions[0].q,'What does No. 04 smell like?');});
test('remove from the desk: a production brief moves to the archive, a hook test drops from its parent, same-origin only',async()=>{const o={Origin:base},{readFile:rf,rename:mv}=await import('node:fs/promises');
 const parent=path.join(root,'briefs','jasmine-gift-v1.json'),before=await rf(parent,'utf8');
 assert.equal((await post('/api/briefs/remove',{id:'jasmine-gift-v1'})).status,403);
 const moved=path.join(root,'briefs','archive','jasmine-gift-v1.json');
 try{const r=await post('/api/briefs/remove',{id:'jasmine-gift-v1',note:'test'},o);assert.equal(r.status,200,JSON.stringify(await r.clone().json()));
  const ids=(await (await fetch(base+'/api/agency')).json()).posts.map(p=>p.id);assert.ok(!ids.includes('jasmine-gift-v1'));}
 finally{try{await mv(moved,parent);}catch{}}assert.equal(await rf(parent,'utf8'),before,'restored for other tests');});
test('version: the server reports what it is running; the updater refuses while the app is open',async()=>{
 const v=await (await fetch(base+'/api/version')).json();assert.ok('running' in v&&'stale' in v&&v.note);if(v.running)assert.equal(v.runningShort,v.running.slice(0,7));assert.equal(v.stale,false);
 const {execFileSync}=await import('node:child_process');const out=execFileSync(process.execPath,[path.join(root,'tools','update.mjs')],{encoding:'utf8',env:{...process.env,PORT:String(port)}});
 assert.match(out,/already running|not a git copy|Git is not installed/);});
test('generated photos: worker-only, JPEG only, saved as AI and waiting; your label check approves or rejects',async()=>{const W={'X-Seajado-Worker':token},o={Origin:base};
 const img=jpeg(1080,1920);assert.equal((await post('/api/worker/photos',{image:img,scent:'02',note:'No.02 studio hero'})).status,403);
 assert.equal((await post('/api/worker/photos',{image:'data:image/png;base64,iVBORw0KGgo=',scent:'02'},W)).status,400);
 const r=await (await post('/api/worker/photos',{image:img,scent:'02',note:'No.02 studio hero'},W)).json();assert.equal(r.asset.needsReview,true);
 const pend=await (await fetch(base+'/api/photos/pending')).json();const a=pend.photos.find(p=>p.id===r.asset.id);assert.ok(a&&a.aiGenerated===true&&/AI-generated/.test(a.provenance));
 let ag=await (await fetch(base+'/api/agency')).json();assert.ok(ag.you.some(t=>t.id==='stony:label-check'));
 assert.equal((await post('/api/photos/review',{id:r.asset.id,ok:true})).status,403,'same-origin only');
 const ok=await (await post('/api/photos/review',{id:r.asset.id,ok:false,note:'notes misspelled'},o)).json();assert.equal(ok.asset.rejected,true);assert.equal(ok.asset.needsReview,false);
 ag=await (await fetch(base+'/api/agency')).json();assert.ok(!ag.you.some(t=>t.id==='stony:label-check'));});
test('ideas: owner picks Make this or Skip (same-origin only); the choice reaches the engine',async()=>{const o={Origin:base};
 assert.equal((await post('/api/ideas',{id:'shop-small',action:'make'})).status,403,'no origin');
 assert.equal((await post('/api/ideas',{id:'not-an-idea',action:'make'},o)).status,400);
 assert.equal((await post('/api/ideas',{id:'shop-small',action:'publish'},o)).status,400);
 assert.equal((await post('/api/ideas',{id:'shop-small',action:'make'},o)).status,200);
 let a=await (await fetch(base+'/api/agency')).json();assert.ok(a.plan.chosen.some(i=>i.id==='shop-small'));assert.ok(a.claude.some(t=>t.id==='idea:shop-small'));
 assert.equal((await post('/api/ideas',{id:'shop-small',action:'undo'},o)).status,200);
 a=await (await fetch(base+'/api/agency')).json();assert.ok(!a.plan.chosen.some(i=>i.id==='shop-small'));});
test('full TikTok post: title, caption with hashtags, settings; caption edits pass Stony’s check; TikTok Shop posts are finished by the owner',async()=>{const o={Origin:base},W={'X-Seajado-Worker':token},id='jasmine-gift-v1';
 assert.equal((await post('/api/caption',{id,caption:'nice'},o)).status,400,'a caption without the website and hashtags fails the check');
 assert.equal((await post('/api/caption',{id,caption:'gift idea for your Molly Tea friend: No. 02 Jasmine & White Tea. meiyacandlestudio.com #mollytea #giftideas'})).status,403,'same-origin only');
 const ok=await (await post('/api/caption',{id,caption:'gift idea for your Molly Tea friend: No. 02 Jasmine & White Tea. meiyacandlestudio.com #mollytea #giftideas'},o)).json();assert.match(ok.caption,/#giftideas/);
 for(let n=1;n<=2;n++)assert.equal((await post('/api/slides',{id,n,png:PNG},o)).status,200);
 const c=(await (await post('/api/briefs/submit',{id},o)).json()).campaign;
 assert.equal(c.caption,ok.caption,'your edited caption is the one posted');assert.equal(c.tiktok.title,'gift idea for your Molly Tea friend');assert.deepEqual(c.tiktok.hashtags,['#mollytea','#giftideas']);
 assert.equal(c.tiktok.aiLabel,true);assert.equal(c.tiktok.publishMode,'notify','TikTok Shop is live, so the owner adds the product link');assert.deepEqual(c.tiktok.products,['No.02 Jasmine & White Tea']);
 const edited=await (await post('/api/caption',{id,caption:ok.caption+' ✨'},o)).json();assert.match(edited.campaign.caption,/✨/,'editable while it waits for you');
 await post('/api/approve',{id,revision:c.revision},o);assert.equal((await post('/api/caption',{id,caption:ok.caption},o)).status,400,'not after approval');
 const cl=(await (await post('/api/worker/claim',{id,revision:c.revision},W)).json()).campaign;
 await post('/api/worker/receipt',{id,claimId:cl.claimId,result:{status:'scheduled',providerId:'mc-1',evidence:'Metricool mc-1 scheduled, auto publish off',disclosures:{aiGenerated:true}}},W);
 let a=await (await fetch(base+'/api/agency')).json();const pp=a.posts.find(p=>p.id===id);assert.ok(a.you.some(t=>t.post===id&&t.action&&t.action.type==='posted'),'after scheduling, your To do says add the link and post: '+JSON.stringify({status:pp&&pp.campaignStatus,cur:pp&&pp.current,st:pp&&pp.stages.slice(-3),cl:cl.status}));
 const done=await (await post('/api/posted',{id,url:'https://www.tiktok.com/@matchastudy56/video/123'},o)).json();assert.equal(done.campaign.status,'published');});

test('the launcher opens AgentCity as an app window: Edge on Windows, Chrome or Edge on a Mac, a normal tab otherwise',async()=>{const {appBrowser}=await import('../server/app-window.mjs');
  const edge='C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',env={'ProgramFiles(x86)':'C:\\Program Files (x86)',ProgramFiles:'C:\\Program Files',LOCALAPPDATA:'C:\\Users\\j\\AppData\\Local'};
  const w=appBrowser({platform:'win32',env,exists:f=>f===edge});assert.equal(w.cmd,edge);assert.deepEqual(w.args('http://127.0.0.1:4175/src/index.html#desk'),['--app=http://127.0.0.1:4175/src/index.html#desk','--window-size=1440,900']);
  const chrome='C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';assert.equal(appBrowser({platform:'win32',env,exists:f=>f===chrome}).cmd,chrome);
  assert.equal(appBrowser({platform:'win32',env:{...env,SEAJADO_BROWSER:'tab'},exists:()=>true}),null);assert.equal(appBrowser({platform:'win32',env,exists:()=>false}),null);
  const m=appBrowser({platform:'darwin',env:{},exists:f=>f==='/Applications/Google Chrome.app'});assert.deepEqual(m.args('u'),['-na','Google Chrome','--args','--app=u','--window-size=1440,900']);
  assert.equal(appBrowser({platform:'linux',env:{},exists:()=>true}),null)});
