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
await p.click('button[aria-label="Matcha café"]');ok('cafe msg',/Matcha/.test(await p.textContent('#sceneMsg')));
await p.click('button[aria-label="Enter Meiya HQ"]');await p.waitForTimeout(800);
const names=['Bilal','James','Gabby','Sam','Kian','Liam','Stony','Augustine','Kaylee'];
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
await p.click('text=Post outlines');await p.waitForTimeout(200);ok('owner outlines',/DRAFT/.test(await p.textContent('.docbody')));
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
for(let i=0;i<3;i++)await addPost('gift-impossible-1');
for(let i=0;i<3;i++)await addPost('tea-quiz-1');
ok('6 rows logged',await p.locator('.log tbody tr, .log tr').count()===7);
const rows=await p.locator('.log tr').count();
for(let r=1;r<rows;r++){const row=p.locator('.log tr').nth(r);const show=(await row.locator('td.hk b').textContent()).trim();
  await row.locator('input').nth(0).fill('1000');await row.locator('input').nth(7).fill(show==='gift-impossible-1'?'3':'0')}
await p.waitForTimeout(100);
const insText=await p.textContent('.ins');
const gift=await p.locator('.ins tr',{hasText:'Gifting'}).textContent(),scent=await p.locator('.ins tr',{hasText:'Scent / tea'}).textContent();
ok('verdict DO MORE for the winner',/DO MORE/.test(gift),gift);ok('verdict STOP OR CHANGE for the loser',/STOP OR CHANGE/.test(scent),scent);
await p.click('button:has-text("Hook length")');ok('dimension switch',/Medium|Short|Long/.test(await p.textContent('.ins')));
await p.selectOption('.tctrl select','Saves per 1k views');ok('kpi switch',/Overall saves per 1k views/.test(await p.textContent('.tracker')));
const [csv]=await Promise.all([p.waitForEvent('download'),p.click('text=Export CSV')]);const csvPath=path.join(SH,'t.csv');await csv.saveAs(csvPath);
const csvText=fs.readFileSync(csvPath,'utf8');ok('csv export',(csvText.match(/^p[0-9a-z]+,/gm)||[]).length===6&&/^id,date,show,pillar/.test(csvText));
await p.reload();await p.waitForTimeout(400);await p.click('button[aria-label="Enter Meiya HQ"]');await p.waitForTimeout(700);await p.click('button[aria-label^="Visit Gabby"]');await p.waitForTimeout(600);
ok('tracker persists after reload',(await p.locator('.log tr').count())===7);
await p.keyboard.press('Escape');
// queue: ticking posted logs a row for Gabby (once)
await p.click('button[aria-label^="Visit Sam"]');await p.waitForTimeout(600);
await p.check('#q-room-decor-1');await p.uncheck('#q-room-decor-1');await p.check('#q-room-decor-1');
await p.keyboard.press('Escape');await p.click('button[aria-label^="Visit Gabby"]');await p.waitForTimeout(600);
ok('queue logs exactly once',(await p.locator('.log tr').count())===8);
await p.keyboard.press('Escape');
// slides: 9 shows, nav, export, ratio
await p.click('button[aria-label^="Visit James"]');await p.waitForTimeout(650);
ok('9 slideshows',await p.locator('.vbar select option').count()===9);
await p.click('button[aria-label="Next slide"]');ok('next slide',/Slide 2 of 5/.test(await p.textContent('.count')));
await p.focus('.viewer');await p.keyboard.press('ArrowRight');ok('arrow key',/Slide 3 of 5/.test(await p.textContent('.count')));
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('text=Export slide PNG')]);ok('export png',/meiya-room-decor-1-slide-3\.png/.test(dl.suggestedFilename()),dl.suggestedFilename());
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
