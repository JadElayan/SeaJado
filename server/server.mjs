import http from 'node:http';import {readFile,mkdir} from 'node:fs/promises';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {Workflow,campaignDigest} from './workflow.mjs';import {safeStaticPath} from './static-guard.mjs';
import {randomBytes,timingSafeEqual,createHash} from 'node:crypto';import {writeFile} from 'node:fs/promises';
import {open,unlink} from 'node:fs/promises';import {readFileSync,unlinkSync} from 'node:fs';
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
const fingerprint=async p=>{const hash=createHash('sha256').update(campaignDigest(p));for(const media of [...p.media,...p.images]){if(!/^\/media\/[a-zA-Z0-9_.-]+$/.test(media))throw Error('Unsafe media reference');hash.update(await readFile(path.join(root,media.slice(1))));}return hash.digest('hex');};
const workflow=await new Workflow(path.join(runtimeDir,'workflow.json'),seed,provider,{workerEnabled,fingerprint}).init();
// Ignored local runtime secret; never served, logged, returned to the browser or committed.
await writeFile(path.join(runtimeDir,'worker-session.json'),JSON.stringify({origin,token:workerToken}),{mode:0o600});
const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4'};
http.createServer(async(req,res)=>{try{
 if(!hosts.has(req.headers.host)){json(res,403,{error:'Invalid host'});return;}
 const u=new URL(req.url,origin);
 if(u.pathname==='/api/workflow'&&req.method==='GET'){json(res,200,workflow.view());return;}
 if(u.pathname.startsWith('/api/worker/')){const auth=req.headers['x-seajado-worker'];if(req.method!=='POST'||typeof auth!=='string'||auth.length!==workerToken.length||!timingSafeEqual(Buffer.from(auth),Buffer.from(workerToken))){json(res,403,{error:'Authorized local worker required'});return;}let text='';for await(const c of req){text+=c;if(text.length>24000)throw Error('Worker request too large');}const b=JSON.parse(text);let p;if(u.pathname==='/api/worker/claim')p=await workflow.claim(b.id,b.revision);else if(u.pathname==='/api/worker/receipt')p=await workflow.receipt(b.id,b.claimId,b.result);else if(u.pathname==='/api/worker/import')p=await workflow.importCampaign(b.campaign);else{json(res,404,{error:'Unknown worker action'});return;}json(res,200,{campaign:p});return;}
 if(u.pathname.startsWith('/api/')){if(req.method!=='POST'||!origins.has(req.headers.origin)||req.headers['content-type']!=='application/json'){json(res,403,{error:'Same-origin JSON POST required'});return;}let body='';for await(const chunk of req){body+=chunk;if(body.length>8000){json(res,413,{error:'Request too large'});return;}}const b=JSON.parse(body);let p;if(u.pathname==='/api/approve')p=await workflow.approve(b.id,b.revision);else if(u.pathname==='/api/feedback')p=await workflow.feedback(b.id,b.note);else{json(res,404,{error:'Unknown action'});return;}json(res,200,{campaign:p,workflow:workflow.view()});return;}
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);res.end();return;}
 let name=decodeURIComponent(u.pathname);if(name==='/'){res.writeHead(302,{Location:'/src/index.html'});res.end();return;}
 // Never expose runtime records, configuration, source control or secrets (see static-guard.mjs).
 const file=safeStaticPath(root,u.pathname);if(!file){res.writeHead(404);res.end();return;}
 const data=await readFile(file),headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Content-Security-Policy':"frame-ancestors 'none'",'Cache-Control':'no-store','Accept-Ranges':'bytes'};
 const range=req.headers.range;if(range){const m=/^bytes=(\d+)-(\d*)$/.exec(range);const start=m?Number(m[1]):-1,end=m&&m[2]?Math.min(Number(m[2]),data.length-1):data.length-1;if(start<0||start>=data.length||end<start){res.writeHead(416,{'Content-Range':'bytes */'+data.length});res.end();return;}res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${data.length}`,'Content-Length':end-start+1});res.end(req.method==='HEAD'?undefined:data.subarray(start,end+1));return;}
 res.writeHead(200,{...headers,'Content-Length':data.length});res.end(req.method==='HEAD'?undefined:data);
 }catch(e){json(res,e.code==='ENOENT'?404:400,{error:String(e.message).slice(0,240)});}}).listen(port,'127.0.0.1',()=>console.log('San Fran Jado running at '+origin+' ('+(provider?'direct publishing adapter':'ChatGPT worker queue enabled; no instant publishing')+')'));
