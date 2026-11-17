import http from 'node:http';import {readFile,mkdir,readdir,stat,rename} from 'node:fs/promises';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {Workflow,campaignDigest} from './workflow.mjs';import {safeStaticPath} from './static-guard.mjs';
import {randomBytes,timingSafeEqual,createHash} from 'node:crypto';import {writeFile} from 'node:fs/promises';
import {open,unlink} from 'node:fs/promises';import {readFileSync,unlinkSync} from 'node:fs';
import {ImageJobs} from './image-jobs.mjs';import {SalesStore} from './sales.mjs';
import {createRequire} from 'node:module';import {spawn} from 'node:child_process';
// The agency engine is the same plain script the browser loads, so the office and the worker always agree.
const {agencyState,brandLint,workerPrompt,attributeSales}=createRequire(import.meta.url)('../src/js/09-agency.js');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),port=Number(process.env.PORT||4175),origin='http://127.0.0.1:'+port,hosts=new Set(['127.0.0.1:'+port,'localhost:'+port]),origins=new Set([...hosts].map(h=>'http://'+h)),runtimeDir=process.env.SEAJADO_RUNTIME?path.resolve(process.env.SEAJADO_RUNTIME):path.join(root,'.runtime');
await mkdir(runtimeDir,{recursive:true});
const lockPath=path.join(runtimeDir,'server.lock');let lockHandle;
try{lockHandle=await open(lockPath,'wx',0o600);}catch(e){if(e.code!=='EEXIST')throw e;const previous=JSON.parse(await readFile(lockPath,'utf8'));let alive=false;try{process.kill(previous.pid,0);alive=true;}catch(err){if(err.code!=='ESRCH')throw err;}if(alive)throw Error('This project already has a running server. Do not start a second one.');await unlink(lockPath);lockHandle=await open(lockPath,'wx',0o600);}
await lockHandle.writeFile(JSON.stringify({pid:process.pid}));await lockHandle.close();process.on('exit',()=>{try{if(JSON.parse(readFileSync(lockPath,'utf8')).pid===process.pid)unlinkSync(lockPath);}catch{}});process.on('SIGINT',()=>process.exit(130));process.on('SIGTERM',()=>process.exit(143));
const seed=JSON.parse(await readFile(path.join(root,'server/seed.json'),'utf8'));
// Adapter is operator-configured, server-side only. No browser-supplied URLs, tokens or executable paths.
let provider=null;
if(process.env.SEAJADO_PUBLISH_ADAPTER){const a=await import(pathToFileURL(path.resolve(process.env.SEAJADO_PUBLISH_ADAPTER)));provider=await a.createProvider();}
const workerEnabled=!provider,workerToken=randomBytes(32).toString('hex');
const fingerprint=async p=>{const hash=createHash('sha256').update(campaignDigest(p));for(const media of [...p.media,...p.images]){if(!/^\/media\/[a-zA-Z0-9_.-]+$/.test(media))throw Error('Unsafe media reference');hash.update(await readFile(await mediaFile(media.slice(7))));}return hash.digest('hex');};
const mediaDir=process.env.SEAJADO_MEDIA?path.resolve(process.env.SEAJADO_MEDIA):path.join(root,'media');
const exists=async f=>{try{await stat(f);return true;}catch{return false;}};
const mediaFile=async name=>{const a=path.join(mediaDir,name);return mediaDir!==path.join(root,'media')&&!await exists(a)?path.join(root,'media',name):a;};
const workflow=await new Workflow(path.join(runtimeDir,'workflow.json'),seed,provider,{workerEnabled,fingerprint}).init();
// Ignored local runtime secret; never served, logged, returned to the browser or committed.
await writeFile(path.join(runtimeDir,'worker-session.json'),JSON.stringify({origin,token:workerToken}),{mode:0o600});
const briefsDir=path.join(root,'briefs');
const loadBriefs=async()=>{const out=[];try{for(const f of (await readdir(briefsDir)).filter(f=>f.endsWith('.json')).sort())out.push(JSON.parse(await readFile(path.join(briefsDir,f),'utf8')));}catch(e){if(e.code!=='ENOENT')throw e;}return out;};
const salesStore=new SalesStore(path.join(runtimeDir,'sales.json'));
const imageJobs=await new ImageJobs(path.join(runtimeDir,'image-jobs.json'),{briefs:loadBriefs,mediaDir,canGenerate:async()=>{try{return JSON.parse(await readFile(path.join(root,'src/data/branding.json'),'utf8')).generationReady===true;}catch{return false;}}}).init();
// Concept files are the creation boundary: queue prompts automatically, never retry blocked jobs.
let syncingConcepts=false;
async function syncConcepts(){if(syncingConcepts)return;syncingConcepts=true;try{await imageJobs.syncConcepts(workflow.state.campaigns.map(c=>c.id));}catch(e){console.error('Concept image queue: '+String(e.message).slice(0,160));}finally{syncingConcepts=false;}}
await syncConcepts();setInterval(syncConcepts,10000).unref();
// Production stages are read from real files, never guessed.
const briefStatus=async()=>Promise.all((await loadBriefs()).map(async b=>({id:b.id,title:b.title,slides:b.slides.length,bg:await Promise.all(b.slides.map(async s=>b.kind==='photo'?/^photo-\d+-[a-z0-9-]+\.jpg$/.test(s.photo||'')&&await exists(await mediaFile(s.photo)):exists(path.join(mediaDir,b.id+'-bg-'+s.n+'.png')))),finals:await Promise.all(b.slides.map(s=>exists(path.join(mediaDir,b.id+'-'+s.n+'.png')))),mp4:await exists(path.join(mediaDir,b.id+'.mp4')),imported:workflow.state.campaigns.some(c=>c.id===b.id)})));
const dataFile=async name=>{try{return JSON.parse(await readFile(path.join(root,'src/data',name),'utf8'));}catch{return {};}};
// One answer to "who does what next", computed from the brief files, the media folder and the saved campaign records.
const agencyInputs=async()=>{const st=await briefStatus();return {briefs:await loadBriefs(),files:Object.fromEntries(st.map(b=>[b.id,b])),campaigns:workflow.state.campaigns,imageJobs:await imageJobs.list(),branding:await dataFile('branding.json'),tools:await dataFile('tool-status.json'),products:await dataFile('products.json'),decisions:await dataFile('decisions.json'),sales:await salesStore.get()};};
// Which posts can earn credit: published campaigns (date of publication) and the verified older TikTok posts.
const salesPosts=async()=>[...workflow.state.campaigns.filter(c=>c.status==='published'&&c.publishedAt).map(c=>({key:c.id,date:c.publishedAt.slice(0,10),title:c.title,url:c.url})),...((await dataFile('tool-status.json')).posts||[]).map(p=>({key:p.url,date:p.date,title:'TikTok post '+p.date,url:p.url}))];
const agency=async()=>agencyState(await agencyInputs());
const runFfmpeg=args=>new Promise(res=>{let done=false;const fin=v=>{if(!done){done=true;res(v);}};try{const p=spawn('ffmpeg',args,{stdio:'ignore'});const t=setTimeout(()=>{p.kill();fin(false);},90000);p.on('error',()=>{clearTimeout(t);fin(false);});p.on('exit',c=>{clearTimeout(t);fin(c===0);});}catch{fin(false);}});
// James -> owner: turn a brief whose final slides exist into a campaign waiting for review. Never approves.
async function submitBrief(id){const brief=(await loadBriefs()).find(b=>b.id===id);if(!brief||!/^[a-z0-9-]{1,60}$/.test(brief.id))throw Error('Unknown brief');
 const lint=brandLint(brief,await dataFile('products.json'));if(!lint.pass)throw Error('Stony’s brand check has not passed: '+lint.issues[0]);
 for(const s of brief.slides)if(!await exists(path.join(mediaDir,id+'-'+s.n+'.png')))throw Error('Final slide '+s.n+' is missing. Build the slides first.');
 const old=workflow.state.campaigns.find(c=>c.id===id);if(old&&['queued','publishing','scheduled','published','uncertain'].includes(old.status))throw Error('This post is already approved or sent.');
 const images=brief.slides.map(s=>'/media/'+id+'-'+s.n+'.png'),SECONDS=3,mp4=path.join(mediaDir,id+'.mp4');
 const video=await runFfmpeg(['-v','error','-y','-framerate',String(1/SECONDS),'-i',path.join(mediaDir,id+'-%d.png'),'-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2,fps=30,format=yuv420p','-c:v','libx264','-crf','20','-movflags','+faststart',mp4])&&await exists(mp4);
 const photo=brief.kind==='photo';
 const campaign={id,revision:old?old.revision+1:1,title:brief.title,account:brief.account,pillar:brief.pillar,style:photo?'Real product photographs · text added by Meiya':'AI-generated images (ChatGPT) · text added by Meiya',media:video?['/media/'+id+'.mp4']:images,images,caption:brief.caption,research:brief.research,hypothesis:brief.hypothesis,measurement:brief.measurement,
  checks:[...brief.checks,video?`${brief.slides.length} slides as images, plus a ${(brief.slides.length*SECONDS).toFixed(0)}-second silent video of the same slides.`:`${brief.slides.length} slides as images for a TikTok photo post. No video was made (ffmpeg is not installed on this computer).`],brief:brief.brief+' Slides: '+brief.slides.map(s=>s.t).join(' / '),provenance:brief.provenance,aiDisclosure:brief.aiDisclosure!==false,submittedBy:brief.submittedBy};
 return workflow.importCampaign(campaign);}
