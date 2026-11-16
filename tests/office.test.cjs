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
await p.click('button[aria-label="Enter Meiya HQ"]');await p.waitForTimeout(800);
const names=['Bilal','James','Gabby','Sam','Kian','Liam','Stony','Augustine','Kaylee'];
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
ok('owner desk opens on the worker-queue campaigns',/Your campaign desk/.test(await p.textContent('#rightBody')));
await p.click('text=Illustrated posts (upload by hand)');await p.waitForTimeout(300);
ok('illustrated desk shows 35 waiting',/35/.test(await p.textContent('.tiles')));
await p.click('.pcard >> nth=0 >> text=Open');await p.waitForTimeout(500);
ok('desk detail shows who submitted',/Submitted by Bilal/.test(await p.textContent('#rightBody')));
await p.fill('input[aria-label^="Note to"]','shorter hook please');await p.click('button:has-text("Send back")');await p.waitForTimeout(150);
ok('send back keeps the note',/Sent back: shorter hook please/.test(await p.textContent('#rightBody')));
await p.click('button:has-text("Approve") >> nth=0');await p.waitForTimeout(150);
const [pk]=await Promise.all([p.waitForEvent('download'),p.click('text=Download post package')]);const zp=path.join(SH,'pkg.zip');await pk.saveAs(zp);
ok('post package is a valid zip',/^meiya-gift-1\.zip$/.test(pk.suggestedFilename())&&require('child_process').execSync('python3 -c "import zipfile,sys;z=zipfile.ZipFile(sys.argv[1]);print(z.testzip(),len(z.namelist()))" '+zp).toString().trim()==='None 8');
await p.click('text=← Back to my desk');await p.waitForTimeout(200);
ok('desk counts update',(await p.evaluate(()=>deskCounts())).waiting===34&&(await p.evaluate(()=>deskCounts())).approved===1);
ok('all 35 posts render without errors',await p.evaluate(()=>{try{const cv=document.createElement('canvas');cv.width=216;cv.height=384;const g=cv.getContext('2d');SHOWS.forEach(s=>s.slides.forEach(sl=>renderSlide(g,sl,216,384)));return SHOWS.length===35}catch(e){return String(e)}}));
await p.keyboard.press('Escape');
// research pane has linked sources and honest limits
await p.click('button[aria-label^="Visit Kian"]');await p.waitForTimeout(650);
const rt=await p.textContent('#rightBody');ok('research: honest limits + links',/could not/i.test(rt)&&await p.locator('#rightBody a[href^="https://"]').count()>10);
await p.keyboard.press('Escape');
// notes persistence
await p.click('button[aria-label^="Visit Gabby"]');await p.waitForTimeout(600);
await p.fill('#roleNote','remember the matcha shot');
await p.reload();await p.waitForTimeout(400);
await p.click('button[aria-label="Enter Meiya HQ"]');await p.waitForTimeout(700);await p.click('button[aria-label^="Visit Gabby"]');await p.waitForTimeout(600);
ok('note persists',(await p.inputValue('#roleNote'))==='remember the matcha shot');
// tracker: empty state, add posts, verdict logic, persistence, csv
ok('tracker empty state',/No posts logged yet/.test(await p.textContent('.ins')));
await p.click('.addbox summary');
const addPost=async(show)=>{await p.selectOption('.arow select',show);await p.click('text=Add to tracker')};
for(let i=0;i<3;i++)await addPost('gift-1');
for(let i=0;i<3;i++)await addPost('scent-1');
ok('6 rows logged',await p.locator('.log tbody tr, .log tr').count()===7);
await p.click('text=Add my @matchastudy56 post');await p.click('text=Add my @matchastudy56 post');
ok('baseline post added once',(await p.evaluate(()=>loadPosts().filter(q=>q.id==='baseline-matchastudy56').length))===1&&(await p.evaluate(()=>loadPosts().find(q=>q.id==='baseline-matchastudy56').views))===2496);
await p.evaluate(()=>{savePosts(loadPosts().filter(q=>q.id!=='baseline-matchastudy56'))});await p.reload();await p.waitForTimeout(400);await p.click('button[aria-label="Enter Meiya HQ"]');await p.waitForTimeout(700);await p.click('button[aria-label^="Visit Gabby"]');await p.waitForTimeout(600);
const rows=await p.locator('.log tr').count();
for(let r=1;r<rows;r++){const row=p.locator('.log tr').nth(r);const show=(await row.locator('td.hk b').textContent()).trim();
  await row.locator('input').nth(0).fill('1000');await row.locator('input').nth(7).fill(show==='gift-1'?'3':'0')}
await p.waitForTimeout(100);
const insText=await p.textContent('.ins');
const gift=await p.locator('.ins tr',{hasText:'Gifting'}).textContent(),scent=await p.locator('.ins tr',{hasText:'Scent / tea'}).textContent();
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
await p.reload();await p.waitForTimeout(400);await p.click('button[aria-label="Enter Meiya HQ"]');await p.waitForTimeout(700);await p.click('button[aria-label^="Visit Gabby"]');await p.waitForTimeout(600);
ok('tracker persists after reload',(await p.locator('.log tr').count())===7);
await p.keyboard.press('Escape');
// queue: ticking posted logs a row for Gabby (once)
await p.evaluate(()=>setStatus('space-1','approved'));
await p.click('button[aria-label^="Visit Sam"]');await p.waitForTimeout(600);
ok('queue shows only approved posts',(await p.locator('.qcard').count())>=1&&await p.locator('#q-space-1').count()===1);
await p.check('#q-space-1');await p.uncheck('#q-space-1');await p.check('#q-space-1');
await p.keyboard.press('Escape');await p.click('button[aria-label^="Visit Gabby"]');await p.waitForTimeout(600);
ok('queue logs exactly once',(await p.locator('.log tr').count())===8);
await p.keyboard.press('Escape');
// slides: 9 shows, nav, export, ratio
await p.click('button[aria-label^="Visit James"]');await p.waitForTimeout(650);
ok('35 slideshows',await p.locator('.vbar select option').count()===35);
await p.click('button[aria-label="Next slide"]');ok('next slide',/Slide 2 of 5/.test(await p.textContent('.count')));
await p.focus('.viewer');await p.keyboard.press('ArrowRight');ok('arrow key',/Slide 3 of 5/.test(await p.textContent('.count')));
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('text=Export slide PNG')]);ok('export png',/meiya-gift-1-slide-3\.png/.test(dl.suggestedFilename()),dl.suggestedFilename());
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
await p.click('button[aria-label="Enter Meiya HQ"]');await p.waitForTimeout(700);await p.click('button[aria-label^="Visit Gabby"]');await p.waitForTimeout(600);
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
await p.tap('#goBack');await p.tap('#roster >> text=Gabby');await p.waitForTimeout(700);
const mo=await p.evaluate(()=>({sx:document.documentElement.scrollWidth,iw:innerWidth,sy:scrollY}));ok('mobile no overflow (incl. tracker)',mo.sx<=mo.iw&&mo.sy===0,JSON.stringify(mo));
await ctx.close();
console.log(res.join('\n'));console.log(res.filter(r=>r.startsWith('FAIL')).length?'SOME FAILED':'ALL PASSED ('+res.length+')');
await b.close();process.exit(res.some(r=>r.startsWith('FAIL'))?1:0)})();
