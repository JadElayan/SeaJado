// Turns finished slides into a video and sends the post to the owner's review desk. Never approves or publishes.
// Usage: node tools/finish-post.mjs <brief-id>      (needs the local server running, ffmpeg installed, and media/<id>-1.png ... saved from the desk)
import {readFile,stat} from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';import {spawnSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),id=process.argv[2];
if(!/^[a-z0-9-]{1,60}$/.test(id||''))throw Error('Usage: node tools/finish-post.mjs <brief-id>');
const mediaDir=process.env.SEAJADO_MEDIA?path.resolve(process.env.SEAJADO_MEDIA):path.join(root,'media');
const brief=JSON.parse(await readFile(path.join(root,'briefs',id+'.json'),'utf8'));
const rt=process.env.SEAJADO_RUNTIME?path.resolve(process.env.SEAJADO_RUNTIME):path.join(root,'.runtime');
const session=JSON.parse(await readFile(path.join(rt,'worker-session.json'),'utf8'));
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(session.origin))throw Error('Invalid local worker origin');
for(const s of brief.slides){try{await stat(path.join(mediaDir,id+'-'+s.n+'.png'));}catch{throw Error('Missing final slide '+id+'-'+s.n+'.png. Open the desk and press "Build final slides" first.');}}
const SECONDS=2.5,ff=spawnSync('ffmpeg',['-v','error','-y','-framerate',String(1/SECONDS),'-i',path.join(mediaDir,id+'-%d.png'),'-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2,fps=30,format=yuv420p','-c:v','libx264','-crf','20','-movflags','+faststart',path.join(mediaDir,id+'.mp4')],{encoding:'utf8'});
if(ff.status!==0)throw Error('ffmpeg failed: '+(ff.stderr||ff.error?.message||'is ffmpeg installed?'));
const wf=await (await fetch(session.origin+'/api/workflow')).json(),old=wf.campaigns.find(c=>c.id===id);let revision=1;
if(old){if(old.status!=='rework')throw Error('This post is already on the desk with status '+old.status+'. Nothing to import.');revision=old.revision+1;}
const campaign={id,revision,title:brief.title,account:brief.account,pillar:brief.pillar,style:'Photographic lifestyle · AI-generated images (ChatGPT) · text added by Meiya',media:['/media/'+id+'.mp4'],images:brief.slides.map(s=>'/media/'+id+'-'+s.n+'.png'),caption:brief.caption,research:brief.research,hypothesis:brief.hypothesis,measurement:brief.measurement,
 checks:[...brief.checks,`${brief.slides.length}-slide video, ${(brief.slides.length*SECONDS).toFixed(1)} seconds, no audio (no music license claimed).`],brief:brief.brief+' Slides: '+brief.slides.map(s=>s.t).join(' / '),provenance:brief.provenance,aiDisclosure:brief.aiDisclosure!==false,submittedBy:brief.submittedBy};
const r=await fetch(session.origin+'/api/worker/import',{method:'POST',headers:{'Content-Type':'application/json','X-Seajado-Worker':session.token},body:JSON.stringify({campaign})}),d=await r.json();
if(!r.ok)throw Error(d.error);console.log('Imported for owner review: '+d.campaign.id+' revision '+d.campaign.revision+' status '+d.campaign.status+' (not approved)');
