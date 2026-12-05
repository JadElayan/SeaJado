// Browser tests for meiya-office.html. Run: node tests/office.test.cjs  (needs playwright + chromium)
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs'),os=require('os');
const F='file://'+path.resolve(__dirname,'..','meiya-office.html');
const SH=path.join(os.tmpdir(),'meiya-shots');fs.mkdirSync(SH,{recursive:true});
(async()=>{
const b=await chromium.launch();const res=[];const ok=(n,v,x='')=>res.push((v?'PASS ':'FAIL ')+n+(x?' '+x:''));
let ctx=await b.newContext({viewport:{width:1440,height:810},acceptDownloads:true});let p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(F);await p.waitForTimeout(500);
// weather: every mode applies, and the choice is remembered
for(const [m,k,v] of [['night','night',1],['rain','rain',1],['overcast','cloud',1],['day','night',0]]){await p.evaluate(m=>window.meiya.setWeather(m),m);ok('weather '+m,(await p.evaluate(()=>window.meiya.weather))[k]===v)}
ok('weather choice saved',(await p.evaluate(()=>localStorage.getItem('meiya-weather-v1')))==='day');
await p.click('#wxToggle');ok('weather button cycles',/Overcast/.test(await p.textContent('#wxToggle')));await p.evaluate(()=>window.meiya.setWeather('day'));
// cafe interior and back
await p.click('button[aria-label="Enter the matcha café"]');await p.waitForTimeout(700);ok('cafe opens',(await p.evaluate(()=>window.meiya.scene))==='cafe');
await p.click('button[aria-label="Talk to the barista"]');await p.waitForTimeout(900);ok('barista speaks',/Barista/.test(await p.textContent('#dlgSr')));
await p.keyboard.press('Escape');await p.waitForTimeout(300);ok('cafe esc to city',(await p.evaluate(()=>window.meiya.scene))==='city');
// the two buildings beside Meiya HQ open their own desks; in this preview (no local server) they say so instead of showing data
await p.click('button[aria-label^="Enter the Conviction Desk"]');await p.waitForTimeout(1600);ok('Conviction Desk opens',(await p.evaluate(()=>window.meiya.scene))==='building'&&/Conviction Desk/.test(await p.textContent('#leftTitle')));
ok('Conviction Desk is honest offline',(await p.locator('text=Open AgentCity on your computer').count())===1);
await p.keyboard.press('Escape');await p.waitForTimeout(500);ok('Esc leaves the building',(await p.evaluate(()=>window.meiya.scene))==='city');
await p.click('button[aria-label^="Enter Personal HQ"]');await p.waitForTimeout(1600);ok('Personal HQ opens',/Personal HQ/.test(await p.textContent('#leftTitle'))&&(await p.locator('.owTabs button').allTextContents()).join('|')==='Calendar|Goals|Career');
// voice: commands are understood; nothing risky happens by voice
{const P=t=>p.evaluate(t=>window.agentVoice.parse(t),t);ok('voice button',(await p.locator('#voiceBtn').count())===1);
 const g=await P('Add goal run three times a week');ok('voice: add goal with times a week',g.kind==='goal'&&g.text==='Run'&&g.perWeek===3,JSON.stringify(g));
 const g2=await P('add a goal finish my portfolio');ok('voice: one-time goal',g2.kind==='goal'&&g2.text==='Finish my portfolio'&&g2.perWeek===null);
 ok('voice: calendar opens Personal HQ',JSON.stringify(await P('show my calendar'))===JSON.stringify({kind:'building',b:'personal',tab:'calendar',sub:null}));
 ok('voice: resume',(await P('open my resume')).sub==='resume');ok('voice: conviction week',(await P('Conviction this week')).tab==='week');
 ok('voice: never approves',(await P('approve the announcement')).kind==='refuse'&&(await P('send it')).kind==='refuse');
 ok('voice: places',(await P('go to the city')).to==='city'&&(await P('open Meiya')).to==='office'&&(await P('connect my calendar')).kind==='connect');
 await p.evaluate(()=>vcRun({kind:'building',b:'personal',tab:'goals'}));await p.waitForTimeout(1500);ok('voice opens a tab',(await p.locator('.owTabs button[aria-pressed=true]').textContent())==='Goals');
}
await p.click('#goCity');await p.waitForTimeout(500);
await p.click('button[aria-label="Enter Meiya HQ"]');await p.waitForTimeout(800);
const names=['Bilal','James','Marcus','Sam','Kian','Liam','Stony','Augustine','Kaylee'];
// staff wander: someone leaves their desk within 30s, never more than 2 at once, always inside the room
await p.waitForFunction(()=>walkers.some(w=>w.mode!=='seat'),null,{timeout:30000});ok('staff walk around',true);
const w0=await p.evaluate(()=>({n:walkers.filter(w=>w.mode!=='seat').length,inside:walkers.every(w=>w.at.x>8&&w.at.x<632&&w.at.y>60&&w.at.y<350)}));ok('walkers: max 2 and inside room',w0.n<=2&&w0.inside,JSON.stringify(w0));
ok('9 desks + owner reachable',await p.locator('#hotspots button[aria-label^="Visit"]').count()===9&&await p.locator('#hotspots button[aria-label^="Open your desk"]').count()===1);
for(const n of names){
  await p.click(`button[aria-label^="Visit ${n}"]`);await p.waitForTimeout(650);
  const st=await p.evaluate(()=>({sy:scrollY,sh:document.documentElement.scrollHeight,ih:innerHeight,sx:document.documentElement.scrollWidth,iw:innerWidth,name:document.getElementById('npcName').textContent,model:/Best model/.test(document.getElementById('leftBody').textContent)}));
  ok('profile '+n,st.name===n&&st.sy===0&&st.sh<=st.ih&&st.sx<=st.iw&&st.model,JSON.stringify(st));
  await p.keyboard.press('Escape');await p.waitForTimeout(150);
  ok('esc to office '+n,(await p.evaluate(()=>window.meiya.scene))==='office');
}
// owner
await p.click('button[aria-label^="Open your desk"]');await p.waitForTimeout(650);
ok('owner desk opens on To do: a plain checklist, honest about preview mode',/things? to do|Nothing to do/.test(await p.textContent('.owTodo h2'))&&/Preview only/.test(await p.textContent('.owTodo'))&&await p.locator('.owList li').count()>=1&&await p.locator('.owTabs button').count()===3);
ok('To do keeps the ChatGPT and Claude messages',await p.locator('button:has-text("Copy message for ChatGPT")').count()===1&&await p.locator('button:has-text("Copy message for Claude")').count()===1);
ok('left panel: date, things to do, next run',/things? to do|Nothing to do/.test(await p.textContent('.owLeft'))&&/Next ChatGPT run/.test(await p.textContent('.owLeft')));
ok('To do shows the holiday planner and at most 4 idea cards',await p.locator('.owCal li').count()>=1&&await p.locator('.owIdea').count()<=4&&await p.locator('.owIdeas h2').count()===1);
await p.click('.owTabs button[data-k=posts]');await p.waitForTimeout(800);
ok('Posts: one card per post, hook tests inside their original, a step bar each',await p.locator('.owCard').count()===3&&await p.locator('.owVariants').count()===3&&await p.locator('.owSteps').count()===3,String(await p.locator('.owCard').count()));
ok('creator posts carry their words on the picture by default, with a switch to type them in TikTok instead',await p.locator('.owWords').count()===0&&await p.locator('.owSwitch').count()===6&&await p.locator('.owSwitch button[aria-pressed=true]:has-text("On the picture")').count()===3);
await p.locator('.owCard >> nth=0 >> button:has-text("See it on a phone")').click();await p.waitForTimeout(500);
ok('TikTok Shop is live: posts default to a product link and the last words say “tap the link below”',await p.locator('.owSwitch button[aria-pressed=true]:has-text("Product link")').count()===3&&await p.evaluate(()=>SHOWS.filter(s=>!s.brief.variantOf).every(s=>/tap the link below/.test(s.slides.map(x=>[x.t,x.s].join(' ')).join(' '))&&!/link in bio/.test(s.slides.map(x=>[x.t,x.s].join(' ')).join(' ')))));
ok('phone preview opens at 9:16',await p.locator('.owPhone').count()===1&&await p.evaluate(()=>{const r=document.querySelector('.owPhone').getBoundingClientRect();return Math.abs(r.height/r.width-16/9)<.12}));
await p.keyboard.press('ArrowRight');await p.keyboard.press('Escape');await p.waitForTimeout(300);
ok('Escape closes only the preview',await p.locator('.owModal').count()===0&&await p.locator('.owRoot').count()===1);
await p.click('.owTabs button[data-k=results]');await p.waitForTimeout(300);ok('Results tab opens',await p.locator('.owResults').count()===1);
await p.click('.owHowBtn');await p.waitForTimeout(500);
ok('How it works keeps the full status board',/Every post, desk by desk/.test(await p.textContent('.today'))&&await p.locator('.pipe tr').count()===7&&await p.locator('.pipe td.unknown').count()===3&&await p.locator('.pipe td.later').count()===3,String(await p.locator('.pipe tr').count()));
await p.click('.owHow .segs button:has-text("Old desk")');await p.waitForTimeout(400);
ok('desk lists 3 posts and 3 hook tests',await p.locator('.pcard').count()===6&&/6In production/.test(await p.textContent('.tiles')),(await p.textContent('.tiles')));
await p.click('.pcard >> nth=0 >> button.prim:has-text("Open")');await p.waitForTimeout(500);
ok('desk detail shows Stony’s brand check and the photo sources',/Stony’s brand check · passes/.test(await p.textContent('#rightBody'))&&/(owner photograph|AI-generated studio image \(label checked\)), asset \d+/.test(await p.textContent('#rightBody')));
ok('photo posts never ask for generated images',await p.locator('button:has-text("Copy ChatGPT image prompts")').count()===0);
await p.click('text=← Back to my desk');await p.waitForTimeout(200);
ok('submitted-by is shown on cards',/Submitted by (Bilal|James|Kian)/.test(await p.textContent('.pcard')));
ok('both photo briefs render without errors',await p.evaluate(()=>{try{const cv=document.createElement('canvas');cv.width=216;cv.height=384;const g=cv.getContext('2d');SHOWS.forEach(s=>s.slides.forEach(sl=>renderSlide(g,sl,216,384)));return SHOWS.length===6&&SHOWS.every(s=>s.kind==='photo'&&s.slides.length>=2)}catch(e){return String(e)}}));
ok('every live brief passes the brand gate in the browser too',await p.evaluate(()=>SHOWS.every(s=>brandLint(s.brief,MEIYA_DATA.products).pass)));
await p.keyboard.press('Escape');await p.waitForTimeout(500);
ok('eight handoff lines and ten desk markers are drawn',(await p.locator('#transferLines .flowPath').count())===8&&(await p.locator('#transferLines .deskMark').count())===10,String(await p.locator('#transferLines .flowPath').count()));
// research pane has linked sources and honest limits
await p.click('button[aria-label^="Visit Kian"]');await p.waitForTimeout(650);
const rt=await p.textContent('#rightBody');ok('research: honest limits + links',/could not/i.test(rt)&&await p.locator('#rightBody a[href^="https://"]').count()>10);
await p.keyboard.press('Escape');
// notes persistence
await p.click('button[aria-label^="Visit Marcus"]');await p.waitForTimeout(600);
await p.fill('#roleNote','remember the matcha shot');
await p.reload();await p.waitForTimeout(400);
await p.click('button[aria-label="Enter Meiya HQ"]');await p.waitForTimeout(700);await p.click('button[aria-label^="Visit Marcus"]');await p.waitForTimeout(600);
ok('note persists',(await p.inputValue('#roleNote'))==='remember the matcha shot');
// tracker: empty state, add posts, verdict logic, persistence, csv
ok('tracker empty state',/No posts logged yet/.test(await p.textContent('.ins')));
await p.click('.addbox summary');
const addPost=async(show)=>{await p.selectOption('.arow select',show);await p.click('text=Add to tracker')};
for(let i=0;i<3;i++)await addPost('green-tea-like-v1');
for(let i=0;i<3;i++)await addPost('molly-tea-like-v1');
ok('6 rows logged',await p.locator('.log tbody tr, .log tr').count()===7);
await p.click('text=Add my @matchastudy56 post');await p.click('text=Add my @matchastudy56 post');
ok('baseline post added once',(await p.evaluate(()=>loadPosts().filter(q=>q.id==='baseline-matchastudy56').length))===1&&(await p.evaluate(()=>loadPosts().find(q=>q.id==='baseline-matchastudy56').views))===2496);
await p.evaluate(()=>{savePosts(loadPosts().filter(q=>q.id!=='baseline-matchastudy56'))});await p.reload();await p.waitForTimeout(400);await p.click('button[aria-label="Enter Meiya HQ"]');await p.waitForTimeout(700);await p.click('button[aria-label^="Visit Marcus"]');await p.waitForTimeout(600);
const rows=await p.locator('.log tr').count();
for(let r=1;r<rows;r++){const row=p.locator('.log tr').nth(r);const show=(await row.locator('td.hk b').textContent()).trim();
  await row.locator('input').nth(0).fill('1000');await row.locator('input').nth(7).fill(show==='green-tea-like-v1'?'3':'0')}
await p.waitForTimeout(100);
const insText=await p.textContent('.ins');
const gift=await p.locator('.ins tr',{hasText:'Matcha / green tea'}).textContent(),scent=await p.locator('.ins tr',{hasText:'Molly Tea / jasmine'}).textContent();
ok('verdict DO MORE for the winner',/DO MORE/.test(gift),gift);ok('verdict STOP OR CHANGE for the loser',/STOP OR CHANGE/.test(scent),scent);
await p.click('button:has-text("Hook length")');ok('dimension switch',/Medium|Short|Long/.test(await p.textContent('.ins')));
await p.selectOption('.tctrl select','Saves per 1k views');ok('kpi switch',/Overall saves per 1k views/.test(await p.textContent('.tracker')));
const [csv]=await Promise.all([p.waitForEvent('download'),p.click('text=Export CSV')]);const csvPath=path.join(SH,'t.csv');await csv.saveAs(csvPath);
const csvText=fs.readFileSync(csvPath,'utf8');ok('csv export',(csvText.match(/^p[0-9a-z]+,/gm)||[]).length===6&&/^id,date,show,pillar/.test(csvText));
// ChatGPT round trip: paste a CSV with filled-in numbers and the existing rows update
await p.click('summary:has-text("Get results from ChatGPT")');
const pasted=await p.evaluate(()=>{const ps=loadPosts();ps.forEach(q=>{q.views=5000;q.saves=50});return toCSV(ps)});
await p.fill('textarea[aria-label="Pasted CSV"]',pasted);await p.click('text=Import pasted CSV');await p.waitForTimeout(150);
ok('paste import updates rows',/Updated 6 posts, added 0/.test(await p.textContent('.tracker')),(await p.textContent('.tracker')).match(/Updated[^.]*\./)?.[0]);
ok('views updated to 30000',(await p.evaluate(()=>loadPosts().reduce((a,q)=>a+q.views,0)))===30000);
await p.reload();await p.waitForTimeout(400);await p.click('button[aria-label="Enter Meiya HQ"]');await p.waitForTimeout(700);await p.click('button[aria-label^="Visit Marcus"]');await p.waitForTimeout(600);
ok('tracker persists after reload',(await p.locator('.log tr').count())===7);
await p.keyboard.press('Escape');
// Sam: nothing queued until the owner approves a real campaign
await p.click('button[aria-label^="Visit Sam"]');await p.waitForTimeout(600);
ok('queue starts empty',/Nothing is queued/.test(await p.textContent('#rightBody')));
await p.keyboard.press('Escape');
// slides: 9 shows, nav, export, ratio
await p.click('button[aria-label^="Visit James"]');await p.waitForTimeout(650);
ok('6 slideshows',await p.locator('.vbar select option').count()===6);
await p.click('button[aria-label="Next slide"]');ok('next slide',/Slide 2 of \d/.test(await p.textContent('.count')));
await p.focus('.viewer');await p.keyboard.press('ArrowRight');ok('arrow key',/Slide 3 of \d/.test(await p.textContent('.count')));
await p.click('text=Export slide PNG');await p.waitForTimeout(300);ok('export from a double-clicked file explains itself instead of failing silently',/launcher to export/.test(await p.textContent('.vstat')));
const bb=await p.evaluate(()=>{const c=document.querySelector('.slideBox canvas').getBoundingClientRect();return c.width/c.height});ok('slide 9:16',Math.abs(bb-0.5625)<0.01,String(bb));
await p.click('#goBack');ok('back button',(await p.evaluate(()=>window.meiya.scene))==='office');
await p.click('button[aria-label^="Visit Sam"]');await p.waitForTimeout(600);await p.goBack();await p.waitForTimeout(300);
ok('browser back',(await p.evaluate(()=>window.meiya.scene))==='office');
await p.click('#goCity');await p.waitForTimeout(200);
await p.click('#motionToggle');const a=await p.evaluate(()=>document.getElementById('world').toDataURL());await p.waitForTimeout(600);const a2=await p.evaluate(()=>document.getElementById('world').toDataURL());ok('motion paused frozen',a===a2);
await p.click('#motionToggle');const m1=await p.evaluate(()=>document.getElementById('world').toDataURL());await p.waitForTimeout(700);const m2=await p.evaluate(()=>document.getElementById('world').toDataURL());ok('motion runs',m1!==m2);
ok('no page errors',errs.length===0,JSON.stringify(errs));
await ctx.close();
// csv import round-trip in a fresh browser profile
ctx=await b.newContext({viewport:{width:1440,height:810}});p=await ctx.newPage();await p.goto(F);await p.waitForTimeout(300);
await p.click('button[aria-label="Enter Meiya HQ"]');await p.waitForTimeout(700);await p.click('button[aria-label^="Visit Marcus"]');await p.waitForTimeout(600);
await p.setInputFiles('.tracker input[type=file]',csvPath);await p.waitForTimeout(300);
ok('csv import round-trip',(await p.locator('.log tr').count())===7&&/DO MORE/.test(await p.textContent('.ins')));
await ctx.close();
ctx=await b.newContext({viewport:{width:1440,height:810},reducedMotion:'reduce'});p=await ctx.newPage();await p.goto(F);await p.waitForTimeout(300);
const r1=await p.evaluate(()=>document.getElementById('world').toDataURL());await p.waitForTimeout(600);const r2=await p.evaluate(()=>document.getElementById('world').toDataURL());
ok('reduced-motion starts still',r1===r2&&/Motion off/.test(await p.textContent('#motionToggle')));await ctx.close();
ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true});p=await ctx.newPage();await p.goto(F);await p.waitForTimeout(400);
await p.tap('#roster >> text=Enter Meiya');await p.waitForTimeout(700);
await p.tap('#roster >> text=James');await p.waitForTimeout(700);await p.screenshot({path:SH+'/m_james.png'});
await p.tap('#tabPerson');await p.waitForTimeout(200);
await p.tap('#goBack');await p.tap('#roster >> text=Marcus');await p.waitForTimeout(700);
const mo=await p.evaluate(()=>({sx:document.documentElement.scrollWidth,iw:innerWidth,sy:scrollY}));ok('mobile no overflow (incl. tracker)',mo.sx<=mo.iw&&mo.sy===0,JSON.stringify(mo));
await ctx.close();
console.log(res.join('\n'));console.log(res.filter(r=>r.startsWith('FAIL')).length?'SOME FAILED':'ALL PASSED ('+res.length+')');
await b.close();process.exit(res.some(r=>r.startsWith('FAIL'))?1:0)})();
