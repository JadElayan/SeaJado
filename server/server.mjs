import http from 'node:http';import {readFile,mkdir} from 'node:fs/promises';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {Workflow} from './workflow.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),port=Number(process.env.PORT||4173),origin='http://127.0.0.1:'+port;
await mkdir(path.join(root,'.runtime'),{recursive:true});const seed=JSON.parse(await readFile(path.join(root,'server/seed.json'),'utf8'));
// Adapter is operator-configured, server-side only. No browser-supplied URLs, tokens or executable paths.
let provider=null;
if(process.env.SEAJADO_PUBLISH_ADAPTER){const a=await import(pathToFileURL(path.resolve(process.env.SEAJADO_PUBLISH_ADAPTER)));provider=await a.createProvider();}
const workflow=await new Workflow(path.join(root,'.runtime/workflow.json'),seed,provider).init();
const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4'};
http.createServer(async(req,res)=>{try{
 const host=req.headers.host;if(host!=='127.0.0.1:'+port){json(res,403,{error:'Invalid host'});return;}
 const u=new URL(req.url,origin);
 if(u.pathname==='/api/workflow'&&req.method==='GET'){json(res,200,workflow.view());return;}
 if(u.pathname.startsWith('/api/')){if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json'){json(res,403,{error:'Same-origin JSON POST required'});return;}let body='';for await(const chunk of req){body+=chunk;if(body.length>8000){json(res,413,{error:'Request too large'});return;}}const b=JSON.parse(body);let p;if(u.pathname==='/api/approve')p=await workflow.approve(b.id,b.revision);else if(u.pathname==='/api/feedback')p=await workflow.feedback(b.id,b.note);else{json(res,404,{error:'Unknown action'});return;}json(res,200,{campaign:p,workflow:workflow.view()});return;}
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);res.end();return;}
 let name=decodeURIComponent(u.pathname);if(name==='/'){res.writeHead(302,{Location:'/src/index.html'});res.end();return;}
 // Never expose runtime records, configuration, source control or secrets.
 if(!/^\/(src\/|media\/|meiya-office\.html$)/.test(name)||name.split('/').some(x=>x==='..'||x.startsWith('.'))){res.writeHead(404);res.end();return;}
 const file=path.resolve(root,'.'+name);if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
 const data=await readFile(file),headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Content-Security-Policy':"frame-ancestors 'none'",'Cache-Control':'no-store','Accept-Ranges':'bytes'};
 const range=req.headers.range;if(range){const m=/^bytes=(\d+)-(\d*)$/.exec(range);const start=m?Number(m[1]):-1,end=m&&m[2]?Math.min(Number(m[2]),data.length-1):data.length-1;if(start<0||start>=data.length||end<start){res.writeHead(416,{'Content-Range':'bytes */'+data.length});res.end();return;}res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${data.length}`,'Content-Length':end-start+1});res.end(req.method==='HEAD'?undefined:data.subarray(start,end+1));return;}
 res.writeHead(200,{...headers,'Content-Length':data.length});res.end(req.method==='HEAD'?undefined:data);
 }catch(e){json(res,e.code==='ENOENT'?404:400,{error:String(e.message).slice(0,240)});}}).listen(port,'127.0.0.1',()=>console.log('Seajado running at '+origin+' (publishing '+(provider?'configured':'blocked: no adapter')+')'));
