// Conviction Desk from the command line (the app shows the same records in the Conviction building).
//
//   node tools/conviction.mjs import "<handoff .zip or folder>" [--replace]
//        Loads HANDOFF.md, AGENCY-PROMPT.md and the images. Every post starts "In review".
//        The ambassador brief PDF is never copied (it stays internal). Robinhood outreach does not go into the
//        Conviction building: its contacts go to Personal HQ → Career → Outreach, so nobody is contacted twice.
//   node tools/conviction.mjs add <posts.json>     Claude or ChatGPT adds drafts (a list of {title, channel, caption, alt, evidence, missingAsset, referral}).
//   node tools/conviction.mjs apply <changes.json>  Referral link, caption edits and skips in one go (all stay in review).
//   node tools/conviction.mjs list                 What is on the desk.
// Nothing here posts, schedules or sends anything. Records live in .runtime/ on this computer.
import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {readFile} from 'node:fs/promises';
import {ConvictionStore,PersonalStore,readHandoff} from '../server/buildings.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),rt=process.env.SEAJADO_RUNTIME?path.resolve(process.env.SEAJADO_RUNTIME):path.join(root,'.runtime');

/* Robinhood contacts from the handoff's outreach table → Personal HQ career outreach. */
export function outreachContacts(md){const i=md.search(/^## Robinhood outreach/mi);if(i<0)return[];const part=md.slice(i).split(/\n(?=## )/)[0],out=[];
  for(const line of part.split('\n')){if(!/^\|/.test(line)||/^\|\s*-/.test(line)||/Contact\s*\|/.test(line))continue;const c=line.split('|').slice(1,-1).map(x=>x.trim());if(c.length<3)continue;
   const [name,role]=c[0].split(/,\s*/);out.push({name,company:'Robinhood',role:role||'',url:/^https:\/\//.test(c[1])?c[1]:'',status:/sent and verified/i.test(c[2])?'messaged':'to contact',note:c[2]})}
  return out}

/* Apply edits in one go (nothing is approved, scheduled or posted):
   {"referralUrl":"https://…", "posts":[{"title":"Gold","caption":"…","referral":true}], "skip":["Announcement"]}
   Captions are matched by post title; a disclosure line in the caption is dropped because the app adds
   "I may earn from qualifying referrals" with your link itself. Posts already scheduled or posted are left alone. */
export async function applyChanges(store,j){const out=[];
  if(j.referralUrl!=null){await store.act({action:'referral',url:String(j.referralUrl).trim()});out.push(j.referralUrl?'Referral link saved.':'Referral link removed.')}
  const s=await store.get(),find=t=>{const k=String(t||'').toLowerCase().trim(),m=s.posts.filter(p=>p.title.toLowerCase()===k);if(m.length===1)return m[0];const n=s.posts.filter(p=>p.title.toLowerCase().includes(k)||k.includes(p.title.toLowerCase()));return n.length===1?n[0]:null};
  for(const e of j.posts||[]){const p=find(e.title);if(!p){out.push('No post called “'+e.title+'”: skipped.');continue}
   if(['scheduled','posted'].includes(p.status)){out.push('“'+p.title+'” is already '+p.status+': left as it is.');continue}
   if(e.caption!=null){const cap=String(e.caption).replace(/\s*I may earn from qualifying referrals[^\n]*$/i,'').trim();await store.act({action:'caption',id:p.id,caption:cap,alt:e.alt!=null?e.alt:undefined})}
   if(e.referral!=null)await store.act({action:'referral-line',id:p.id,on:!!e.referral});out.push('Updated “'+p.title+'” (in review).')}
  for(const t of j.skip||[]){const p=find(t);if(!p){out.push('No post called “'+t+'” to skip.');continue}if(p.status!=='skipped'){await store.act({action:'skip',id:p.id});out.push('Skipped “'+p.title+'”.')}}
  const v=await store.view();for(const p of v.posts.filter(x=>!['skipped','posted'].includes(x.status)))out.push('· '+p.title+': '+p.xLength+'/280'+(p.issues.length?' · '+p.issues[0]:' · ready to approve'));
  return out}
export async function run(argv,{runtime=rt,log=console.log}={}){const [cmd,...rest]=argv,store=new ConvictionStore(runtime);
  if(cmd==='import'){const src=rest.find(a=>!a.startsWith('--'));if(!src)throw Error('Say where the handoff is: node tools/conviction.mjs import "<zip or folder>"');
   const files=await readHandoff(path.resolve(src)),r=await store.importHandoff(files,{replace:rest.includes('--replace')});
   log('Conviction Desk: '+r.posts+' new post'+(r.posts===1?'':'s')+' in review, '+r.evidence+' evidence rows, '+r.backtests+' backtests to run.');
   if(r.images.length)log('Images: '+r.images.join(', ')+'.');for(const s of r.skipped)log('Not imported: '+s+'.');
   const md=files['HANDOFF.md'].toString('utf8'),contacts=outreachContacts(md);
   if(contacts.length){const p=new PersonalStore(runtime);let n=0;for(const c of contacts){try{await p.act({action:'contact-add',...c});n++}catch(e){if(!/Already/.test(e.message))throw e}}
    log('Career outreach (Personal HQ): '+n+' Robinhood contact'+(n===1?'':'s')+' added, '+(contacts.length-n)+' already there. Kept out of the Conviction building.')}
   return r}
  if(cmd==='add'){const f=rest[0];if(!f)throw Error('Give the JSON file: node tools/conviction.mjs add posts.json');const j=JSON.parse(await readFile(path.resolve(f),'utf8')),list=Array.isArray(j)?j:j.posts;
   const ids=await store.addPosts(list);log('Added '+ids.length+' draft'+(ids.length===1?'':'s')+' to the Conviction Desk, all in review: '+ids.join(', '));return ids}
  if(cmd==='apply'){const f=rest[0];if(!f)throw Error('Give the JSON file: node tools/conviction.mjs apply changes.json');const j=JSON.parse((await readFile(path.resolve(f),'utf8')).replace(/^\uFEFF/,''));const r=await applyChanges(store,j);r.forEach(m=>log(m));return r}
  if(cmd==='list'){const v=await store.view();for(const p of v.posts)log('['+p.status+'] '+p.channel+' · '+p.title+(p.day?' · '+p.day+(p.time?' '+p.time:''):'')+(p.issues.length?'  ⚠ '+p.issues[0]:''));
   log('This week: '+v.week.tracker.goals.map(g=>g.label+' '+g.value+'/'+g.target).join(' · '));return v}
  log('Usage:\n  node tools/conviction.mjs import "<handoff .zip or folder>" [--replace]\n  node tools/conviction.mjs add <posts.json>\n  node tools/conviction.mjs apply <changes.json>\n  node tools/conviction.mjs list')}

if(import.meta.url===pathToFileURL(process.argv[1]||'').href)run(process.argv.slice(2)).catch(e=>{console.log('Conviction Desk: '+e.message);process.exitCode=1});
