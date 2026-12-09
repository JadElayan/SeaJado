// The two buildings beside Meiya HQ. Both keep their records privately on the owner's computer (.runtime/), never in the project.
//  - Conviction Desk (left): campus ambassador posts for Conviction, worked like Meiya's pipeline but posted by Jad.
//    X posts are planned one per day for X's own scheduler (no X API: it is pay-per-use and needs a developer key).
//    LinkedIn and TikTok start as drafts Jad posts himself. Nothing is posted, scheduled or sent by the app.
//  - Personal HQ (right): reads Jad's Google Calendar (secret iCal address) and keeps a goals tracker and a weekly plan.
//    A daily Claude task already syncs Gmail and Canvas into that calendar; this building only reads it.
import {readFile,writeFile,rename,mkdir,readdir,stat,copyFile} from 'node:fs/promises';import path from 'node:path';import {inflateRawSync} from 'node:zlib';import {createHash,randomBytes} from 'node:crypto';

const atomic=async(file,data)=>{await mkdir(path.dirname(file),{recursive:true});await writeFile(file+'.tmp',JSON.stringify(data,null,1));await rename(file+'.tmp',file)};
const readJson=async(file,fallback)=>{try{return JSON.parse(await readFile(file,'utf8'))}catch(e){if(e.code==='ENOENT')return fallback;throw e}};
const id8=()=>randomBytes(4).toString('hex');
const str=(v,max=400)=>String(v??'').replace(/\r/g,'').slice(0,max);
const isDay=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s||''));
const pad=n=>String(n).padStart(2,'0');
export const dayKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
/* Weeks run Monday to Sunday; a week is named by its Monday (local time). */
export function weekStart(day){const d=day?new Date(day+'T12:00:00'):new Date();const k=(d.getDay()+6)%7;d.setDate(d.getDate()-k);return dayKey(d)}
export function weekDays(monday){const d=new Date(monday+'T12:00:00');return Array.from({length:7},(_,i)=>{const x=new Date(d);x.setDate(d.getDate()+i);return dayKey(x)})}

/* ---------------- Conviction Desk ---------------- */
export const REFERRAL_LINE='I may earn from qualifying referrals';
export const CHANNELS=['x','linkedin','tiktok','instagram'];
const STATUSES=['review','rework','approved','scheduled','posted','skipped'];
/* The text that would be posted: the caption, plus the referral line when the post carries one.
   [LINK] stays as it is until Jad gives the URL; then it goes right beside the disclosure. */
export function finalText(post,referralUrl){let t=str(post.caption,5000).trim();
  if(post.referral&&!t.includes(REFERRAL_LINE))t+='\n\n'+REFERRAL_LINE+': [LINK]';
  if(referralUrl)t=t.split('[LINK]').join(referralUrl);return t}
/* X counts every link as 23 characters. */
export const xLength=t=>[...String(t).replace(/https?:\/\/\S+/g,'x'.repeat(23))].length;
const STRATEGY_TAGS = new Map([
  ['navy fleet', '#PaperTrading'],
  ['micro s&p', '#FuturesTrading'],
  ['apple options', '#OptionsTrading'],
  ['oil to xle', '#Backtesting'],
  ['gold', '#Backtesting'],
]);

