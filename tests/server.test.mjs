// HTTP-level tests: starts the real server on a free port with an isolated runtime folder. Nothing touches the owner's real .runtime.
import {test,before,after} from 'node:test';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {mkdtemp,readFile} from 'node:fs/promises';import os from 'node:os';import path from 'node:path';import net from 'node:net';import {fileURLToPath} from 'node:url';import {safeStaticPath} from '../server/static-guard.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const freePort=()=>new Promise(r=>{const s=net.createServer().listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>r(p));});});
let proc,port,base,dir,token;
const J={'Content-Type':'application/json'};
before(async()=>{dir=await mkdtemp(path.join(os.tmpdir(),'seajado-srv-'));port=await freePort();base='http://127.0.0.1:'+port;
 proc=spawn(process.execPath,['server/server.mjs'],{cwd:root,env:{...process.env,PORT:String(port),SEAJADO_RUNTIME:dir,SEAJADO_MEDIA:path.join(dir,'media')},stdio:['ignore','pipe','pipe']});
 await new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('server did not start')),8000);proc.stdout.on('data',d=>{if(String(d).includes('running at')){clearTimeout(t);res();}});proc.on('exit',c=>rej(Error('server exited '+c)));});
 token=JSON.parse(await readFile(path.join(dir,'worker-session.json'),'utf8')).token;});
after(()=>{proc?.kill();});
const post=(p,body,h={})=>fetch(base+p,{method:'POST',headers:{...J,...h},body:JSON.stringify(body)});
test('image requests require owner-origin POST and deduplicate per brief',async()=>{assert.equal((await post('/api/images/request',{id:'gift-impossible-v1'})).status,403);const o={Origin:base};const a=await (await post('/api/images/request',{id:'gift-impossible-v1'},o)).json();assert.equal(a.job.state,'queued');const b=await (await post('/api/images/request',{id:'gift-impossible-v1'},o)).json();assert.equal(a.job.id,b.job.id);const list=await (await fetch(base+'/api/images')).json();assert.ok(list.jobs.length>=1);assert.equal(list.jobs.filter(j=>j.briefId==='gift-impossible-v1').length,1);assert.equal(list.jobs[0].prompts.length,6);assert.equal((await post('/api/worker/images/claim',{id:a.job.id})).status,403);const c=await (await post('/api/worker/images/claim',{id:a.job.id},{'X-Seajado-Worker':token})).json();assert.match(c.error,/brand review pending/);assert.equal((await post('/api/worker/images/complete',{id:a.job.id,claimId:'not-claimed',notes:[]},{'X-Seajado-Worker':token})).status,400);const wf=await (await fetch(base+'/api/workflow')).json();assert.equal(wf.quota.reserved||0,0,'image requests never reserve posting slots');});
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
test('briefs: three real production briefs, each reporting its own file status',async()=>{
 const d=await (await fetch(base+'/api/briefs')).json();assert.equal(d.briefs.length,3);
 for(const b of d.briefs){assert.ok(b.id&&b.bg.length===6&&b.finals.length===6,b.id);assert.ok(b.bg.every(x=>x===false),'no pictures exist yet, so none may be reported as ready');}});
test('slides: only same-origin, known brief, real PNG',async()=>{
 const o={Origin:base},png='data:image/png;base64,'+Buffer.concat([Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]),Buffer.alloc(32)]).toString('base64');
 assert.equal((await post('/api/slides',{id:'gift-impossible-v1',n:1,png})).status,403,'no origin');
 assert.equal((await post('/api/slides',{id:'nope',n:1,png},o)).status,400,'unknown brief');
 assert.equal((await post('/api/slides',{id:'gift-impossible-v1',n:9,png},o)).status,400,'bad slide number');
 assert.equal((await post('/api/slides',{id:'gift-impossible-v1',n:1,png:'data:image/png;base64,'+Buffer.from('not a png at all').toString('base64')},o)).status,400,'not a png');
 assert.equal((await post('/api/slides',{id:'../x',n:1,png},o)).status,400,'path trick');
 assert.equal((await post('/api/slides',{id:'gift-impossible-v1',n:1,png},o)).status,200);
 const d=await (await fetch(base+'/api/briefs')).json();assert.equal(d.briefs.find(b=>b.id==='gift-impossible-v1').finals[0],true);});

