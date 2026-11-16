import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {createHash,randomUUID} from 'node:crypto';
import path from 'node:path';
export const monthKey=(d=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit'}).format(d);
export class Workflow {
 constructor(file,seed,provider=null){this.file=file;this.seed=seed;this.provider=provider;this.chain=Promise.resolve();}
 async init(){try{this.state=JSON.parse(await readFile(this.file,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;this.state=structuredClone(this.seed);await this.save();} // uncertain writes never auto-retry after restart
  for(const p of this.state.campaigns)if(p.status==='publishing'){p.status='uncertain';p.error='Publishing was interrupted. Reconcile with Metricool before retrying.';}await this.save();return this;}
 async save(){await mkdir(path.dirname(this.file),{recursive:true});const tmp=this.file+'.tmp';await writeFile(tmp,JSON.stringify(this.state,null,2));await rename(tmp,this.file);}
 quota(){const q=this.state.quota,month=monthKey();if(q.month!==month)return {...q,remaining:null,stale:true,reason:'New month: verify Metricool balance before publishing.'};const reserved=this.state.campaigns.filter(p=>p.reservationMonth===month&&['publishing','scheduled','published','uncertain'].includes(p.status)).length;return {...q,reserved,remaining:Math.max(0,q.limit-q.baselineUsed-reserved),stale:true,reason:'Verified baseline plus this desk’s reservations; external posts require reconciliation.'};}
 view(){return {...this.state,quota:this.quota(),publishing:{configured:!!this.provider,reason:this.provider?null:'Metricool is connected to ChatGPT, but this website has no authorized publishing adapter. No post will be sent.'}};}
 event(from,to,label,campaignId){this.state.events.push({id:randomUUID(),at:new Date().toISOString(),from,to,label,campaignId});}
 mutate(fn){const p=this.chain.then(fn);this.chain=p.catch(()=>{});return p;}
 approve(id,revision){return this.mutate(async()=>{const p=this.state.campaigns.find(p=>p.id===id);if(!p)throw Error('Unknown campaign');if(p.revision!==revision)throw Error('The campaign changed. Review the latest revision.');
  if(['publishing','scheduled','published','uncertain'].includes(p.status))return p;
  if(p.status==='rework')throw Error('Campaign was sent back. A revised campaign must be reviewed.');
  if(!p.ready||!p.media.length||!p.research.length)throw Error('Final media, research and quality checks are required.');
  if(!this.provider){p.error=this.view().publishing.reason;this.event('owner','sam','Approval blocked: publishing connection missing',id);await this.save();return p;}
  if(this.quota().remaining===null||this.quota().remaining<1)throw Error('No verified remaining monthly allowance.');
  p.status='publishing';p.error=null;p.reservationMonth=monthKey();p.idempotencyKey=createHash('sha256').update(p.id+':'+revision).digest('hex');this.event('owner','sam','Approved exact revision '+revision,id);await this.save();
  try{const result=await this.provider.publish(structuredClone(p));if(!['scheduled','published'].includes(result.status)||!result.providerId)throw Error('Provider did not confirm a valid publishing result');if(result.status==='published'&&!/^https:\/\/(www\.)?tiktok\.com\//.test(result.url||''))throw Error('No verified TikTok publication URL');p.status=result.status;p.providerId=result.providerId;p.url=result.url||null;p.publishedAt=result.status==='published'?new Date().toISOString():null;this.event('sam','gabby',result.status==='published'?'Publication confirmed':'Scheduled; publication pending',id);}
  catch(e){p.status='uncertain';p.error='Provider result uncertain. Check Metricool before retrying. Do not resubmit until reconciled.';this.event('sam','owner','Publishing needs reconciliation',id);}await this.save();return p;});}
 feedback(id,note){return this.mutate(async()=>{const p=this.state.campaigns.find(p=>p.id===id);if(!p)throw Error('Unknown campaign');if(['publishing','scheduled','published','uncertain'].includes(p.status))throw Error('Cannot edit a submitted publishing request');p.status='rework';p.feedback=String(note).slice(0,2000);this.event('owner','james','Revision requested: '+p.feedback,id);await this.save();return p;});}
}
