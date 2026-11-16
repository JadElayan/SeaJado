const {chromium}=require('playwright');
const path=require('path'),fs=require('fs');const F='file://'+path.resolve(__dirname,'..','meiya-office.html');const SH=path.join(require('os').tmpdir(),'meiya-shots');fs.mkdirSync(SH,{recursive:true});
(async()=>{const b=await chromium.launch();const res=[];const ok=(n,v,x='')=>{res.push((v?'PASS ':'FAIL ')+n+(x?' '+x:''))};
let ctx=await b.newContext({viewport:{width:1440,height:810},acceptDownloads:true});let p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(F);await p.waitForTimeout(500);
await p.screenshot({path:SH+'/city2.png'});
await p.click('button[aria-label="Matcha café"]');ok('cafe msg',/Matcha/.test(await p.textContent('#sceneMsg')));
await p.click('button[aria-label="Enter Meiya HQ"]');await p.waitForTimeout(800);
await p.screenshot({path:SH+'/office2.png'});
const names=['Bilal','James','Gabby','Sam','Kian','Liam','Stony'];
for(const [i,n] of names.entries()){
  await p.click(`button[aria-label^="Visit ${n}"]`);await p.waitForTimeout(700);
  const st=await p.evaluate(()=>({sy:scrollY,sh:document.documentElement.scrollHeight,ih:innerHeight,sx:document.documentElement.scrollWidth,iw:innerWidth,name:document.getElementById('npcName').textContent,paneH:[...document.querySelectorAll('.pane')].map(e=>Math.round(e.getBoundingClientRect().height)),r:document.getElementById('rightTitle').textContent}));
  ok('profile '+n,st.name===n&&st.sy===0&&st.sh<=st.ih&&st.sx<=st.iw,JSON.stringify(st));
  if(['Bilal','Sam','Liam'].includes(n))await p.screenshot({path:`${SH}/p_${n}.png`});
  await p.keyboard.press('Escape');await p.waitForTimeout(150);
  ok('esc to office '+n,(await p.evaluate(()=>window.meiya.scene))==='office');
}
// owner
await p.click('button[aria-label^="Open your desk"]');await p.waitForTimeout(700);
await p.screenshot({path:SH+'/p_owner.png'});
await p.click('text=Post outlines');await p.waitForTimeout(200);
ok('owner outlines',/DRAFT/.test(await p.textContent('.docbody')));
await p.keyboard.press('Escape');
// notes persistence + rename key
await p.click('button[aria-label^="Visit Gabby"]');await p.waitForTimeout(600);
await p.fill('#roleNote','remember the matcha shot');
await p.reload();await p.waitForTimeout(400);
await p.click('button[aria-label="Enter Meiya HQ"]');await p.waitForTimeout(700);await p.click('button[aria-label^="Visit Gabby"]');await p.waitForTimeout(600);
ok('note persists',(await p.inputValue('#roleNote'))==='remember the matcha shot');
// slides: next, keyboard, export
await p.click('button[aria-label="Next slide"]');ok('next slide',/Slide 2 of 5/.test(await p.textContent('.count')));
await p.focus('.viewer');await p.keyboard.press('ArrowRight');ok('arrow key',/Slide 3 of 5/.test(await p.textContent('.count')));
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('text=Export slide PNG')]);ok('export png',/meiya-draft-1-slide-3\.png/.test(dl.suggestedFilename()),dl.suggestedFilename());
await dl.saveAs(SH+'/export.png');
const bb=await p.evaluate(()=>{const c=document.querySelector('.slideBox canvas').getBoundingClientRect();return [c.width,c.height,c.width/c.height]});ok('slide 9:16',Math.abs(bb[2]-0.5625)<0.01,JSON.stringify(bb));
// legacy back via button + browser back
await p.click('#goBack');ok('back button',(await p.evaluate(()=>window.meiya.scene))==='office');
await p.click('button[aria-label^="Visit Sam"]');await p.waitForTimeout(600);await p.goBack();await p.waitForTimeout(300);
ok('browser back',(await p.evaluate(()=>window.meiya.scene))==='office');
// pause motion
await p.click('text=Back to city').catch(()=>{});await p.click('#goCity');await p.waitForTimeout(200);
await p.click('#motionToggle');const a=await p.evaluate(()=>document.getElementById('world').toDataURL());await p.waitForTimeout(600);const a2=await p.evaluate(()=>document.getElementById('world').toDataURL());ok('motion paused frozen',a===a2);
await p.click('#motionToggle');const m1=await p.evaluate(()=>document.getElementById('world').toDataURL());await p.waitForTimeout(700);const m2=await p.evaluate(()=>document.getElementById('world').toDataURL());ok('motion runs',m1!==m2);
ok('no page errors',errs.length===0,JSON.stringify(errs));
await ctx.close();
// reduced motion
ctx=await b.newContext({viewport:{width:1440,height:810},reducedMotion:'reduce'});p=await ctx.newPage();await p.goto(F);await p.waitForTimeout(300);
const r1=await p.evaluate(()=>document.getElementById('world').toDataURL());await p.waitForTimeout(600);const r2=await p.evaluate(()=>document.getElementById('world').toDataURL());
ok('reduced-motion starts still',r1===r2&&/Motion off/.test(await p.textContent('#motionToggle')));await ctx.close();
// mobile
ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true});p=await ctx.newPage();await p.goto(F);await p.waitForTimeout(400);
await p.screenshot({path:SH+'/m_city.png'});
await p.tap('#roster >> text=Enter Meiya');await p.waitForTimeout(700);await p.screenshot({path:SH+'/m_office.png'});
await p.tap('#roster >> text=James');await p.waitForTimeout(700);await p.screenshot({path:SH+'/m_james_work.png'});
await p.tap('#tabPerson');await p.waitForTimeout(200);await p.screenshot({path:SH+'/m_james_person.png'});
const mo=await p.evaluate(()=>({sx:document.documentElement.scrollWidth,iw:innerWidth,sy:scrollY}));ok('mobile no overflow',mo.sx<=mo.iw&&mo.sy===0,JSON.stringify(mo));
await ctx.close();
console.log(res.join('\n'));await b.close()})();
