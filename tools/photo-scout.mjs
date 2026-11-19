// Photo scout: real photos of THINGS (green tea, matcha, jasmine flowers, mandarins, a gift box…) for slide 1 of a post,
// instead of AI pictures. It searches Openverse (openverse.org: Flickr, Wikimedia and other libraries) and keeps only photos
// that anyone may use commercially with no credit or permission: CC0 and public domain. Our candle always comes from our own photos.
//
//   node tools/photo-scout.mjs search "green tea" [more words]     list up to 12 candidates (portrait first)
//   node tools/photo-scout.mjs get <id> "<what it shows>" [--library]
//        download one into media/ and record it with its source and licence.
//        Default: the private photo list on this computer (.runtime/owner-photos.json).
//        --library: the shared library in docs/brand (only when committing it to GitHub, e.g. Claude).
//
// Rules (owner, 2026-11-19): no brand logos or packaging (another company's product photos are theirs, whatever the licence),
// no recognisable people, nothing that looks like an ad. Look at every photo before using it.
import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {writeFileSync,readFileSync,existsSync,mkdirSync} from 'node:fs';import {createHash} from 'node:crypto';
import {readOwner,writeOwner,OWNER_ID_START} from '../server/photos.mjs';
const root=process.env.SEAJADO_ROOT?path.resolve(process.env.SEAJADO_ROOT):path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const API='https://api.openverse.org/v1/images/',FREE=['cc0','pdm'];
const slug=s=>String(s||'photo').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'photo';

const fetchRetry=async(u,o={})=>{let r;for(let t=0;t<4;t++){try{r=await fetch(u,{headers:{'User-Agent':'san-fran-jado-photo-scout'},signal:AbortSignal.timeout(30000),...o})}catch{r=null}if(r&&(r.ok||r.status===404))return r;await new Promise(z=>setTimeout(z,2000*(t+1)))}return r||{ok:false,status:0}};
export async function search(q,{size=12,tall=true}={}){
  const u=new URL(API);u.searchParams.set('q',q);u.searchParams.set('license',FREE.join(','));u.searchParams.set('page_size',String(size));u.searchParams.set('mature','false');if(tall)u.searchParams.set('aspect_ratio','tall');
  let r;for(let t=0;t<4;t++){try{r=await fetch(u,{headers:{'User-Agent':'san-fran-jado-photo-scout'},signal:AbortSignal.timeout(30000)})}catch{r=null}if(r&&r.ok)break;await new Promise(z=>setTimeout(z,2000*(t+1)))}
  if(!r||!r.ok)throw Error('The photo library did not answer'+(r?' ('+r.status+')':'')+'. Try again in a minute.');
  const d=await r.json();let res=(d.results||[]).filter(x=>FREE.includes(String(x.license).toLowerCase()));
  if(tall&&res.length<4)res=[...res,...(await search(q,{size,tall:false}))].filter((x,i,a)=>a.findIndex(y=>y.id===x.id)===i);
  return res.map(x=>({id:x.id,title:x.title,url:x.url,thumbnail:x.thumbnail,width:x.width,height:x.height,creator:x.creator||null,license:String(x.license).toUpperCase()+' '+(x.license_version||''),licenseUrl:x.license_url,source:x.source||x.provider,page:x.foreign_landing_url}))}

export async function get(id,note,{library=false}={}){
  if(!/^[0-9a-f-]{36}$/.test(String(id)))throw Error('Use the id printed by search');
  const r=await fetchRetry(API+id+'/');if(!r.ok)throw Error('Photo '+id+' not found');const x=await r.json();
  if(!FREE.includes(String(x.license).toLowerCase()))throw Error('That photo is not CC0 or public domain, so it cannot be used without permission.');
  const img=await fetchRetry(x.url);if(!img.ok)throw Error('Could not download the photo');const buf=Buffer.from(await img.arrayBuffer());
  if(!(buf[0]===0xff&&buf[1]===0xd8))throw Error('That photo is not a JPEG; pick another one.');
  const sha=createHash('sha256').update(buf).digest('hex'),desc=String(note||x.title||'').slice(0,200);
  const entry={description:desc,sha256:sha,scent:null,notOurProduct:true,aiGenerated:false,needsReview:false,exactDuplicateOf:null,
    provenance:'Real photo from '+(x.source||x.provider)+' via Openverse, '+String(x.license).toUpperCase()+' '+(x.license_version||'')+(x.creator?' by '+x.creator:'')+': free for commercial use, no credit or permission needed. Page: '+x.foreign_landing_url,
    use:'Picture of the thing a post compares the candle to (slide 1). Not our product.',source:{site:x.source||x.provider,page:x.foreign_landing_url,creator:x.creator||null,license:x.license,licenseUrl:x.license_url,openverseId:x.id,title:x.title||null}};
  if(library){const mf=path.join(root,'docs/brand/asset-manifest.json'),raw=readFileSync(mf,'utf8'),m=JSON.parse(raw),list=Array.isArray(m)?m:m.assets;
    if(list.some(a=>a.sha256===sha))throw Error('Already in the library');const nid=Math.max(0,...list.map(a=>Number(a.id)||0).filter(n=>n<OWNER_ID_START))+1,crop='media/photo-'+nid+'-'+slug(desc)+'.jpg';
    writeFileSync(path.join(root,crop),buf);list.push({id:nid,file:crop,width:x.width,height:x.height,...entry,crop});writeFileSync(mf,JSON.stringify(m,null,1)+'\n');return{id:nid,crop,...entry}}
  const rt=process.env.SEAJADO_RUNTIME?path.resolve(process.env.SEAJADO_RUNTIME):path.join(root,'.runtime'),own=await readOwner(rt);
  if(own.photos.some(a=>a.sha256===sha))throw Error('Already in your photo list');
  const nid=Math.max(OWNER_ID_START-1,...own.photos.map(a=>Number(a.id)||0))+1,crop='media/photo-'+nid+'-'+slug(desc)+'.jpg';
  mkdirSync(path.join(root,'media'),{recursive:true});writeFileSync(path.join(root,crop),buf);const e={id:nid,file:crop,width:x.width,height:x.height,...entry,crop,local:true};own.photos.push(e);await writeOwner(rt,own);return e}

if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const [cmd,...rest]=process.argv.slice(2);
  try{
    if(cmd==='search'){const q=rest.join(' ');if(!q)throw Error('Say what to look for, e.g. search "green tea"');const res=await search(q);
      if(!res.length)console.log('Nothing free to use for “'+q+'”. Try other words.');
      res.forEach((x,i)=>console.log((i+1)+'. '+x.id+'  '+(x.title||'(untitled)')+'  ['+x.width+'×'+x.height+', '+x.license.trim()+', '+x.source+']\n   look: '+x.url))}
    else if(cmd==='get'){const library=rest.includes('--library'),[id,note]=rest.filter(a=>a!=='--library');const e=await get(id,note,{library});console.log('Saved as photo '+e.id+': '+e.crop+'\n'+e.provenance)}
    else console.log('Usage:\n  node tools/photo-scout.mjs search "green tea"\n  node tools/photo-scout.mjs get <id> "<what it shows>" [--library]');
  }catch(e){console.log('Photo scout: '+e.message);process.exitCode=1}}
