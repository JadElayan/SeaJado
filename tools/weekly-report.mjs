// Weekly report: turns the private records on this computer into a short summary in reports/, so Claude
// (which runs in the cloud and cannot see this computer) can plan the next posts from real results.
// Totals per post only. No customer details exist in the records it reads.
// Usage (server running): node tools/weekly-report.mjs        -> writes reports/<date>.md and reports/<date>.json
import {writeFile,mkdir} from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';import {readFile} from 'node:fs/promises';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const rt=process.env.SEAJADO_RUNTIME?path.resolve(process.env.SEAJADO_RUNTIME):path.join(root,'.runtime');
const session=JSON.parse(await readFile(path.join(rt,'worker-session.json'),'utf8'));
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(session.origin))throw Error('Invalid local origin');
const get=async p=>{const r=await fetch(session.origin+p);if(!r.ok)throw Error(p+' unavailable');return r.json()};
const [agency,sales,tracker]=await Promise.all([get('/api/agency'),get('/api/sales'),get('/api/tracker')]);
const today=new Date().toISOString().slice(0,10),rows=tracker.rows||[],att=sales.attribution||{posts:{}};
const per1k=(n,v)=>v?Math.round(n/v*1000*100)/100:null;
// one line per post we have numbers for: tracker rows joined with attribution
const posts=rows.map(r=>{const key=r.url&&att.posts[r.url]?r.url:r.show,a=att.posts[key];return{post:r.show,url:r.url||null,date:r.date,pillar:r.pillar,hookType:r.hookType,hook:r.hook,views:r.views||0,likes:r.likes||0,saves:r.saves||0,shares:r.shares||0,comments:r.comments||0,
  ordersExact:a?a.exact.orders:null,ordersEstimated:a?a.estimate.orders:null,revenueExact:a?a.exact.revenue:null,revenueEstimated:a?a.estimate.revenue:null,
  savesPer1k:per1k(r.saves||0,r.views),likesPer1k:per1k(r.likes||0,r.views),ordersPer1k:per1k((a?(a.exact.orders||0)+a.estimate.orders:r.orders||0),r.views)}});
// hook tests: original vs its -hb/-hc variants, judged only once each has 1,000 views
const tests=[];for(const p of posts){const m=/^(.*)-h([bcd])$/.exec(p.post||'');if(!m)continue;const base=posts.find(x=>x.post===m[1]);if(!base)continue;
  const enough=base.views>=1000&&p.views>=1000;tests.push({original:base.post,variant:p.post,originalHook:base.hook,variantHook:p.hook,originalSavesPer1k:base.savesPer1k,variantSavesPer1k:p.savesPer1k,originalOrdersPer1k:base.ordersPer1k,variantOrdersPer1k:p.ordersPer1k,verdict:enough?(p.savesPer1k>base.savesPer1k*1.2?'variant better':base.savesPer1k>p.savesPer1k*1.2?'original better':'no clear difference'):'too early (under 1,000 views each)'})}
const data={date:today,salesRead:sales.sales?{checkedOn:sales.sales.checkedOn,period:sales.sales.period,method:sales.sales.method}:null,unattributed:att.unattributed||null,posts,hookTests:tests,
  pipeline:agency.posts.map(p=>({id:p.id,title:p.title,stage:p.current,state:p.state,campaign:p.campaignStatus})),forClaude:agency.claude.map(t=>t.text),openDecisions:agency.you.filter(t=>t.id.startsWith('decision:')).map(t=>t.text)};
const L=['# Weekly report '+today,'',data.salesRead?'Shopify read '+data.salesRead.checkedOn+' for '+data.salesRead.period.from+' to '+data.salesRead.period.to+'. Method: '+data.salesRead.method:'Shopify sales have not been read yet.','',
 '## Posts','','| Post | Date | Views | Saves/1k | Likes/1k | Orders exact | Orders est. |','|---|---|---|---|---|---|---|',
 ...posts.map(p=>`| ${p.post} | ${p.date||''} | ${p.views} | ${p.savesPer1k??''} | ${p.likesPer1k??''} | ${p.ordersExact??'unknown'} | ${p.ordersEstimated??''} |`),'',
 '## Hook tests','',...(tests.length?tests.map(t=>`- ${t.variant} (“${t.variantHook}”) vs ${t.original} (“${t.originalHook}”): ${t.verdict}`):['- None running.']),'',
 '## Pipeline','',...data.pipeline.map(p=>`- ${p.title}: ${p.stage||'done'} (${p.state})`),'',
 '## For Claude','',...(data.forClaude.length?data.forClaude.map(t=>'- '+t):['- Nothing open. Use the posts table to decide the next brief.']),'',
 '## Open owner decisions','',...(data.openDecisions.length?data.openDecisions.map(t=>'- '+t):['- None.']),'',
 'Numbers are totals from Shopify and Metricool as read by the worker. Estimated orders are TikTok-referred orders near a post, not proof the post caused them.'];
const dir=process.env.SEAJADO_REPORTS?path.resolve(process.env.SEAJADO_REPORTS):path.join(root,'reports');await mkdir(dir,{recursive:true});
await writeFile(path.join(dir,today+'.json'),JSON.stringify(data,null,1));await writeFile(path.join(dir,today+'.md'),L.join('\n')+'\n');
console.log('Wrote reports/'+today+'.md and .json. Commit them on branch chatgpt/reports and push, so Claude can read them.');