function addStrategyTag(post) {
  const tag = STRATEGY_TAGS.get(post.title.trim().toLowerCase());
  if (post.channel !== 'x' || !tag || !post.caption.trim()) return;
  const [body, ...disclosure] = post.caption.split(REFERRAL_LINE);
  if (/(^|\s)#[\p{L}\p{N}_]+/u.test(body)) return;
  const caption = body.trimEnd() + ' ' + tag
    + (disclosure.length ? '\n\n' + REFERRAL_LINE + disclosure.join(REFERRAL_LINE) : '');
  if (xLength(finalText({...post,caption},'https://example.com')) <= 280) post.caption = caption;
}
export function postIssues(post,referralUrl,assets=new Set()){const t=finalText(post,referralUrl),out=[];
  if(!t)out.push('No caption yet.');
  if(post.channel==='x'&&xLength(t)>280)out.push('Too long for X: '+xLength(t)+' of 280 characters.');
  if(t.includes('[LINK]'))out.push('Referral link still missing: [LINK] stays until you add your URL.');
  if(/\[LINK\]|https?:\/\//.test(t)&&/referral|\[LINK\]/i.test(t)&&!t.includes(REFERRAL_LINE))out.push('A referral link must sit beside “'+REFERRAL_LINE+'.”');
  if(post.image&&!assets.has(post.image))out.push('Image file not found: '+post.image+'.');
  if(!post.image&&!post.noImage)out.push('Missing asset: '+(post.missingAsset||'add an image or choose “post without an image”')+'.');
  if(post.image&&!str(post.alt).trim())out.push('Add alt text for the image.');
  return out}
const cleanPost=(p,now)=>{const o={id:/^[a-z0-9-]{3,60}$/.test(p.id||'')?p.id:'post-'+id8(),channel:CHANNELS.includes(p.channel)?p.channel:'x',title:str(p.title,120)||'Untitled',
  caption:str(p.caption,5000),image:p.image&&/^[A-Za-z0-9._-]{1,80}$/.test(p.image)?p.image:null,missingAsset:p.image?null:str(p.missingAsset,300)||null,noImage:!!p.noImage,
  alt:str(p.alt,1000),evidence:str(p.evidence,2000),referral:!!p.referral,status:STATUSES.includes(p.status)?p.status:'review',day:isDay(p.day)?p.day:null,time:/^\d{2}:\d{2}$/.test(p.time||'')?p.time:null,
  url:p.url&&/^https:\/\//.test(p.url)?str(p.url,300):null,note:str(p.note,600),source:str(p.source,120)||null,createdAt:p.createdAt||now,updatedAt:now};return o};

export class ConvictionStore{
 constructor(runtimeDir){this.dir=path.join(runtimeDir,'conviction');this.file=path.join(runtimeDir,'conviction.json');this.assets=path.join(this.dir,'assets')}
 empty(){return{instructions:'',instructionsSource:null,referralUrl:null,posts:[],evidence:[],backtests:[],links:[],weeks:{},importedAt:null}}
 async get(){
  const state = await readJson(this.file,this.empty());
  if (!state.strategyTagsMigrated) {
   for (const post of state.posts) {
    if (post.source === 'handoff:' + post.title && ['review','rework'].includes(post.status)) addStrategyTag(post);
   }
   state.strategyTagsMigrated = true;
  }
  return state;
 }
 async save(s){await atomic(this.file,s);return s}
 async assetList(){try{return(await readdir(this.assets)).filter(f=>/\.(png|jpe?g)$/i.test(f))}catch{return[]}}
 async assetPath(name){if(!/^[A-Za-z0-9._-]{1,80}\.(png|jpe?g)$/i.test(name||''))throw Error('Unknown image');const f=path.join(this.assets,name);await stat(f);return f}
 async view(){const s=await this.get(),assets=new Set(await this.assetList()),wk=weekStart(),days=weekDays(wk);
  const posts=s.posts.map(p=>({...p,text:finalText(p,s.referralUrl),xLength:xLength(finalText(p,s.referralUrl)),issues:postIssues(p,s.referralUrl,assets)}));
  return{...s,posts,assets:[...assets],referralSet:!!s.referralUrl,week:{start:wk,days,tracker:this.tracker(s,wk)}}}
 /* Weekly goals from the ambassador brief: 7 posts, 2 original strategies, 10 signups, 1 Slack update.
    Posts count themselves (scheduled or posted on a day this week); the rest are numbers Jad enters. */
 tracker(s,wk){const days=new Set(weekDays(wk)),w=s.weeks[wk]||{};
  const posts=s.posts.filter(p=>['scheduled','posted'].includes(p.status)&&p.day&&days.has(p.day)).length;
  return{week:wk,goals:[{k:'posts',label:'Posts',target:7,value:posts,auto:true},{k:'strategies',label:'Original strategies',target:2,value:w.strategies||0},{k:'signups',label:'Referred signups',target:10,value:w.signups||0},{k:'slack',label:'Slack update',target:1,value:w.slack||0}]}}
 async act(b){const s=await this.get(),now=new Date().toISOString(),find=()=>{const p=s.posts.find(x=>x.id===b.id);if(!p)throw Error('Unknown post');return p};
  switch(b.action){
   case 'referral':{const u=String(b.url||'').trim();if(u&&!/^https:\/\/\S{4,300}$/.test(u))throw Error('Use the full https:// link.');s.referralUrl=u||null;break}
   case 'caption':{const p=find();if(['scheduled','posted'].includes(p.status))throw Error('This post is already in X’s scheduler or posted.');p.caption=str(b.caption,5000);p.alt=b.alt!=null?str(b.alt,1000):p.alt;if(p.status==='approved')p.status='review';p.updatedAt=now;break}
   case 'referral-line':{const p=find();if(['scheduled','posted'].includes(p.status))throw Error('Already scheduled or posted.');p.referral=!!b.on;if(p.status==='approved')p.status='review';p.updatedAt=now;break}
   case 'image':{const p=find();if(b.image&&!(await this.assetList()).includes(b.image))throw Error('Unknown image');p.image=b.image||null;p.noImage=!!b.noImage&&!b.image;if(p.status==='approved')p.status='review';p.updatedAt=now;break}
   case 'approve':{const p=find(),issues=postIssues(p,s.referralUrl,new Set(await this.assetList())).filter(i=>!/^Referral link still missing/.test(i));
    if(issues.length)throw Error(issues[0]);if(!['review','rework'].includes(p.status))throw Error('Only posts in review can be approved.');p.status='approved';p.approvedAt=now;p.approvedText=finalText(p,s.referralUrl);p.updatedAt=now;break}
   case 'unapprove':{const p=find();if(p.status!=='approved')throw Error('Not approved.');p.status='review';p.updatedAt=now;break}
   case 'sendback':{const p=find();p.status='rework';p.note=str(b.note,600);p.updatedAt=now;break}
   case 'skip':{const p=find();p.status=p.status==='skipped'?'review':'skipped';p.updatedAt=now;break}
   case 'plan':{const p=find();if(b.day!=null&&b.day!==''&&!isDay(b.day))throw Error('Pick a date');if(b.time&&!/^\d{2}:\d{2}$/.test(b.time))throw Error('Pick a time');p.day=b.day||null;if(b.time!==undefined)p.time=b.time||null;p.updatedAt=now;break}
   case 'fill-week':{const today=dayKey(new Date()),days=weekDays(b.week&&isDay(b.week)?weekStart(b.week):weekStart()).filter(d=>d>=today),taken=new Set(s.posts.filter(p=>p.channel==='x'&&p.day&&p.status!=='skipped').map(p=>p.day));
    const free=s.posts.filter(p=>p.channel==='x'&&p.status==='approved'&&!p.day);for(const d of days){if(taken.has(d))continue;const p=free.shift();if(!p)break;p.day=d;p.time=p.time||b.time||'09:00';taken.add(d);p.updatedAt=now}break}
   case 'scheduled':{const p=find();if(p.status!=='approved')throw Error('Approve it first.');if(!p.day)throw Error('Pick the day it goes out.');const t=finalText(p,s.referralUrl);
    if(t.includes('[LINK]'))throw Error('Add your referral link first: [LINK] cannot go out.');if(t!==p.approvedText)throw Error('The post changed after you approved it. Approve it again.');p.status='scheduled';p.scheduledAt=now;p.updatedAt=now;break}
   case 'posted':{const p=find();if(!['approved','scheduled'].includes(p.status))throw Error('Approve it first.');const u=String(b.url||'').trim();if(u&&!/^https:\/\/\S{4,300}$/.test(u))throw Error('Paste the full link to the post.');
    if(finalText(p,s.referralUrl).includes('[LINK]'))throw Error('Add your referral link first.');p.status='posted';p.url=u||null;p.postedAt=now;p.day=p.day||dayKey(new Date());p.updatedAt=now;break}
   case 'unschedule':{const p=find();if(p.status!=='scheduled')throw Error('Not scheduled.');p.status='approved';p.updatedAt=now;break}
   case 'week':{const wk=isDay(b.week)?weekStart(b.week):weekStart(),k=b.key;if(!['strategies','signups','slack'].includes(k))throw Error('Unknown goal');
    const n=Number(b.value);if(!Number.isInteger(n)||n<0||n>10000)throw Error('Use a whole number');s.weeks[wk]={...(s.weeks[wk]||{}),[k]:n};break}
   case 'backtest':{const t=s.backtests.find(x=>x.id===b.id);if(!t)throw Error('Unknown backtest');if(!['to run','ran','dropped'].includes(b.status))throw Error('Unknown status');
    t.status=b.status;t.result=str(b.result??t.result,2000);t.ranOn=b.status==='ran'?(isDay(b.ranOn)?b.ranOn:dayKey(new Date())):null;t.updatedAt=now;break}
   default:throw Error('Unknown action')}
  await this.save(s);return this.view()}
 /* Claude or ChatGPT adds drafts with tools/conviction.mjs add <file>. They always start "In review". */
 async addPosts(list){if(!Array.isArray(list)||!list.length||list.length>30)throw Error('Give a list of 1 to 30 posts');const s=await this.get(),now=new Date().toISOString(),ids=new Set(s.posts.map(p=>p.id)),added=[];
  for(const raw of list){if(!raw||typeof raw!=='object')throw Error('Each post must be an object');const p=cleanPost({...raw,status:'review',url:null},now);if(!p.caption.trim())throw Error('“'+p.title+'” has no caption');
   addStrategyTag(p);
   while(ids.has(p.id))p.id=p.id.slice(0,50)+'-'+id8();ids.add(p.id);s.posts.push(p);added.push(p.id)}
  await this.save(s);return added}
 async saveAsset(name,buf){const ok=(buf[0]===0x89&&buf[1]===0x50&&buf[2]===0x4e&&buf[3]===0x47)||(buf[0]===0xff&&buf[1]===0xd8);if(!ok)throw Error('Use a PNG or JPEG image.');
  if(buf.length>12e6)throw Error('Image too large (12 MB at most).');const ext=buf[0]===0x89?'.png':'.jpg',base=String(name||'image').replace(/\.[^.]*$/,'').replace(/[^A-Za-z0-9-]+/g,'-').replace(/^-|-$/g,'').slice(0,50)||'image';
  let f=base+ext,i=2;const have=new Set(await this.assetList());while(have.has(f))f=base+'-'+(i++)+ext;await mkdir(this.assets,{recursive:true});await writeFile(path.join(this.assets,f),buf);return f}
 /* Import Jad's handoff (the zip or its unzipped folder). The ambassador brief PDF is never copied: it stays internal.
    Robinhood outreach is skipped: it is separate from this building. */
 async importHandoff(files,{replace=false}={}){const handoff=files['HANDOFF.md'],prompt=files['AGENCY-PROMPT.md'];if(!handoff)throw Error('HANDOFF.md not found in the handoff');
  const s=replace?this.empty():await this.get(),now=new Date().toISOString(),parsed=parseHandoff(handoff.toString('utf8'));
  // The two screenshots arrived with swapped names: Conviction-feed.png shows the Strategies page and Conviction-strategies.png shows the Feed.
  const RENAME={'Conviction-feed.png':'Conviction-strategies.png','Conviction-strategies.png':'Conviction-feed.png'};const copied=[];
  await mkdir(this.assets,{recursive:true});
  for(const [name,buf] of Object.entries(files)){const base=path.basename(name);if(!/^assets\//.test(name)||!/\.(png|jpe?g)$/i.test(base))continue;const to=RENAME[base]||base;await writeFile(path.join(this.assets,to),buf);copied.push(base===to?to:base+' → '+to)}
  if(prompt)s.instructions=withoutRobinhood(prompt.toString('utf8')),s.instructionsSource='AGENCY-PROMPT.md (the separate outreach workstream is left out of this building)';
  const have=new Set(s.posts.map(p=>p.source));let added=0;
  for(const p of parsed.posts){if(have.has(p.source))continue;const post=cleanPost({...p,status:'review'},now);addStrategyTag(post);s.posts.push(post);added++}
  if(!s.evidence.length)s.evidence=parsed.evidence;
  const haveBt=new Set(s.backtests.map(b=>b.title));for(const b of parsed.backtests)if(!haveBt.has(b.title))s.backtests.push({id:'bt-'+id8(),...b,status:'to run',result:'',ranOn:null});
  s.links=parsed.links;s.importedAt=now;s.handoffDate=parsed.date;await this.save(s);
  return{posts:added,evidence:s.evidence.length,backtests:s.backtests.length,images:copied,skipped:Object.keys(files).filter(n=>/\.pdf$/i.test(n)).map(n=>path.basename(n)+' (kept internal, not imported)')}}
}
export function withoutRobinhood(text){return text.split('\n').map(line=>line.split(/(?<=\.)\s+/).filter(sen=>!/robinhood/i.test(sen)).join(' ').replace(/ for two workstreams: Conviction campus ambassador content and\s*\.?/,' for the Conviction campus ambassador workstream.')).join('\n').replace(/\n{3,}/g,'\n\n').trim()}
const section=(md,title)=>{const i=md.search(new RegExp('^## '+title,'mi'));if(i<0)return'';const rest=md.slice(i).split('\n').slice(1).join('\n'),j=rest.search(/^## /m);return j<0?rest:rest.slice(0,j)};
/* Reads the handoff's "X copy for review" drafts, the evidence table, the proposed backtests and the reference links (not Robinhood). */
export function parseHandoff(md){const posts=[],evidence=[],backtests=[],links=[];
  const date=(/as of ([A-Z][a-z]+ \d{1,2}, \d{4})/.exec(md)||[])[1]||null;
  const ev=section(md,'Recorded strategy evidence');for(const line of ev.split('\n')){if(!/^\|/.test(line)||/^\|\s*-/.test(line)||/Example\s*\|/.test(line))continue;const c=line.split('|').slice(1,-1).map(x=>x.trim());if(c.length>=3)evidence.push({example:c[0],historical:c[1],paper:c[2]})}
  const xs=section(md,'X copy for review'),blocks=xs.split(/\n(?=\*\*[^*]+\*\* — )/);
  for(const bl of blocks){const m=/^\*\*([^*]+)\*\* — ([\s\S]*?)\n\s*Visual:\s*([^\n]*?)\s*Alt:\s*([^\n]*)/.exec(bl.trim());if(!m)continue;
   const title=m[1].trim(),caption=m[2].replace(/\s+\n/g,'\n').trim(),visual=m[3].trim().replace(/\.$/,''),alt=m[4].trim(),logo=/logo/i.test(visual);
   const words=title.toLowerCase().split(/[^a-z0-9&]+/).filter(w=>w.length>2),row=evidence.find(r=>words.some(w=>r.example.toLowerCase().includes(w))||(/s&p|mes/i.test(title)&&/MES/.test(r.example))||(/oil|xle/i.test(title)&&/XLE/.test(r.example)));
   posts.push({source:'handoff:'+title,title,channel:'x',caption,image:logo?'Conviction-logo.png':null,missingAsset:logo?null:visual+' (recapture from Conviction: earlier captures were not saved)',alt,
    evidence:row?row.example+' · Backtest: '+row.historical+' · Paper: '+row.paper:(/announce/i.test(title)?'Ambassador role from the handoff; the LinkedIn announcement already exists on your profile. Keep the ambassador title; do not call it an internship.':'')})}
  const bt=section(md,'Proposed original backtest prompts');for(const bl of bt.split(/\n(?=\*\*)/)){const m=/^\*\*([^*]+)\*\* — ([\s\S]+)/.exec(bl.trim());if(m)backtests.push({title:m[1].trim(),prompt:m[2].trim()})}
  const rl=section(md,'Reference links');for(const line of rl.split('\n')){const m=/^- ([^:]+): (https:\/\/\S+)/.exec(line.trim());if(m&&!/robinhood/i.test(line))links.push({label:m[1],url:m[2]})}
  return{date,posts,evidence,backtests,links}}
/* Minimal zip reader (stored and deflated entries) so the handoff zip can be imported as it is. */
export function unzip(buf){let e=buf.length-22;while(e>=0&&buf.readUInt32LE(e)!==0x06054b50)e--;if(e<0)throw Error('Not a zip file');
  const n=buf.readUInt16LE(e+10);let p=buf.readUInt32LE(e+16);const out={};
  for(let i=0;i<n;i++){if(buf.readUInt32LE(p)!==0x02014b50)throw Error('Broken zip');const method=buf.readUInt16LE(p+10),size=buf.readUInt32LE(p+20),nl=buf.readUInt16LE(p+28),xl=buf.readUInt16LE(p+30),cl=buf.readUInt16LE(p+32),off=buf.readUInt32LE(p+42),name=buf.slice(p+46,p+46+nl).toString('utf8');
   p+=46+nl+xl+cl;if(name.endsWith('/')||name.includes('..')||name.startsWith('__MACOSX'))continue;
   const lnl=buf.readUInt16LE(off+26),lxl=buf.readUInt16LE(off+28),data=buf.slice(off+30+lnl+lxl,off+30+lnl+lxl+size);
   out[name.replace(/^[^/]+\/(?=(HANDOFF|AGENCY-PROMPT)\.md$|assets\/)/,'')]=method===0?data:method===8?inflateRawSync(data):(()=>{throw Error('Unsupported zip compression')})()}
  return out}
export async function readHandoff(src){const st=await stat(src);if(st.isFile()){return unzip(await readFile(src))}
  const out={},walk=async(d,pre)=>{for(const f of await readdir(d,{withFileTypes:true})){const full=path.join(d,f.name),rel=pre+f.name;if(f.isDirectory())await walk(full,rel+'/');else out[rel]=await readFile(full)}};await walk(src,'');return out}

/* ---------------- Personal HQ ---------------- */
const AREAS=['School','Health','Career','Money','Life','Other'];
/* Career: one saved resume, then per role: paste the job description, see the ATS keyword match, and get a cover letter
   and a tailored resume written by Claude (no API key: the app builds the prompt, Claude writes, you paste the result back). */
const APP_STATUSES=['drafting','applied','interviewing','offer','rejected','withdrawn'];
const CONTACT_STATUSES=['to contact','messaged','replied','call booked','no reply','not possible'];
const STOP=new Set('a an and are as at be been but by can could did do does for from had has have how i if in into is it its may more most must not of on or our ours out over per role roles so some such than that the their them then there these they this those to too up us very via was we well were what when where which while who will with within without would you your yours across also able ability about after all any based being both each etc etc. every experience experiences including include includes like make new other own part plus preferred required requirements responsibilities responsible should skills strong team teams work working year years job candidate candidates opportunity opportunities company position looking help join ideal including'.split(' '));
const TERMS=['python','java','javascript','typescript','react','node','node.js','sql','excel','tableau','figma','html','css','git','api','apis','aws','gcp','azure','docker','kubernetes','machine learning','ai','llm','data analysis','analytics','a/b testing','product management','product manager','roadmap','user research','ux','ui','prototyping','wireframes','agile','scrum','jira','stakeholders','metrics','kpis','sql','r','c++','go','swift','kotlin','next.js','vercel','supabase','posthog','marketing','growth','seo','content','social media','copywriting','communication','leadership','cross-functional','fintech','trading','investing','backtesting','financial','design systems','accessibility','testing','qa','automation','prompt engineering','research','storytelling','presentation','canva','notion','shopify'];
/* The words a recruiter's ATS would look for: known skills and the job description's most repeated terms. */
export function jdKeywords(jd){const t=' '+String(jd||'').toLowerCase().replace(/[^a-z0-9+#./\- ]+/g,' ').replace(/\s+/g,' ')+' ',found=new Map();
  for(const k of TERMS){const re=new RegExp('(?<![a-z0-9])'+k.replace(/[.+/]/g,m=>'\\'+m)+'(?![a-z0-9])','g'),n=(t.match(re)||[]).length;if(n)found.set(k,n+2)}
  const words=t.split(' ').map(w=>w.replace(/^[./-]+|[./-]+$/g,'')).filter(w=>w.length>2&&!STOP.has(w)&&!/^\d+$/.test(w)),cnt={};for(let i=0;i<words.length;i++){cnt[words[i]]=(cnt[words[i]]||0)+1;if(i&&!STOP.has(words[i-1])){const b=words[i-1]+' '+words[i];cnt[b]=(cnt[b]||0)+1}}
  for(const [w,n] of Object.entries(cnt))if(n>=2&&!found.has(w)&&![...found.keys()].some(k=>k.includes(w)))found.set(w,n);
  const keys=[...found.keys()];for(const k of keys)if(keys.some(o=>o!==k&&o.length>k.length&&new RegExp('(?<![a-z0-9])'+k.replace(/[.+/]/g,m=>'\\'+m)+'(?![a-z0-9])').test(o)))found.delete(k);
  return [...found.entries()].sort((a,b)=>b[1]-a[1]).slice(0,30).map(([k])=>k)}
export function atsMatch(resume,jd){const kw=jdKeywords(jd),r=' '+String(resume||'').toLowerCase().replace(/[^a-z0-9+#./\- ]+/g,' ').replace(/\s+/g,' ')+' ';
  const has=kw.filter(k=>new RegExp('(?<![a-z0-9])'+k.replace(/[.+/]/g,m=>'\\'+m)+'(?![a-z0-9])').test(r));return{keywords:kw,found:has,missing:kw.filter(k=>!has.includes(k)),score:kw.length?Math.round(has.length/kw.length*100):null}}
export function careerPrompt(resume,app){return `Write a cover letter and a tailored, ATS-friendly resume for this role.

Rules:
- Use only facts from my resume below. Never invent jobs, titles, dates, numbers, schools or skills.
  You may reword, reorder and choose what to emphasise. If the posting asks for something I do not have, leave it out
  and list it at the end under "Gaps (not added)".
- Mirror the posting's exact keywords where they truthfully describe my experience (ATS systems match words).
- Resume: one column, plain text, standard headings (Summary, Experience, Projects, Education, Skills), no tables or
  columns, bullet points that start with a verb, one page.
- Keep my titles exactly as written (for example "Campus Ambassador" stays "Campus Ambassador", never "Intern").
- Cover letter: under 300 words, specific to ${app.company||'the company'} and the ${app.role||'role'}, plain and confident, no clichés.
- Reply in exactly this format so I can paste it back:
=== COVER LETTER ===
(letter)
=== RESUME ===
(resume)
=== GAPS (NOT ADDED) ===
(list, or "None")

ROLE: ${app.role||''} at ${app.company||''}${app.url?'\nLINK: '+app.url:''}

JOB DESCRIPTION:
${app.jd||''}

MY RESUME:
${resume||'(no resume saved yet)'}`}
export function splitResult(text){const t=String(text||''),g=k=>{const m=new RegExp('===\\s*'+k+'\\s*===\\s*([\\s\\S]*?)(?====|$)','i').exec(t);return m?m[1].trim():''};
  return{coverLetter:g('COVER LETTER'),resume:g('RESUME'),gaps:g('GAPS(?: \\(NOT ADDED\\))?')}}
export class PersonalStore{
 constructor(runtimeDir,{fetchImpl=globalThis.fetch,now=()=>new Date()}={}){this.file=path.join(runtimeDir,'personal.json');this.fetch=fetchImpl;this.now=now;this.cache=null}
 async get(){const s=await readJson(this.file,{});return{icsUrl:null,goals:[],plans:{},career:{},...s,career:{resume:null,applications:[],contacts:[],...(s.career||{})}}}
 async view({refresh=false}={}){const s=await this.get(),wk=weekStart(dayKey(this.now()));
  let calendar={connected:!!s.icsUrl,events:[],error:null,fetchedAt:null};if(s.icsUrl)calendar={...calendar,...await this.calendar(s.icsUrl,refresh)};
  const c=s.career,resume=c.resume&&c.resume.text||'';
  const apps=c.applications.map(a=>({...a,ats:atsMatch(resume,a.jd),atsTailored:a.resume?atsMatch(a.resume,a.jd):null,prompt:careerPrompt(resume,a)}));
  return{connected:!!s.icsUrl,calendarHint:s.icsUrl?'Google Calendar (secret iCal address saved on this computer)':null,calendar,goals:s.goals.map(g=>({...g,thisWeek:(g.log||[]).filter(d=>weekStart(d)===wk).length})),week:wk,plan:(s.plans||{})[wk]||'',areas:AREAS,
   career:{resume:c.resume,applications:apps,contacts:c.contacts,appStatuses:APP_STATUSES,contactStatuses:CONTACT_STATUSES}}}
 async calendar(url,refresh){const t=Date.now();if(!refresh&&this.cache&&this.cache.url===url&&t-this.cache.at<10*60e3)return this.cache.data;
  let data;try{const r=await this.fetch(url,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('Google Calendar answered '+r.status+'. Check the secret address.');const text=await r.text();if(!/BEGIN:VCALENDAR/.test(text))throw Error('That address did not return a calendar.');
   const from=new Date(this.now());from.setHours(0,0,0,0);const to=new Date(from);to.setDate(to.getDate()+45);data={events:icsEvents(text,from,to),error:null,fetchedAt:new Date().toISOString()}}
  catch(e){data={events:[],error:e.name==='TimeoutError'?'Google Calendar did not answer in time. Try again.':String(e.message).slice(0,200),fetchedAt:null}}
  this.cache={url,at:t,data};return data}
 async act(b){const s=await this.get(),now=this.now();
  switch(b.action){
   case 'ics':{const u=String(b.url||'').trim();if(u&&!/^https:\/\/calendar\.google\.com\/calendar\/ical\/\S+\.ics$/.test(u))throw Error('Paste the “Secret address in iCal format” from Google Calendar (it starts with https://calendar.google.com/calendar/ical/ and ends with .ics).');s.icsUrl=u||null;this.cache=null;break}
   case 'goal-add':{const text=str(b.text,200).trim();if(!text)throw Error('Write the goal first.');if(s.goals.length>=60)throw Error('That is a lot of goals. Finish or remove some first.');
    const per=b.perWeek==null||b.perWeek===''?null:Number(b.perWeek);if(per!=null&&(!Number.isInteger(per)||per<1||per>21))throw Error('Times per week: 1 to 21.');
    s.goals.push({id:'g-'+id8(),text,area:AREAS.includes(b.area)?b.area:'Life',perWeek:per,by:isDay(b.by)?b.by:null,done:false,log:[],createdAt:now.toISOString()});break}
   case 'goal-log':{const g=s.goals.find(x=>x.id===b.id);if(!g)throw Error('Unknown goal');g.log=[...(g.log||[]),dayKey(now)].slice(-400);break}
   case 'goal-unlog':{const g=s.goals.find(x=>x.id===b.id);if(!g)throw Error('Unknown goal');const k=(g.log||[]).lastIndexOf(dayKey(now));if(k>=0)g.log.splice(k,1);break}
   case 'goal-done':{const g=s.goals.find(x=>x.id===b.id);if(!g)throw Error('Unknown goal');g.done=!g.done;g.doneAt=g.done?now.toISOString():null;break}
   case 'goal-remove':{s.goals=s.goals.filter(x=>x.id!==b.id);break}
   case 'plan':{s.plans={...(s.plans||{}),[weekStart(dayKey(now))]:str(b.text,3000)};break}
   /* career */
   case 'resume':{const t=str(b.text,40000).trim();s.career.resume=t?{text:t,updatedAt:now.toISOString()}:null;break}
   case 'app-add':{const jd=str(b.jd,30000).trim();if(!jd)throw Error('Paste the job description first.');const u=String(b.url||'').trim();if(u&&!/^https?:\/\/\S{3,500}$/.test(u))throw Error('Paste the full job link, or leave it empty.');
    const a={id:'app-'+id8(),company:str(b.company,120).trim()||'Company',role:str(b.role,160).trim()||'Role',url:u||null,jd,status:'drafting',coverLetter:'',resume:'',gaps:'',notes:'',createdAt:now.toISOString(),updatedAt:now.toISOString()};s.career.applications.unshift(a);break}
   case 'app-result':{const a=s.career.applications.find(x=>x.id===b.id);if(!a)throw Error('Unknown application');const r=splitResult(b.text);
    if(!r.coverLetter&&!r.resume)throw Error('Paste Claude’s whole reply, including the === COVER LETTER === and === RESUME === lines.');Object.assign(a,r,{updatedAt:now.toISOString()});break}
   case 'app-edit':{const a=s.career.applications.find(x=>x.id===b.id);if(!a)throw Error('Unknown application');for(const k of ['coverLetter','resume','notes'])if(b[k]!=null)a[k]=str(b[k],40000);a.updatedAt=now.toISOString();break}
   case 'app-status':{const a=s.career.applications.find(x=>x.id===b.id);if(!a)throw Error('Unknown application');if(!APP_STATUSES.includes(b.status))throw Error('Unknown status');a.status=b.status;if(b.status==='applied'&&!a.appliedOn)a.appliedOn=dayKey(now);a.updatedAt=now.toISOString();break}
   case 'app-remove':{s.career.applications=s.career.applications.filter(x=>x.id!==b.id);break}
   case 'contact-add':{const name=str(b.name,120).trim();if(!name)throw Error('Add a name.');const u=String(b.url||'').trim();if(u&&!/^https:\/\/\S{3,300}$/.test(u))throw Error('Paste the full profile link, or leave it empty.');
    const key=(u||name).toLowerCase();if(s.career.contacts.some(x=>(x.url||x.name).toLowerCase()===key))throw Error('Already in your outreach list (no duplicate outreach).');
    s.career.contacts.push({id:'c-'+id8(),name,company:str(b.company,120),role:str(b.role,160),url:u||null,status:CONTACT_STATUSES.includes(b.status)?b.status:'to contact',note:str(b.note,600),updatedAt:now.toISOString()});break}
   case 'contact-status':{const x=s.career.contacts.find(y=>y.id===b.id);if(!x)throw Error('Unknown contact');if(!CONTACT_STATUSES.includes(b.status))throw Error('Unknown status');x.status=b.status;x.updatedAt=now.toISOString();break}
   case 'contact-remove':{s.career.contacts=s.career.contacts.filter(x=>x.id!==b.id);break}
   default:throw Error('Unknown action')}
  await atomic(this.file,s);return this.view()}
}
/* ---- iCal (RFC 5545) reading: enough for Google Calendar's secret address ---- */
const unfold=t=>t.replace(/\r\n/g,'\n').replace(/\n[ \t]/g,'');
const unesc=v=>v.replace(/\\n/gi,'\n').replace(/\\([,;\\])/g,'$1');
function icsDate(v,params){const m=/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(v.trim());if(!m)return null;
  if(!m[4])return{date:new Date(+m[1],+m[2]-1,+m[3]),allDay:true};
  // UTC times are exact; times with a TZID are read as this computer's local time (the owner's own time zone).
  const d=m[7]?new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+m[6])):new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+m[6]);return{date:d,allDay:false}}
export function classify(summary){const s=String(summary||'').toLowerCase();
  /* "DUE: … exam retakes" is a deadline; "Midterm 2" or "Final exam" is an exam */
  if(/\b(due|deadline|submit|submission)\b/.test(s))return'deadline';
  if(/\b(exam|midterm|final|quiz|test)\b/.test(s))return'exam';
  if(/\b(due|deadline|assignment|homework|hw\d*|submit|submission|problem set|pset|project|essay|paper)\b/.test(s))return'deadline';
  if(/\b(lecture|discussion|lab|class|section|seminar|office hours)\b/.test(s))return'class';return'event'}
const DAYS={SU:0,MO:1,TU:2,WE:3,TH:4,FR:5,SA:6};
export function icsEvents(text,from,to){const out=[];
  for(const block of unfold(text).split('BEGIN:VEVENT').slice(1)){const body=block.split('END:VEVENT')[0],ev={},ex=[];
   for(const line of body.split('\n')){const i=line.indexOf(':');if(i<0)continue;const [name,...params]=line.slice(0,i).split(';'),val=line.slice(i+1);
    if(name==='EXDATE')val.split(',').forEach(v=>{const d=icsDate(v,params);if(d)ex.push(d.date.getTime())});else if(['DTSTART','DTEND','SUMMARY','LOCATION','RRULE','STATUS','RECURRENCE-ID','UID'].includes(name))ev[name]={val,params}}
   if(!ev.DTSTART||ev['RECURRENCE-ID']||(ev.STATUS&&/CANCELLED/i.test(ev.STATUS.val)))continue;
   const st=icsDate(ev.DTSTART.val,ev.DTSTART.params);if(!st)continue;const en=ev.DTEND&&icsDate(ev.DTEND.val,ev.DTEND.params),dur=en?en.date-st.date:0,summary=unesc(ev.SUMMARY?ev.SUMMARY.val:'(no title)');
   const push=d=>{if(d>=from&&d<to&&!ex.includes(d.getTime()))out.push({start:d.toISOString(),day:dayKey(d),end:dur?new Date(+d+dur).toISOString():null,allDay:st.allDay,title:summary.slice(0,200),location:ev.LOCATION?unesc(ev.LOCATION.val).slice(0,160):null,kind:classify(summary)})};
   if(!ev.RRULE){push(st.date);continue}
   const r=Object.fromEntries(ev.RRULE.val.split(';').map(x=>x.split('='))),freq=r.FREQ,iv=Math.max(1,+r.INTERVAL||1),count=r.COUNT?+r.COUNT:Infinity,until=r.UNTIL?icsDate(r.UNTIL,[]).date:null;
   if(!['DAILY','WEEKLY'].includes(freq)){push(st.date);continue}
   const by=r.BYDAY?r.BYDAY.split(',').map(x=>DAYS[x.slice(-2)]).filter(x=>x!=null):[st.date.getDay()];let n=0;
   for(let d=new Date(st.date),guard=0;guard<2000&&n<count;guard++){if(until&&d>until)break;if(d>=to)break;
    if(freq==='DAILY'){push(new Date(d));n++;d.setDate(d.getDate()+iv)}
    else{const wk=new Date(d);for(const dow of [...by].sort((a,b)=>((a+6)%7)-((b+6)%7))){const x=new Date(wk);x.setDate(wk.getDate()+((dow-wk.getDay()+7)%7));if(x<st.date||(until&&x>until)||n>=count)continue;push(x);n++}d.setDate(d.getDate()+7*iv);d.setDate(d.getDate()-((d.getDay()+6)%7)+((st.date.getDay()+6)%7))}}}
  return out.sort((a,b)=>a.start.localeCompare(b.start)).slice(0,400)}
