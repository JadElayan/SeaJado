// Rescue photos that were added in the app the OLD way (written into the tracked docs/brand/asset-manifest.json).
// Those edits made the copy "dirty", so the auto-updater refused to update. This moves each added photo into the
// private list (.runtime/owner-photos.json, numbered from 1001), then restores the tracked files so updates work again.
//
//   node tools/rescue-photos.mjs                 rescue photos added in THIS copy, then restore the tracked files
//   node tools/rescue-photos.mjs "<old folder>"  bring photos AND private records (.runtime) over from an older copy
//   node tools/rescue-photos.mjs --from-stash    after `git stash push -- docs/brand` and `git pull`: rescue from the stash, then drop it
//
// It never deletes a photo file and never overwrites an existing private record.
import {execFileSync} from 'node:child_process';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
import {existsSync,readFileSync,mkdirSync,copyFileSync,readdirSync,statSync} from 'node:fs';
import {readOwner,writeOwner,OWNER_ID_START} from '../server/photos.mjs';
const here=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const list=m=>Array.isArray(m)?m:(m&&m.assets)||[];
const slug=s=>String(s||'photo').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'photo';
function copyTree(src,dst,copied){for(const n of readdirSync(src)){const a=path.join(src,n),b=path.join(dst,n);if(statSync(a).isDirectory()){mkdirSync(b,{recursive:true});copyTree(a,b,copied)}else if(!existsSync(b)){mkdirSync(path.dirname(b),{recursive:true});copyFileSync(a,b);copied.push(path.relative(dst,b))}}}

export async function rescue({root=here,from=null,restore=true,fromStash=false}={}){
  const rt=process.env.SEAJADO_RUNTIME?path.resolve(process.env.SEAJADO_RUNTIME):path.join(root,'.runtime'),git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']});
  const isGit=existsSync(path.join(root,'.git'));const out={moved:[],records:[],restored:false,notes:[]};
  const src=from?path.resolve(from):root,srcFile=path.join(src,'docs/brand/asset-manifest.json');let source;
  if(fromStash){try{source=list(JSON.parse(git('show','stash@{0}:docs/brand/asset-manifest.json')))}catch{out.notes.push('No saved photo list found (git stash is empty).');return out}}
  else{if(!existsSync(srcFile)){out.notes.push('No photo list found in '+src+'.');return out}source=list(JSON.parse(readFileSync(srcFile,'utf8')))}
  let base;try{base=from?list(JSON.parse(readFileSync(path.join(root,'docs/brand/asset-manifest.json'),'utf8'))):isGit?list(JSON.parse(git('show','HEAD:docs/brand/asset-manifest.json'))):[]}catch{base=[]}
  const own=await readOwner(rt),known=new Set([...base,...own.photos].map(a=>a.sha256||a.file));
  let next=Math.max(OWNER_ID_START-1,...base.map(a=>Number(a.id)||0),...own.photos.map(a=>Number(a.id)||0))+1;
  for(const a of source){if(known.has(a.sha256||a.file))continue;
    const id=next++,e={...a,id,rescuedFrom:a.id,local:true};
    if(a.file&&existsSync(path.join(src,a.file))){const f='photos/rescued/'+id+'-'+path.basename(a.file);mkdirSync(path.dirname(path.join(rt,f)),{recursive:true});copyFileSync(path.join(src,a.file),path.join(rt,f));e.file='.runtime/'+f}
    if(a.crop&&existsSync(path.join(src,a.crop))){const c='media/photo-'+id+'-'+slug(a.description).slice(0,30)+'.jpg';copyFileSync(path.join(src,a.crop),path.join(root,c));e.crop=c}else e.crop=null;
    own.photos.push(e);known.add(a.sha256||a.file);out.moved.push({from:a.id,to:id,scent:a.scent||null,description:String(a.description||'').slice(0,80)})}
  if(out.moved.length)await writeOwner(rt,own);
  if(from&&existsSync(path.join(src,'.runtime'))){mkdirSync(rt,{recursive:true});copyTree(path.join(src,'.runtime'),rt,out.records)}
  if(fromStash&&isGit){git('stash','drop');out.notes.push('Removed the saved copy of the old photo list.')}
  else if(!from&&restore&&isGit){const dirty=git('status','--porcelain','--untracked-files=no').split('\n').filter(Boolean).map(l=>l.replace(/^\s*\S+\s+/,''));
    const ours=['docs/brand/asset-manifest.json','docs/brand/derivatives.json'].filter(f=>dirty.includes(f));if(ours.length){git('checkout','--',...ours);out.restored=true}}
  return out}

if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const arg=process.argv[2]||null,fromStash=arg==='--from-stash',from=fromStash?null:arg;
  rescue({from,fromStash}).then(r=>{
    if(r.moved.length)console.log('Moved '+r.moved.length+' of your photos into your private photo list: '+r.moved.map(m=>m.from+' → '+m.to+(m.scent?' (No.'+m.scent+')':'')).join(', ')+'.');else console.log('No photos needed moving.');
    if(r.records.length)console.log('Copied '+r.records.length+' private record files from the old folder (nothing existing was overwritten).');
    if(r.restored)console.log('Restored the project photo list, so updates work again.');
    for(const n of r.notes)console.log(n);
  }).catch(e=>{console.log('Rescue stopped: '+e.message);process.exitCode=1});}
