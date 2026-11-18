// Audience listener and comment-reply drafts. Private records in .runtime; comment text only, never usernames.
import {readFile,writeFile,rename,mkdir} from 'node:fs/promises';import path from 'node:path';import {createHash} from 'node:crypto';
const DATE=/^\d{4}-\d{2}-\d{2}$/;
const only=(o,keys,where)=>{if(!o||typeof o!=='object'||Array.isArray(o))throw Error(where+' must be an object');for(const k of Object.keys(o))if(!keys.includes(k))throw Error(where+': field "'+k+'" is not allowed (no usernames or customer details)');};
const redact=t=>String(t||'').replace(/@[A-Za-z0-9_.]{2,30}/g,'@…');
const today=()=>new Date().toISOString().slice(0,10);
async function load(f,d){try{return JSON.parse(await readFile(f,'utf8'))}catch(e){if(e.code==='ENOENT')return d;throw e}}
async function save(f,v){await mkdir(path.dirname(f),{recursive:true});await writeFile(f+'.tmp',JSON.stringify(v,null,1));await rename(f+'.tmp',f)}
export class Listening{constructor(dir,{replyCheck,products}){this.af=path.join(dir,'audience.json');this.rf=path.join(dir,'replies.json');this.replyCheck=replyCheck;this.products=products;}
 audience(){return load(this.af,null)}
 async putAudience(b){only(b,['checkedOn','method','questions'],'Audience import');if(!DATE.test(b.checkedOn||'')||b.checkedOn>today())throw Error('checkedOn must be the date you read the comments');
  if(typeof b.method!=='string'||b.method.trim().length<20)throw Error('method must say where the comments came from, at least 20 characters');
  if(!Array.isArray(b.questions)||!b.questions.length||b.questions.length>30)throw Error('questions must be a list of 1 to 30');
  const questions=b.questions.map((q,i)=>{only(q,['q','count','source'],'questions['+i+']');if(typeof q.q!=='string'||!q.q.trim()||q.q.length>160)throw Error('questions['+i+'].q must be a short question');if(!Number.isInteger(q.count)||q.count<1||q.count>1e6)throw Error('questions['+i+'].count must be a whole number of comments');return{q:redact(q.q.trim()),count:q.count,source:['tiktok','instagram','email','other'].includes(q.source)?q.source:'tiktok'}}).sort((a,b)=>b.count-a.count);
  const rec={checkedOn:b.checkedOn,method:b.method.slice(0,500),questions};await save(this.af,rec);return rec}
 async replies(){return load(this.rf,{lastRun:null,drafts:[]})}
 async putReplies(b){only(b,['checkedOn','drafts'],'Reply import');if(!DATE.test(b.checkedOn||'')||b.checkedOn>today())throw Error('checkedOn must be today or earlier');
  if(!Array.isArray(b.drafts)||b.drafts.length>50)throw Error('drafts must be a list of at most 50');const cur=await this.replies(),products=await this.products();let added=0;
  for(const [i,d] of b.drafts.entries()){only(d,['postUrl','comment','reply'],'drafts['+i+']');if(!/^https:\/\/(www\.)?tiktok\.com\//.test(d.postUrl||''))throw Error('drafts['+i+'].postUrl must be the TikTok post link');
   if(typeof d.comment!=='string'||!d.comment.trim()||d.comment.length>300)throw Error('drafts['+i+'].comment must be the comment text (300 characters at most)');if(typeof d.reply!=='string')throw Error('drafts['+i+'].reply is required');
   const comment=redact(d.comment.trim()),id=createHash('sha256').update(d.postUrl+'|'+comment).digest('hex').slice(0,12);if(cur.drafts.some(x=>x.id===id))continue;
   const check=this.replyCheck(d.reply,products);cur.drafts.push({id,postUrl:d.postUrl,comment,reply:d.reply.trim(),issues:check.issues,status:'pending',addedOn:b.checkedOn});added++}
  cur.lastRun=b.checkedOn;cur.drafts=cur.drafts.slice(-300);await save(this.rf,cur);return{added,pending:cur.drafts.filter(x=>x.status==='pending').length}}
 async mark(id,status,reply){if(!['done','skipped','pending'].includes(status))throw Error('status must be done or skipped');const cur=await this.replies(),d=cur.drafts.find(x=>x.id===id);if(!d)throw Error('Unknown reply draft');
  if(typeof reply==='string'&&reply.trim()){d.reply=reply.trim().slice(0,300);d.issues=this.replyCheck(d.reply,await this.products()).issues}d.status=status;d.updatedOn=today();await save(this.rf,cur);return d}}
