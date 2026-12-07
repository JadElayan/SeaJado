// The two buildings beside Meiya HQ: Conviction Desk and Personal HQ (server/buildings.mjs, tools/conviction.mjs).
import test from 'node:test';import assert from 'node:assert/strict';import {mkdtemp,readdir,readFile} from 'node:fs/promises';import {tmpdir} from 'node:os';import path from 'node:path';import {deflateRawSync,crc32} from 'node:zlib';
import {ConvictionStore,PersonalStore,parseHandoff,finalText,xLength,postIssues,unzip,icsEvents,classify,withoutRobinhood,atsMatch,jdKeywords,splitResult,careerPrompt,weekStart,REFERRAL_LINE} from '../server/buildings.mjs';
import {run,outreachContacts} from '../tools/conviction.mjs';

const HANDOFF=`# Handoff
Snapshot as of December 4, 2026, Pacific time.

## Recorded strategy evidence
| Example | Historical card | Paper status |
|---|---|---|
| Stay With Gold While It’s Rising (GLD) | Five years: +73.4%, max drawdown 11.9%. | No deployment verified. |

## X copy for review

**Announcement** — I’m joining @tryconviction (YC S25) as a campus ambassador at UC Irvine!
Visual: supplied navy Conviction logo. Alt: White Conviction logo on navy background.

**Gold** — One rule for $GLD: hold above its 50-day moving average and exit below.
Visual: GLD equity curve with backtest dates. Alt: Simulated equity curve for a gold trend strategy.

## Proposed original backtest prompts

**MSFT volume filter** — Backtest two MSFT breakout rules. Backtest only.

## Robinhood outreach

| Contact | LinkedIn | Status |
|---|---|---|
| Alex Rivera, Early Talent | https://www.linkedin.com/in/example-a/ | Direct message sent and verified. |
| Jordan Lee, Product Design | https://www.linkedin.com/in/example-b/ | Direct message gated by Premium. |

## Reference links

- Conviction X: https://x.com/tryconviction
- Robinhood posting: https://example.com/robinhood
`;
const PROMPT='# Prompt\n\nYou are the assistant. This is the handoff for two workstreams: Conviction campus ambassador content and Robinhood product outreach.\n\nKeep copy concise. For Robinhood, prioritize product management. Never generate fake charts.';
const PNG=Buffer.from('89504e470d0a1a0a0000000d49484452','hex');
/* tiny zip writer so the import is tested with a real zip, as Jad receives it */
function zip(files){const parts=[],central=[];let off=0;for(const [name,buf] of Object.entries(files)){const n=Buffer.from(name),data=deflateRawSync(buf),crc=crc32(buf);
  const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(20,4);h.writeUInt16LE(8,8);h.writeUInt32LE(crc,14);h.writeUInt32LE(data.length,18);h.writeUInt32LE(buf.length,22);h.writeUInt16LE(n.length,26);parts.push(h,n,data);
  const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(8,10);c.writeUInt32LE(crc,16);c.writeUInt32LE(data.length,20);c.writeUInt32LE(buf.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(off,42);central.push(c,n);off+=30+n.length+data.length}
  const cd=Buffer.concat(central),e=Buffer.alloc(22);e.writeUInt32LE(0x06054b50,0);e.writeUInt16LE(Object.keys(files).length,8);e.writeUInt16LE(Object.keys(files).length,10);e.writeUInt32LE(cd.length,12);e.writeUInt32LE(off,16);return Buffer.concat([...parts,cd,e])}

test('handoff parsing: drafts, evidence, backtests and links; Robinhood stays out',()=>{const h=parseHandoff(HANDOFF);
  assert.equal(h.date,'December 4, 2026');assert.equal(h.posts.length,2);assert.equal(h.posts[0].image,'Conviction-logo.png');assert.equal(h.posts[1].image,null);assert.match(h.posts[1].missingAsset,/GLD equity curve/);
  assert.match(h.posts[1].evidence,/73\.4%/);assert.equal(h.backtests[0].title,'MSFT volume filter');assert.deepEqual(h.links.map(l=>l.label),['Conviction X']);
  const w=withoutRobinhood(PROMPT);assert.doesNotMatch(w,/robinhood/i);assert.match(w,/Never generate fake charts/);
  assert.equal(outreachContacts(HANDOFF).length,2);assert.equal(outreachContacts(HANDOFF)[0].status,'messaged')});

test('import from the zip: images renamed, the brief PDF never copied, Robinhood contacts go to Personal HQ',async()=>{const rt=await mkdtemp(path.join(tmpdir(),'bd-'));const zf=path.join(rt,'h.zip');
  const {writeFile}=await import('node:fs/promises');await writeFile(zf,zip({'HANDOFF.md':Buffer.from(HANDOFF),'AGENCY-PROMPT.md':Buffer.from(PROMPT),'assets/Conviction-logo.png':PNG,'assets/Conviction-feed.png':Buffer.concat([PNG,Buffer.from('A')]),'assets/Conviction-strategies.png':Buffer.concat([PNG,Buffer.from('B')]),'assets/Campus-Ambassador-Brief.pdf':Buffer.from('%PDF secret')}));
  assert.equal(Object.keys(unzip(await readFile(zf))).length,6);
  const logs=[];await run(['import',zf],{runtime:rt,log:m=>logs.push(m)});
  const files=await readdir(path.join(rt,'conviction','assets'));assert.deepEqual(files.sort(),['Conviction-feed.png','Conviction-logo.png','Conviction-strategies.png']);
  assert.equal((await readFile(path.join(rt,'conviction','assets','Conviction-strategies.png'))).toString().slice(-1),'A','the swapped names are fixed');
  const all=JSON.stringify(await new ConvictionStore(rt).get());assert.doesNotMatch(all,/%PDF|Robinhood/);assert.ok(logs.some(l=>/kept internal/.test(l)));
  const v=await new ConvictionStore(rt).view();assert.ok(v.posts.every(p=>p.status==='review'));
  const ps=await new PersonalStore(rt).get();assert.equal(ps.career.contacts.length,2);
  await run(['import',zf],{runtime:rt,log:()=>{}});assert.equal((await new ConvictionStore(rt).get()).posts.length,2,'importing twice adds nothing');assert.equal((await new PersonalStore(rt).get()).career.contacts.length,2,'no duplicate outreach')});

test('referral rule and X length',()=>{const p={caption:'Try my strategy.',referral:true};
  assert.equal(finalText(p,null),'Try my strategy.\n\n'+REFERRAL_LINE+': [LINK]');assert.equal(finalText(p,'https://c.ai/r/jad'),'Try my strategy.\n\n'+REFERRAL_LINE+': https://c.ai/r/jad');
  assert.equal(xLength('a https://example.com/very/long/link/here'),2+23);
  assert.ok(postIssues({channel:'x',caption:'x'.repeat(281),noImage:true},null).some(i=>/Too long/.test(i)));
  assert.ok(postIssues({channel:'x',caption:'hi',image:null},null).some(i=>/Missing asset/.test(i)))});

test('nothing goes out unapproved; [LINK] and missing images block it',async()=>{const rt=await mkdtemp(path.join(tmpdir(),'bd-'));const s=new ConvictionStore(rt);
  const [a,b]=await s.addPosts([{title:'Gold',channel:'x',caption:'One rule for $GLD.',missingAsset:'GLD chart',status:'posted'},{title:'Try it',channel:'x',caption:'Build one yourself.',referral:true,noImage:true}]);
  let v=await s.view();assert.ok(v.posts.every(p=>p.status==='review'),'added drafts always start in review');
  await assert.rejects(s.act({action:'approve',id:a}),/Missing asset/);
  await s.act({action:'approve',id:b});await assert.rejects(s.act({action:'scheduled',id:b}),/Pick the day/);
  await s.act({action:'plan',id:b,day:'2099-01-05',time:'09:00'});await assert.rejects(s.act({action:'scheduled',id:b}),/referral link/);
  await s.act({action:'referral',url:'https://convictiontrade.ai/r/jad'});await assert.rejects(s.act({action:'scheduled',id:b}),/changed after you approved/);
  await s.act({action:'unapprove',id:b});await s.act({action:'approve',id:b});v=await s.act({action:'scheduled',id:b});assert.equal(v.posts.find(p=>p.id===b).status,'scheduled');
  assert.match(v.posts.find(p=>p.id===b).text,/qualifying referrals: https:\/\/convictiontrade\.ai\/r\/jad$/);
  await s.act({action:'week',key:'signups',value:3});v=await s.view();assert.equal(v.week.tracker.goals.find(g=>g.k==='signups').value,3);
  await assert.rejects(s.act({action:'referral',url:'javascript:alert(1)'}),/https/)});

test('calendar: Google iCal events, weekly repeats, exams and deadlines',async()=>{const ics=['BEGIN:VCALENDAR','BEGIN:VEVENT','DTSTART:20261210T170000Z','DTEND:20261210T190000Z','SUMMARY:ICS 31 Final Exam','LOCATION:SSL 270','END:VEVENT',
  'BEGIN:VEVENT','DTSTART;VALUE=DATE:20261208','SUMMARY:Essay due','END:VEVENT','BEGIN:VEVENT','DTSTART:20261207T100000','DTEND:20261207T112000','RRULE:FREQ=WEEKLY;BYDAY=MO,WE;COUNT=4','EXDATE:20261209T100000','SUMMARY:INF 43 Lecture','END:VEVENT',
  'BEGIN:VEVENT','DTSTART:20261211T100000Z','SUMMARY:Cancelled thing','STATUS:CANCELLED','END:VEVENT','END:VCALENDAR'].join('\r\n');
  const ev=icsEvents(ics,new Date(2026,11,1),new Date(2027,0,15));assert.equal(ev.filter(e=>e.title==='INF 43 Lecture').length,3,'4 repeats minus 1 excluded date');
  assert.equal(ev.find(e=>/Final/.test(e.title)).kind,'exam');assert.equal(ev.find(e=>/Essay/.test(e.title)).kind,'deadline');assert.ok(!ev.some(e=>/Cancelled/.test(e.title)));
  assert.equal(classify('Problem set 4 due'),'deadline');assert.equal(classify('DUE TONIGHT: ICS 31 Lab 10 + Wk 9 exam retakes'),'deadline');assert.equal(classify('STATS 7 Midterm 2'),'exam');assert.equal(classify('Dinner with Sam'),'event');
  const rt=await mkdtemp(path.join(tmpdir(),'bd-'));let calls=0;const p=new PersonalStore(rt,{fetchImpl:async u=>{calls++;return{ok:true,status:200,text:async()=>ics}},now:()=>new Date(2026,11,5,12)});
  await assert.rejects(p.act({action:'ics',url:'https://evil.example.com/cal.ics'}),/Secret address/);
  const v=await p.act({action:'ics',url:'https://calendar.google.com/calendar/ical/abc%40group/private-123/basic.ics'});assert.ok(v.calendar.events.length>=4);await p.view();assert.equal(calls,1,'cached for ten minutes');
  assert.doesNotMatch(JSON.stringify(v),/private-123/,'the secret address is never sent back to the page')});

test('goals and the weekly plan',async()=>{const rt=await mkdtemp(path.join(tmpdir(),'bd-'));const p=new PersonalStore(rt,{fetchImpl:async()=>{throw Error('no network')},now:()=>new Date(2026,11,5,12)});
  let v=await p.act({action:'goal-add',text:'Run',area:'Health',perWeek:3});const id=v.goals[0].id;v=await p.act({action:'goal-log',id});v=await p.act({action:'goal-log',id});assert.equal(v.goals[0].thisWeek,2);
  v=await p.act({action:'goal-unlog',id});assert.equal(v.goals[0].thisWeek,1);v=await p.act({action:'plan',text:'1. Finals'});assert.equal(v.plan,'1. Finals');assert.equal(v.week,weekStart('2026-12-05'))});

test('career: saved resume, ATS keywords, Claude prompt that never invents, reply saved',async()=>{const rt=await mkdtemp(path.join(tmpdir(),'bd-'));const p=new PersonalStore(rt);
  const jd='Product Management Intern. Run A/B testing, analyze metrics with SQL, partner with engineering on the roadmap. SQL required. Strong communication.';
  assert.ok(jdKeywords(jd).includes('a/b testing'));assert.ok(jdKeywords(jd).includes('sql'));
  await assert.rejects(p.act({action:'app-add',company:'X',role:'Y',jd:''}),/job description/);
  await p.act({action:'resume',text:'Campus Ambassador, Conviction. Built React and SQL features. Ran A/B testing on TikTok posts.'});
  let v=await p.act({action:'app-add',company:'Robinhood',role:'PM Intern',jd});const a=v.career.applications[0];assert.ok(a.ats.found.includes('sql'));assert.ok(a.ats.missing.includes('roadmap'));
  assert.match(a.prompt,/Never invent/);assert.match(a.prompt,/never "Intern"/);assert.match(a.prompt,/Campus Ambassador, Conviction/);
  await assert.rejects(p.act({action:'app-result',id:a.id,text:'just a letter'}),/COVER LETTER/);
  v=await p.act({action:'app-result',id:a.id,text:'=== COVER LETTER ===\nDear team\n=== RESUME ===\nJad Elayan\nSQL, A/B testing, roadmap\n=== GAPS (NOT ADDED) ===\nNone'});
  const b=v.career.applications[0];assert.equal(b.coverLetter,'Dear team');assert.match(b.resume,/roadmap/);assert.equal(b.gaps,'None');assert.ok(b.atsTailored.score>=b.ats.score);
  v=await p.act({action:'app-status',id:a.id,status:'applied'});assert.ok(v.career.applications[0].appliedOn);
  await p.act({action:'contact-add',name:'Ana',url:'https://www.linkedin.com/in/ana/'});await assert.rejects(p.act({action:'contact-add',name:'Ana 2',url:'https://www.linkedin.com/in/ana/'}),/no duplicate/);
  assert.deepEqual(splitResult('nothing'),{coverLetter:'',resume:'',gaps:''});assert.match(careerPrompt('',{company:'A',role:'B',jd:'C'}),/no resume saved yet/)});

test('apply: referral link, caption edits by title, skip; never approves; leaves scheduled posts alone',async()=>{const rt=await mkdtemp(path.join(tmpdir(),'bd-'));const st=new ConvictionStore(rt);
  await st.addPosts([{title:'Announcement',caption:'Joining as campus ambassador.',noImage:true},{title:'Gold',caption:'old',missingAsset:'GLD chart'},{title:'Navy Fleet',caption:'old fleet',noImage:true}]);
  const {applyChanges}=await import('../tools/conviction.mjs');
  const out=await applyChanges(st,{referralUrl:'https://convictiontrade.ai/?utm_source=campus_ambassador&utm_content=jad',posts:[{title:'Gold',caption:'One rule for $GLD.\n\nI may earn from qualifying referrals. https://convictiontrade.ai/?x=1',referral:true},{title:'navy fleet',caption:'New fleet text',referral:true},{title:'Nope',caption:'x'}],skip:['Announcement']});
  const v=await st.view(),g=v.posts.find(p=>p.title==='Gold'),n=v.posts.find(p=>p.title==='Navy Fleet');
  assert.equal(g.caption,'One rule for $GLD.');assert.equal(g.text,'One rule for $GLD.\n\nI may earn from qualifying referrals: https://convictiontrade.ai/?utm_source=campus_ambassador&utm_content=jad');
  assert.equal(n.caption,'New fleet text');assert.ok(v.posts.every(p=>p.status!=='approved'));assert.equal(v.posts.find(p=>p.title==='Announcement').status,'skipped');assert.ok(out.some(l=>/No post called “Nope”/.test(l)));
  assert.ok(xLength(g.text)<=280)});