const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.json':'application/json','.woff2':'font/woff2'};
http.createServer(async(req,res)=>{try{
 if(!hosts.has(req.headers.host)){json(res,403,{error:'Invalid host'});return;}
 const u=new URL(req.url,origin);
 if(u.pathname==='/api/workflow'&&req.method==='GET'){json(res,200,workflow.view());return;}
 if(u.pathname==='/api/briefs'&&req.method==='GET'){json(res,200,{briefs:await briefStatus()});return;}
 if(u.pathname==='/api/agency'&&req.method==='GET'){const inputs=await agencyInputs(),a=agencyState(inputs);json(res,200,{...a,workerPrompt:workerPrompt(a),inputs:{...inputs,campaigns:inputs.campaigns.map(c=>({id:c.id,revision:c.revision,status:c.status,title:c.title,url:c.url||null,feedback:c.feedback||null}))}});return;}
 if(u.pathname==='/api/briefs/submit'){if(req.method!=='POST'||!origins.has(req.headers.origin)||req.headers['content-type']!=='application/json'){json(res,403,{error:'Same-origin JSON POST required'});return;}let text='';for await(const c of req){text+=c;if(text.length>1000)throw Error('Request too large');}const p=await submitBrief(JSON.parse(text).id);json(res,200,{campaign:p,workflow:workflow.view()});return;}
 if(u.pathname==='/api/sales'&&req.method==='GET'){const s=await salesStore.get(),posts=await salesPosts();json(res,200,{sales:s,posts,attribution:attributeSales(s,posts)});return;}
 if(u.pathname==='/api/images'&&req.method==='GET'){json(res,200,{jobs:await imageJobs.list()});return;}
 if(u.pathname.startsWith('/api/worker/')){const auth=req.headers['x-seajado-worker'];if(req.method!=='POST'||typeof auth!=='string'||auth.length!==workerToken.length||!timingSafeEqual(Buffer.from(auth),Buffer.from(workerToken))){json(res,403,{error:'Authorized local worker required'});return;}let text='';for await(const c of req){text+=c;if(text.length>200000)throw Error('Worker request too large');}const b=JSON.parse(text);if(u.pathname==='/api/worker/sales'){const saved=await salesStore.put(b);workflow.event('marcus','bilal','Shopify sales read for '+saved.period.from+' to '+saved.period.to,null);await workflow.save();json(res,200,{saved:{checkedOn:saved.checkedOn,period:saved.period,byCampaign:saved.byCampaign.length,tiktokDays:saved.tiktokDaily.length,posts:saved.posts.length}});return;}if(u.pathname.startsWith('/api/worker/images/')){let job;if(u.pathname==='/api/worker/images/claim')job=await imageJobs.claim(b.id);else if(u.pathname==='/api/worker/images/complete')job=await imageJobs.complete(b.id,b.claimId,b.notes);else if(u.pathname==='/api/worker/images/block')job=await imageJobs.block(b.id,b.claimId,b.reason);else throw Error('Unknown image worker action');json(res,200,{job});return;}let p;if(u.pathname==='/api/worker/claim')p=await workflow.claim(b.id,b.revision);else if(u.pathname==='/api/worker/receipt')p=await workflow.receipt(b.id,b.claimId,b.result);else if(u.pathname==='/api/worker/import')p=await workflow.importCampaign(b.campaign);else{json(res,404,{error:'Unknown worker action'});return;}json(res,200,{campaign:p});return;}
 if(u.pathname==='/api/images/request'){if(req.method!=='POST'||!origins.has(req.headers.origin)||req.headers['content-type']!=='application/json'){json(res,403,{error:'Same-origin JSON POST required'});return;}let text='';for await(const c of req){text+=c;if(text.length>1000)throw Error('Request too large');}const b=JSON.parse(text);if(workflow.state.campaigns.some(c=>c.id===b.id&&['queued','publishing','scheduled','published','uncertain'].includes(c.status)))throw Error('Approved or submitted campaign cannot request replacement images');json(res,200,{job:await imageJobs.request(b.id)});return;}
 if(u.pathname==='/api/slides'){/* saves one finished slide (PNG) for a known brief; same-origin only */
  if(req.method!=='POST'||!origins.has(req.headers.origin)||req.headers['content-type']!=='application/json'){json(res,403,{error:'Same-origin JSON POST required'});return;}
  let body='';for await(const chunk of req){body+=chunk;if(body.length>2e7){json(res,413,{error:'Slide too large'});return;}}
  const b=JSON.parse(body),brief=(await loadBriefs()).find(x=>x.id===b.id);if(!brief)throw Error('Unknown brief');
  if(!Number.isInteger(b.n)||b.n<1||b.n>brief.slides.length)throw Error('Unknown slide number');
  if(workflow.state.campaigns.some(c=>c.id===brief.id&&['queued','publishing','scheduled','published','uncertain'].includes(c.status)))throw Error('This post is already approved or sent. Send it back before replacing slides.');
  const m=/^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(String(b.png||''));if(!m)throw Error('PNG data required');const buf=Buffer.from(m[1],'base64');
  if(buf.length<8||buf.length>14e6||!buf.subarray(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a])))throw Error('Not a PNG image');
  const file=path.join(mediaDir,brief.id+'-'+b.n+'.png');await mkdir(mediaDir,{recursive:true});await writeFile(file+'.tmp',buf);await rename(file+'.tmp',file);json(res,200,{ok:true,bytes:buf.length});return;}
 if(u.pathname.startsWith('/api/')){if(req.method!=='POST'||!origins.has(req.headers.origin)||req.headers['content-type']!=='application/json'){json(res,403,{error:'Same-origin JSON POST required'});return;}let body='';for await(const chunk of req){body+=chunk;if(body.length>8000){json(res,413,{error:'Request too large'});return;}}const b=JSON.parse(body);let p;if(u.pathname==='/api/approve')p=await workflow.approve(b.id,b.revision);else if(u.pathname==='/api/feedback')p=await workflow.feedback(b.id,b.note);else{json(res,404,{error:'Unknown action'});return;}json(res,200,{campaign:p,workflow:workflow.view()});return;}
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);res.end();return;}
 let name=decodeURIComponent(u.pathname);if(name==='/'){res.writeHead(302,{Location:'/src/index.html'});res.end();return;}
 // Never expose runtime records, configuration, source control or secrets (see static-guard.mjs).
 const file=safeStaticPath(root,u.pathname);if(!file){res.writeHead(404);res.end();return;}
 const data=await readFile(u.pathname.startsWith('/media/')&&/^\/media\/[a-zA-Z0-9_.-]+$/.test(u.pathname)?await mediaFile(u.pathname.slice(7)):file),headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Content-Security-Policy':"frame-ancestors 'none'",'Cache-Control':'no-store','Accept-Ranges':'bytes'};
 const range=req.headers.range;if(range){const m=/^bytes=(\d+)-(\d*)$/.exec(range);const start=m?Number(m[1]):-1,end=m&&m[2]?Math.min(Number(m[2]),data.length-1):data.length-1;if(start<0||start>=data.length||end<start){res.writeHead(416,{'Content-Range':'bytes */'+data.length});res.end();return;}res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${data.length}`,'Content-Length':end-start+1});res.end(req.method==='HEAD'?undefined:data.subarray(start,end+1));return;}
 res.writeHead(200,{...headers,'Content-Length':data.length});res.end(req.method==='HEAD'?undefined:data);
 }catch(e){json(res,e.code==='ENOENT'?404:400,{error:String(e.message).slice(0,240)});}}).listen(port,'127.0.0.1',()=>console.log('San Fran Jado running at '+origin+' ('+(provider?'direct publishing adapter':'ChatGPT worker queue enabled; no instant publishing')+')'));

