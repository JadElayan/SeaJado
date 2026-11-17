// Marcus's tracker, kept on the owner's computer (.runtime/tracker.json) instead of one browser's storage.
// Rows hold post facts and metrics only; anything shaped like customer data is refused.
import {readFile,writeFile,rename,mkdir} from 'node:fs/promises';import path from 'node:path';
const KEYS=new Set(['id','url','date','show','pillar','account','hookType','hook','caption','images','slideCount','cta','views','likes','comments','shares','saves','visits','clicks','orders','revenue','salesNote']);
export function cleanTracker(rows){if(!Array.isArray(rows)||rows.length>5000)throw Error('Tracker must be a list of at most 5000 posts');
 return rows.map((r,i)=>{if(!r||typeof r!=='object'||Array.isArray(r))throw Error('Row '+i+' must be an object');const o={};
  for(const [k,v] of Object.entries(r)){if(!KEYS.has(k))throw Error('Row '+i+': field "'+k+'" is not a tracker field');
   if(k==='images'){if(!Array.isArray(v)||v.length>30)throw Error('Row '+i+': images must be a short list');o[k]=v.map(x=>String(x).slice(0,80));}
   else if(typeof v==='number'){if(!Number.isFinite(v)||v<0)throw Error('Row '+i+': '+k+' must be a non-negative number');o[k]=v;}
   else o[k]=String(v??'').slice(0,k==='caption'?2200:400);}
  if(!o.id)throw Error('Row '+i+' needs an id');return o;});}
export class TrackerStore{constructor(file){this.file=file;}
 async get(){try{return JSON.parse(await readFile(this.file,'utf8'));}catch(e){if(e.code==='ENOENT')return null;throw e;}}
 async put(rows){const clean={rows:cleanTracker(rows),savedAt:new Date().toISOString()};await mkdir(path.dirname(this.file),{recursive:true});await writeFile(this.file+'.tmp',JSON.stringify(clean,null,1));await rename(this.file+'.tmp',this.file);return clean;}}
