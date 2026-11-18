// Stops the running San Fran Jado server (if any) so it can be started again on the newest version.
// Used by "Restart San Fran Jado.bat" and the daily 5:45 p.m. scheduled restart. Never touches .runtime records.
import {readFile} from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const rt=process.env.SEAJADO_RUNTIME?path.resolve(process.env.SEAJADO_RUNTIME):path.join(root,'.runtime');
const port=Number(process.env.PORT||4175);
const answering=async()=>{try{return (await fetch('http://127.0.0.1:'+port+'/api/version',{signal:AbortSignal.timeout(1000)})).ok}catch{return false}};
let pid=null;try{pid=JSON.parse(await readFile(path.join(rt,'server.lock'),'utf8')).pid}catch{}
if(!pid||!await answering()){console.log('San Fran Jado was not running.');process.exit(0)}
try{process.kill(pid)}catch(e){console.log('Could not stop the running app ('+e.code+'). Close its window by hand.');process.exit(1)}
for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,250));if(!await answering()){console.log('Stopped the running app.');process.exit(0)}}
console.log('The app did not stop in time. Close its window by hand.');process.exit(1);
