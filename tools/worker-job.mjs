// Trusted local agent bridge. The token stays in this process; only public campaign data is printed.
import {readFile} from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const session=JSON.parse(await readFile(path.join(process.env.SEAJADO_RUNTIME?path.resolve(process.env.SEAJADO_RUNTIME):path.join(root,'.runtime'),'worker-session.json'),'utf8'));
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(session.origin))throw Error('Invalid local worker origin');
const [command,id,revisionOrFile]=process.argv.slice(2);let route,body;
if(command==='list'){const r=await fetch(session.origin+'/api/workflow');if(!r.ok)throw Error('Workflow unavailable');const d=await r.json();console.log(JSON.stringify({quota:d.quota,planning:d.campaigns.map(p=>({id:p.id,revision:p.revision,status:p.status,title:p.title})),jobs:d.campaigns.filter(p=>['queued','publishing','uncertain','scheduled'].includes(p.status)).map(p=>({...p,mediaLocalPaths:p.media.map(m=>{if(!/^\/media\/[a-zA-Z0-9_.-]+$/.test(m))throw Error('Unsafe media path');return path.join(root,m.slice(1));})}))},null,2));process.exit(0);}
if(command==='claim'){route='claim';body={id,revision:Number(revisionOrFile)};}
else if(command==='tasks'){const v=await (await fetch(session.origin+'/api/version')).json().catch(()=>null);if(v&&v.stale){console.log(JSON.stringify({stop:true,reason:'The running app is an older version than the files on disk ('+v.runningShort+' running). Ask the owner to close the app window and start it again, then run tasks again.'},null,2));process.exit(2);}const r=await fetch(session.origin+'/api/agency');if(!r.ok)throw Error('Agency state unavailable');const d=await r.json();console.log(JSON.stringify({version:v?v.runningShort:null,summary:d.summary,runOn:d.models&&d.models.worker?d.models.worker.chatgpt:null,modelRules:d.models?d.models.rules:[],worker:d.worker.map(t=>({id:t.id,desk:t.agent,text:t.text,command:t.command||null,model:t.model.chatgpt,why:t.model.why})),waitingOnOwner:d.you.map(t=>({id:t.id,text:t.text})),forClaude:d.claude.map(t=>({id:t.id,text:t.text})),posts:d.posts.map(p=>({id:p.id,stage:p.current,holder:p.holder,state:p.state,campaign:p.campaignStatus})),hold:d.hold},null,2));process.exit(0);}
else if(command==='audience'){route='audience';body=JSON.parse(await readFile(path.resolve(id),'utf8'));}
else if(command==='replies'){route='replies';body=JSON.parse(await readFile(path.resolve(id),'utf8'));}
else if(command==='photo'){route='photos';const f=path.resolve(id),buf=await readFile(f);if(!(buf[0]===0xff&&buf[1]===0xd8))throw Error('Save the photo as a JPEG (1080×1920)');body={image:'data:image/jpeg;base64,'+buf.toString('base64'),scent:revisionOrFile,note:process.argv.slice(5).join(' ')};}
else if(command==='emails'){route='emails';body={drafted:Number(id)};}
else if(command==='review-photo'){route='photo-review';if(!['ok','reject'].includes(revisionOrFile))throw Error('Usage: review-photo <id> ok|reject "<description or reason>" [01-04]');body={id:Number(id),ok:revisionOrFile==='ok',description:process.argv[5]||'',scent:process.argv[6]||null};}
else if(command==='sales'){route='sales';body=JSON.parse(await readFile(path.resolve(id),'utf8'));}
else if(command==='images'){const r=await fetch(session.origin+'/api/images');if(!r.ok)throw Error('Image queue unavailable');console.log(JSON.stringify(await r.json(),null,2));process.exit(0);}
else if(command==='image-claim'){route='images/claim';body={id};}
else if(command==='image-complete'){route='images/complete';const receipt=JSON.parse(await readFile(path.resolve(revisionOrFile),'utf8'));body={id,...receipt};}
else if(command==='image-block'){route='images/block';const receipt=JSON.parse(await readFile(path.resolve(revisionOrFile),'utf8'));body={id,...receipt};}
else if(command==='receipt'){route='receipt';const receipt=JSON.parse(await readFile(path.resolve(revisionOrFile),'utf8'));body={id,claimId:receipt.claimId,result:receipt.result};}
else if(command==='import'){route='import';body={campaign:JSON.parse(await readFile(path.resolve(id),'utf8'))};}
else throw Error('Use: tasks | photo <file.jpg> <01-04> "<description>" | sales <sales.json> | audience <audience.json> | replies <replies.json> | emails <count> | list | claim <id> <revision> | receipt <id> <receipt.json> | import <campaign.json> | images | image-claim <id> | image-complete <id> <receipt.json> | image-block <id> <receipt.json>');
const r=await fetch(session.origin+'/api/worker/'+route,{method:'POST',headers:{'Content-Type':'application/json','X-Seajado-Worker':session.token},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw Error(d.error);console.log(JSON.stringify(d,null,2));

