// Weekly Shopify sales totals for Marcus. Private: kept in .runtime (never committed, never served as a file).
// Totals only. Any field that could carry a customer's details is rejected, not stripped.
import {readFile,writeFile,rename,mkdir} from 'node:fs/promises';import path from 'node:path';
const DATE=/^\d{4}-\d{2}-\d{2}$/,ID=/^[a-z0-9-]{1,80}$/;
const num=(v,k,where)=>{if(v===null||v===undefined)return null;if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e7)throw Error(where+': '+k+' must be a non-negative number or null');return Math.round(v*100)/100;};
const only=(o,keys,where)=>{if(!o||typeof o!=='object'||Array.isArray(o))throw Error(where+' must be an object');for(const k of Object.keys(o))if(!keys.includes(k))throw Error(where+': field "'+k+'" is not allowed (totals only, no customer details)');};
export function cleanSales(b,today=new Date().toISOString().slice(0,10)){
 only(b,['period','checkedOn','method','source','byCampaign','tiktokDaily','posts'],'Sales import');
 only(b.period,['from','to'],'period');if(!DATE.test(b.period.from||'')||!DATE.test(b.period.to||'')||b.period.from>b.period.to)throw Error('period.from and period.to must be dates (YYYY-MM-DD), from before to');
 if(!DATE.test(b.checkedOn||'')||b.checkedOn>today)throw Error('checkedOn must be the date you read Shopify (not in the future)');
 if(typeof b.method!=='string'||b.method.trim().length<20)throw Error('method must say how the numbers were read (which Shopify report or query), at least 20 characters');
 const out={period:{from:b.period.from,to:b.period.to},checkedOn:b.checkedOn,method:b.method.slice(0,800),source:String(b.source||'shopify').slice(0,40),byCampaign:[],tiktokDaily:[],posts:[],importedAt:new Date().toISOString()};
 for(const [i,r] of (b.byCampaign||[]).entries()){only(r,['campaign','sessions','orders','revenue'],'byCampaign['+i+']');if(!ID.test(r.campaign||''))throw Error('byCampaign['+i+'].campaign must be the post id from utm_campaign');out.byCampaign.push({campaign:r.campaign,sessions:num(r.sessions,'sessions','byCampaign['+i+']'),orders:num(r.orders,'orders','byCampaign['+i+']'),revenue:num(r.revenue,'revenue','byCampaign['+i+']')});}
 for(const [i,r] of (b.tiktokDaily||[]).entries()){only(r,['date','sessions','orders','revenue'],'tiktokDaily['+i+']');if(!DATE.test(r.date||''))throw Error('tiktokDaily['+i+'].date must be YYYY-MM-DD');out.tiktokDaily.push({date:r.date,sessions:num(r.sessions,'sessions','tiktokDaily['+i+']'),orders:num(r.orders,'orders','tiktokDaily['+i+']'),revenue:num(r.revenue,'revenue','tiktokDaily['+i+']')});}
 for(const [i,r] of (b.posts||[]).entries()){only(r,['campaign','url','date','views','likes','comments','shares','saves'],'posts['+i+']');if(r.campaign!==undefined&&!ID.test(r.campaign))throw Error('posts['+i+'].campaign must be a post id');if(r.url!==undefined&&!/^https:\/\/(www\.)?tiktok\.com\//.test(r.url))throw Error('posts['+i+'].url must be a TikTok link');if(!r.campaign&&!r.url)throw Error('posts['+i+'] needs a campaign id or a TikTok url');if(r.date!==undefined&&!DATE.test(r.date))throw Error('posts['+i+'].date must be YYYY-MM-DD');
  const p={campaign:r.campaign||null,url:r.url||null,date:r.date||null};for(const k of ['views','likes','comments','shares','saves'])p[k]=num(r[k],k,'posts['+i+']');out.posts.push(p);}
 if(!out.byCampaign.length&&!out.tiktokDaily.length)throw Error('Nothing to import: give byCampaign rows, tiktokDaily rows, or both (use zeros for a real zero, null for unknown)');
 return out;}
export class SalesStore{constructor(file){this.file=file;}
 async get(){try{return JSON.parse(await readFile(this.file,'utf8'));}catch(e){if(e.code==='ENOENT')return null;throw e;}}
 async put(body){const clean=cleanSales(body);await mkdir(path.dirname(this.file),{recursive:true});await writeFile(this.file+'.tmp',JSON.stringify(clean,null,2));await rename(this.file+'.tmp',this.file);return clean;}}
