// Conviction Desk from the command line (the app shows the same records in the Conviction building).
//
//   node tools/conviction.mjs import "<handoff .zip or folder>" [--replace]
//        Loads HANDOFF.md, AGENCY-PROMPT.md and the images. Every post starts "In review".
//        The ambassador brief PDF is never copied (it stays internal). Robinhood outreach does not go into the
//        Conviction building: its contacts go to Personal HQ → Career → Outreach, so nobody is contacted twice.
//   node tools/conviction.mjs add <posts.json>     Claude or ChatGPT adds drafts (a list of {title, channel, caption, alt, evidence, missingAsset, referral}).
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
  if(cmd==='list'){const v=await store.view();for(const p of v.posts)log('['+p.status+'] '+p.channel+' · '+p.title+(p.day?' · '+p.day+(p.time?' '+p.time:''):'')+(p.issues.length?'  ⚠ '+p.issues[0]:''));
   log('This week: '+v.week.tracker.goals.map(g=>g.label+' '+g.value+'/'+g.target).join(' · '));return v}
  log('Usage:\n  node tools/conviction.mjs import "<handoff .zip or folder>" [--replace]\n  node tools/conviction.mjs add <posts.json>\n  node tools/conviction.mjs list')}

if(import.meta.url===pathToFileURL(process.argv[1]||'').href)run(process.argv.slice(2)).catch(e=>{console.log('Conviction Desk: '+e.message);process.exitCode=1});
