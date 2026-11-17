'use strict';
/* ---------- WORK VIEWS (right pane) ---------- */
const mk=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const DRAFTS=window.MEIYA_DRAFTS;
const photo=new Image();photo.src=window.MEIYA_PHOTO;
const lsGet=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch{return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const copyText=async(t,statEl,ok)=>{try{await navigator.clipboard.writeText(t);if(statEl)statEl.textContent=ok||'Copied'}catch{if(statEl)statEl.textContent='Select and copy it manually'}};

/* inline markdown: **bold**, `code`, [text](https://link) */
function inline(parent,text){const re=/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;let last=0,m;
  while((m=re.exec(text))){if(m.index>last)parent.append(text.slice(last,m.index));const t=m[0];
    if(t[0]==='*')parent.append(mk('strong',null,t.slice(2,-2)));else if(t[0]==='`')parent.append(mk('code',null,t.slice(1,-1)));
    else{const mm=t.match(/^\[([^\]]+)\]\(([^)]+)\)$/);if(/^https?:\/\//.test(mm[2])){const a=mk('a',null,mm[1]);a.href=mm[2];a.target='_blank';a.rel='noopener noreferrer';parent.append(a)}else parent.append(mm[1])}
    last=m.index+t.length}
  if(last<text.length)parent.append(text.slice(last))}

const taggedLink=(s,medium='organic')=>'https://'+SITE+'/?utm_source=tiktok&utm_medium='+medium+'&utm_campaign='+s.id+'&utm_content='+s.account.replace('@','');
function slidesView(opts={}){
  const root=mk('div','viewer');let si=0,ci=0;const list=opts.only?SHOWS.filter(s=>s.id===opts.only):SHOWS;
  const bar=mk('div','vbar'),sel=mk('select');sel.setAttribute('aria-label','Choose slideshow');
  if(opts.only)sel.hidden=true;else[...new Set(list.map(x=>x.pillar))].forEach(pl=>{const og=document.createElement('optgroup');og.label=pl;list.forEach((s,i)=>{if(s.pillar===pl)og.append(new Option('Day '+s.day+' · '+s.name,i))});sel.append(og)});
  const prev=mk('button','sq','◀'),next=mk('button','sq','▶'),count=mk('span','count');prev.title='Previous slide (←)';next.title='Next slide (→)';prev.setAttribute('aria-label','Previous slide');next.setAttribute('aria-label','Next slide');
  const exp=mk('button','prim','Export slide PNG'),all=mk('button','','Export all'),stat=mk('span','vstat','Draft · not posted');
  bar.append(sel,prev,count,next,exp,all,stat);
  const main=mk('div','vmain'),strip=mk('div','strip'),box=mk('div','slideBox'),cv=mk('canvas');cv.width=1080;cv.height=1920;cv.setAttribute('aria-label','Slide preview');box.append(cv);
  const info=mk('div','vinfo');main.append(strip,box,info);root.append(bar);if(opts.extra)root.append(opts.extra());root.append(main);
  const g=cv.getContext('2d');
  function fit(){root.classList.toggle('narrow',root.clientWidth>0&&root.clientWidth<640);const w=box.clientWidth-24,h=box.clientHeight-24;if(w<=0||h<=0)return;const hh=Math.max(120,Math.min(h,w*16/9)),ww=hh*9/16;cv.style.width=Math.floor(ww)+'px';cv.style.height=Math.floor(hh)+'px'}
  function infoPanel(){const s=list[ci],sl=s.slides[si];info.replaceChildren();
    info.append(mk('h3',null,s.name),mk('span','badge',stageLabel(s)));
    info.append(mk('p','small','Submitted by '+s.by+' · '+roleOf(s.by)),mk('p','small',dateLabel(s)+' · '+s.time+' · '+s.account+' · '+s.pillar+' · hook: '+s.hook));
    info.append(mk('h4',null,'This slide'),mk('p','slidetext',(sl.k?sl.k+' — ':'')+sl.t.replace(/\n/g,' ')+(sl.s?' — '+sl.s:'')),mk('p','small','Visual: '+imgLabel(sl)));
    info.append(mk('h4',null,'Caption'),mk('p','caption',s.caption));
    const row=mk('div','actions'),cp=mk('button',null,'Copy caption'),cl=mk('button',null,'Copy tagged link'),pk=mk('button',null,'Copy image prompts');
    cp.onclick=()=>copyText(s.caption,stat,'Caption copied');cl.onclick=()=>copyText(taggedLink(s),stat,'Tagged link copied');pk.onclick=()=>copyText(promptBlock(s.brief),stat,'Image prompts copied: paste them into ChatGPT');row.append(cp,cl,pk);
    info.append(row,mk('p','small',s.note+(s.brief&&s.brief.aiDisclosure!==false?' The pictures are AI-generated (ChatGPT Images): turn on TikTok’s AI-generated label.':' All visuals are original illustrations drawn for Meiya.')+' Website link only; no TikTok Shop tag.'))}
  function show(){const s=list[ci];count.textContent='Slide '+(si+1)+' of '+s.slides.length;renderSlide(g,s.slides[si],1080,1920);[...strip.children].forEach((b,i)=>{b.setAttribute('aria-current',i===si?'true':'false')});infoPanel();fit()}
  function build(){strip.replaceChildren();list[ci].slides.forEach((s,i)=>{const b=mk('button','thumb');b.setAttribute('aria-label','Go to slide '+(i+1));const t=mk('canvas');t.width=108;t.height=192;b.append(t);b.onclick=()=>{si=i;show()};strip.append(b);const draw=()=>renderSlide(t.getContext('2d'),s,108,192);draw();if(!photo.complete)photo.addEventListener('load',draw,{once:true})});show()}
  sel.onchange=()=>{ci=+sel.value;si=0;build()};
  const go=d=>{const n=list[ci].slides.length;si=(si+d+n)%n;show()};
  prev.onclick=()=>go(-1);next.onclick=()=>go(1);root.tabIndex=-1;
  root.addEventListener('keydown',e=>{if(e.target.matches('textarea,input,select'))return;if(e.key==='ArrowLeft'){go(-1);e.preventDefault()}if(e.key==='ArrowRight'){go(1);e.preventDefault()}});
  const dl=name=>new Promise((res,rej)=>{try{cv.toBlob(b=>{const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);res()},'image/png')}catch(e){rej(e)}});
  const noExport='The browser blocks saving photo slides from a file opened by double-click. Start the app with the launcher to export.';
  exp.onclick=async()=>{try{await dl('meiya-'+list[ci].id+'-slide-'+(si+1)+'.png');stat.textContent='PNG downloaded (slide '+(si+1)+')'}catch{stat.textContent=noExport}};
  all.onclick=async()=>{const keep=si;try{for(let i=0;i<list[ci].slides.length;i++){si=i;show();await dl('meiya-'+list[ci].id+'-slide-'+(i+1)+'.png');await new Promise(r=>setTimeout(r,350))}stat.textContent='All slides downloaded'}catch{stat.textContent=noExport}si=keep;show()};
  const ro=new ResizeObserver(fit);ro.observe(box);ro.observe(root);
  if(!photo.complete)photo.addEventListener('load',()=>show(),{once:true});
  const onBg=()=>{if(!root.isConnected){window.removeEventListener('meiya-bg',onBg);return}show();[...strip.querySelectorAll('canvas')].forEach((t,i)=>{const sl=list[ci].slides[i];if(sl)renderSlide(t.getContext('2d'),sl,108,192)})};window.addEventListener('meiya-bg',onBg);
  build();return root}

/* ---- markdown reader (headings, lists, tables, links) ---- */
function mdView(text){const root=mk('div','md');let list=null,tbl=null;const flush=()=>{list=null;tbl=null};
  text.split('\n').forEach(line=>{const t=line.trimEnd();if(!t.trim()){flush();return}
    let m;
    if(m=t.match(/^(#{1,3}) (.*)/)){flush();const h=mk('h'+(m[1].length+1));inline(h,m[2]);root.append(h);return}
    if(t[0]==='|'){const cells=t.split('|').slice(1,-1).map(x=>x.trim());if(cells.every(c=>/^:?-{2,}:?$/.test(c)))return;if(!tbl){const wrap=mk('div','tblwrap');tbl=mk('table');wrap.append(tbl);root.append(wrap);list=null;cells.forEach(()=>{});const tr=mk('tr');cells.forEach(c=>{const th=mk('th');inline(th,c);tr.append(th)});tbl.append(tr)}else{const tr=mk('tr');cells.forEach(c=>{const td=mk('td');inline(td,c);tr.append(td)});tbl.append(tr)}return}
    if(m=t.match(/^\s*(?:[-*]|\d+\.) (.*)/)){tbl=null;const ordered=/^\s*\d/.test(t);if(!list||list.tagName!==(ordered?'OL':'UL')){list=mk(ordered?'ol':'ul');root.append(list)}const li=mk('li');inline(li,m[1]);list.append(li);return}
    flush();const p=mk('p');inline(p,t);root.append(p)});return root}
function docsView(sets){const root=mk('div','docs'),tabs=mk('div','segs'),body=mk('div','docbody');
  sets.forEach(([n,t],i)=>{const b=mk('button',null,n);b.onclick=()=>{[...tabs.children].forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');body.replaceChildren(mdView(t));body.scrollTop=0};tabs.append(b);if(!i)b.click()});
  root.append(tabs,body);return root}
function factsView(sections,note){const root=mk('div','facts');if(note)root.append(mk('p','small',note));sections.forEach(([h,lines])=>{const card=mk('section','card');card.append(mk('h3',null,h));const ul=mk('ul');lines.forEach(l=>{const li=mk('li');inline(li,l);ul.append(li)});card.append(ul);root.append(card)});return root}
/* ---- Marcus: what converts? tracker down to hook, caption and image ---- */
const TKEY='meiya-tracker-v1',MET=['views','likes','comments','shares','saves','visits','clicks','orders','revenue'];
/* The tracker is saved on your computer through the local server (.runtime/tracker.json); this browser keeps a copy so the page stays instant. */
let trackerSync=null;
const loadPosts=()=>lsGet(TKEY,[]),savePosts=p=>{lsSet(TKEY,p);if(!/^https?:$/.test(location.protocol))return;clearTimeout(trackerSync);trackerSync=setTimeout(()=>{fetch('/api/tracker',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({rows:p})}).then(r=>{window.meiyaTrackerSaved=r.ok}).catch(()=>{window.meiyaTrackerSaved=false})},400)};
/* On start: the computer's copy wins. If it is empty but this browser has rows (from before this change), they are moved up once. */
window.meiyaTrackerReady=(async()=>{if(!/^https?:$/.test(location.protocol))return'browser';try{const d=await (await fetch('/api/tracker',{cache:'no-store'})).json();
  if(Array.isArray(d.rows)){lsSet(TKEY,d.rows);return'server'}const local=lsGet(TKEY,[]);if(local.length){const r=await fetch('/api/tracker',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({rows:local})});return r.ok?'moved':'browser'}return'server'}catch{return'browser'}})();
const hookWords=t=>t.trim().split(/\s+/).filter(Boolean).length;
function snapshot(show,date){const sl=show.slides;const o={id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),date,show:show.id,pillar:show.pillar,account:show.account,hookType:show.hook,hook:sl[0].t.replace(/\n/g,' '),caption:show.caption,images:sl.map(imgLabel),slideCount:sl.length,cta:'website'};MET.forEach(k=>o[k]=0);return o}
function logPost(show,date){const p=loadPosts();const o=snapshot(show,date);p.push(o);savePosts(p);return o}
const DIMS={'Pillar':p=>p.pillar,'Hook type':p=>p.hookType,'Hook length':p=>{const w=hookWords(p.hook);return w<=6?'Short (6 words or fewer)':w<=12?'Medium (7-12 words)':'Long (13+ words)'},'Slide-1 image':p=>p.images[0],'Caption asks a question':p=>/\?/.test(p.caption)?'Yes':'No','Caption length':p=>{const w=hookWords(p.caption);return w<=25?'Short (25 or fewer)':w<=45?'Medium (26-45)':'Long (46+)'},'Slides':p=>p.slideCount+' slides','Account':p=>p.account,'Slideshow':p=>p.show};
const KPIS={'Orders per 1k views':a=>a.views?a.orders/a.views*1000:null,'Saves per 1k views':a=>a.views?a.saves/a.views*1000:null,'Link clicks per 1k views':a=>a.views?a.clicks/a.views*1000:null,'Engagement rate %':a=>a.views?(a.likes+a.comments+a.shares+a.saves)/a.views*100:null,'Revenue per 1k views':a=>a.views?a.revenue/a.views*1000:null};
const sumMet=ps=>{const a={n:ps.length};MET.forEach(k=>a[k]=ps.reduce((s,p)=>s+(+p[k]||0),0));return a};
const fmt=v=>v==null?'–':(Math.round(v*100)/100).toString();
function csvEsc(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
const CSV_COLS=['id','date','show','pillar','account','hookType','hook','caption','images','slideCount','cta',...MET];
function toCSV(ps){return [CSV_COLS.join(',')].concat(ps.map(p=>CSV_COLS.map(c=>csvEsc(c==='images'?p.images.join('|'):p[c])).join(','))).join('\n')}
function parseCSV(t){const rows=[];let row=[],f='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=ch}else if(ch==='"')q=true;else if(ch===','){row.push(f);f=''}else if(ch==='\n'){row.push(f);rows.push(row);row=[];f=''}else if(ch!=='\r')f+=ch}if(f||row.length){row.push(f);rows.push(row)}return rows}
function fromCSV(t){const rows=parseCSV(t).filter(r=>r.length>1);if(rows.length<2)return[];const h=rows[0];return rows.slice(1).map(r=>{const o={};h.forEach((c,i)=>o[c]=r[i]);o.images=(o.images||'').split('|').filter(Boolean);o.slideCount=+o.slideCount||o.images.length;MET.forEach(k=>o[k]=+o[k]||0);o.id=o.id||'p'+Math.random().toString(36).slice(2,8);return o}).filter(o=>o.show&&o.hook!=null)}
const AI_PROMPT='You have access to the TikTok analytics for our Meiya Candle Studio accounts. Below is a CSV of our logged posts. For each row, find the matching TikTok post (by date, account and caption) and fill in the metric columns views, likes, comments, shares, saves, visits, clicks, orders and revenue using only numbers you can actually see. Leave a metric as 0 if you cannot see it. Do not guess, estimate or invent anything. Keep the id column and every other column exactly as it is. Reply with ONLY the CSV, including the header line.';
function trackerView(){
  const root=mk('div','tracker');let posts=loadPosts(),dim='Pillar',kpi='Orders per 1k views';
  const top=mk('div','ttop'),tiles=mk('div','tiles');
  const ctrl=mk('div','tctrl'),ksel=mk('select');ksel.setAttribute('aria-label','Measure');Object.keys(KPIS).forEach(k=>ksel.append(new Option(k,k)));
  const dims=mk('div','segs flat');Object.keys(DIMS).forEach(d=>{const b=mk('button',null,d);b.setAttribute('aria-pressed',String(d===dim));b.onclick=()=>{dim=d;[...dims.children].forEach(x=>x.setAttribute('aria-pressed',String(x.textContent===d)));renderIns()};dims.append(b)});
  ctrl.append(mk('label','inl','Compare by'),dims,mk('label','inl','Measure'),ksel);
  const ins=mk('div','tblwrap ins'),insNote=mk('p','small');
  const addBox=mk('details','addbox'),sm=mk('summary',null,'Log a post (fills in hook, caption and images for you)');addBox.append(sm);
  const fs=mk('select');fs.setAttribute('aria-label','Slideshow');SHOWS.forEach(s=>fs.append(new Option(s.name,s.id)));
  const fd=mk('input');fd.type='date';fd.value=new Date().toISOString().slice(0,10);fd.setAttribute('aria-label','Post date');
  const fh=mk('input');fh.placeholder='Hook text (slide 1)';fh.setAttribute('aria-label','Hook text');
  const fc=mk('textarea');fc.placeholder='Caption as posted';fc.setAttribute('aria-label','Caption');
  const fillForm=()=>{const s=SHOWS.find(x=>x.id===fs.value);fh.value=s.slides[0].t.replace(/\n/g,' ');fc.value=s.caption};fs.onchange=fillForm;fillForm();
  const addBtn=mk('button','prim','Add to tracker'),addStat=mk('span','small');
  addBtn.onclick=()=>{const s=SHOWS.find(x=>x.id===fs.value);const o=snapshot(s,fd.value||new Date().toISOString().slice(0,10));o.hook=fh.value.trim()||o.hook;o.caption=fc.value.trim()||o.caption;posts.push(o);savePosts(posts);addStat.textContent='Added. Now type its results in the log below.';renderAll()};
  const arow=mk('div','arow');arow.append(fs,fd,addBtn,addStat);addBox.append(arow,fh,fc);
  const logWrap=mk('div','tblwrap log');
  const io=mk('div','actions');const ex=mk('button',null,'Export CSV'),im=mk('button',null,'Import CSV'),file=mk('input'),ioStat=mk('span','small');file.type='file';file.accept='.csv,text/csv';file.hidden=true;
  ex.onclick=()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([toCSV(posts)],{type:'text/csv'}));a.href=u;a.download='meiya-tracker.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);ioStat.textContent='Exported '+posts.length+' posts'};
  im.onclick=()=>file.click();file.onchange=async()=>{const f=file.files[0];if(!f)return;const[u,n]=merge(fromCSV(await f.text()));ioStat.textContent='Imported: '+n+' new, '+u+' updated';renderAll()};
  io.append(ex,im,file,ioStat);
  const merge=add=>{const by=new Map(posts.map(p=>[p.id,p]));let u=0,n=0;add.forEach(p=>{const e=by.get(p.id);if(e){MET.forEach(k=>e[k]=p[k]);u++}else{posts.push(p);n++}});savePosts(posts);return[u,n]};
  const aiBox=mk('details','addbox'),aiTa=mk('textarea'),aiStat=mk('span','small'),aiCopy=mk('button',null,'Copy request for ChatGPT'),aiGo=mk('button','prim','Import pasted CSV');
  aiBox.append(mk('summary',null,'Get results from ChatGPT (no typing)'),mk('p','small','If ChatGPT already posts from the accounts, it can read each post’s numbers and reply with a CSV. Copy the request (it includes your logged posts), paste it into ChatGPT, then paste its reply here. Nothing is sent from this page. Check a few numbers against TikTok before trusting them.'));
  aiTa.placeholder='Paste the CSV ChatGPT sends back, including the header line';aiTa.setAttribute('aria-label','Pasted CSV');
  aiCopy.onclick=()=>copyText(AI_PROMPT+'\n\n'+toCSV(posts),aiStat,'Copied. Paste it into ChatGPT.');
  aiGo.onclick=()=>{const add=fromCSV(aiTa.value);if(!add.length){aiStat.textContent='No rows found. Paste the CSV including its header line.';return}const[u,n]=merge(add);aiStat.textContent='Updated '+u+' posts, added '+n+'.';aiTa.value='';renderAll()};
  const aiRow=mk('div','arow');aiRow.append(aiCopy,aiGo,aiStat);aiBox.append(aiRow,aiTa);
  const baseBtn=mk('button',null,'Add my @matchastudy56 post (from your screenshot)'),baseStat=mk('span','small');
  baseBtn.onclick=()=>{if(posts.some(p=>p.id==='baseline-matchastudy56')){baseStat.textContent='Already added.';return}
    posts.push({id:'baseline-matchastudy56',date:'2026-10-16',show:'external-room-decor-matchastudy56',pillar:'Spaces',account:'@matchastudy56',hookType:'list',hook:'Room Decor Ideas →',caption:'Give me recommendations! (full caption unknown)',images:['photo:other','photo:other','photo:other','photo:other'],slideCount:4,cta:'website',views:2496,likes:202,comments:4,shares:0,saves:50,visits:0,clicks:0,orders:0,revenue:0});
    savePosts(posts);baseStat.textContent='Added. Date is approximate (screenshot said 10-16, year assumed); shares, visits, clicks and orders are unknown.';renderAll()};
  const baseRow=mk('div','actions');baseRow.append(baseBtn,baseStat);
  root.append(top,ctrl,ins,insNote,addBox,aiBox,baseRow,logWrap,io);top.append(tiles);
  function renderTiles(){const a=sumMet(posts);tiles.replaceChildren();[['Posts logged',a.n],['Views',a.views],['Link clicks',a.clicks],['Orders',a.orders],['Revenue',a.revenue?'$'+a.revenue:'0']].forEach(([k,v])=>{const t=mk('div','tile');t.append(mk('b',null,String(v)),mk('span',null,k));tiles.append(t)})}
  function renderIns(){ins.replaceChildren();const overall=sumMet(posts),ov=KPIS[kpi](overall);
    if(!posts.length){ins.append(mk('p','empty','No posts logged yet. Log a post, add its results, and this table shows what to do more of. Nothing is invented: it stays empty until you enter data.'));insNote.textContent='Rule: a group needs 3+ posts and 1,000+ views before it gets a verdict.';return}
    const groups=new Map();posts.forEach(p=>{const k=DIMS[dim](p);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(p)});
    const t=mk('table'),hr=mk('tr');[dim,'Posts','Views',kpi,'Verdict'].forEach(h=>hr.append(mk('th',null,h)));t.append(hr);
    [...groups.entries()].map(([k,ps])=>{const a=sumMet(ps);return{k,a,v:KPIS[kpi](a)}}).sort((x,y)=>(y.v||0)-(x.v||0)).forEach(({k,a,v})=>{
      let verdict='Need more data',cls='wait';if(a.n>=3&&a.views>=1000){if(ov==null||ov===0||v==null){verdict='Keep testing';cls='keep'}else{const r=v/ov;if(r>=1.25){verdict='DO MORE';cls='more'}else if(r<=.75){verdict='STOP OR CHANGE';cls='stop'}else{verdict='Keep testing';cls='keep'}}}
      const tr=mk('tr');tr.append(mk('td',null,k.replace('photo:','photo · ').replace('card:','card · ')),mk('td',null,String(a.n)),mk('td',null,String(a.views)),mk('td',null,fmt(v)),mk('td','v '+cls,verdict));t.append(tr)});
    ins.append(t);insNote.textContent='Overall '+kpi.toLowerCase()+': '+fmt(ov)+'. Verdicts compare each group with that overall figure; they need 3+ posts and 1,000+ views.'}
  function renderLog(){logWrap.replaceChildren();if(!posts.length)return;const t=mk('table');const hr=mk('tr');['Date','Slideshow / hook',...MET.map(m=>m[0].toUpperCase()+m.slice(1)),''].forEach(h=>hr.append(mk('th',null,h)));t.append(hr);
    posts.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).forEach(p=>{const tr=mk('tr');tr.append(mk('td',null,p.date),(()=>{const td=mk('td','hk');td.append(mk('b',null,p.show),mk('br'),p.hook);return td})());
      MET.forEach(m=>{const td=mk('td'),i=mk('input');i.type='number';i.min='0';i.value=p[m]||0;i.setAttribute('aria-label',m+' for '+p.show+' on '+p.date);i.oninput=()=>{p[m]=+i.value||0;savePosts(posts);renderTiles();renderIns()};td.append(i);tr.append(td)});
      const del=mk('button','sq','✕');del.title='Delete this row';del.setAttribute('aria-label','Delete post row');del.onclick=()=>{posts=posts.filter(x=>x.id!==p.id);savePosts(posts);renderAll()};const td=mk('td');td.append(del);tr.append(td);t.append(tr)});
    logWrap.append(t)}
  function renderAll(){renderTiles();renderIns();renderLog()}
  ksel.onchange=()=>{kpi=ksel.value;renderIns()};renderAll();
  const where=mk('p','small');root.prepend(where);(window.meiyaTrackerReady||Promise.resolve('browser')).then(w=>{where.textContent=w==='browser'?'Saved in this browser only. Start the app with the launcher to keep it on your computer.':'Saved on your computer (survives clearing the browser).';const fresh=loadPosts();if(JSON.stringify(fresh)!==JSON.stringify(posts)){posts=fresh;renderAll()}});return root}

/* ---- Stony: ad test plan + link tagger ---- */
const HOOKS={'gift-impossible-v1':['Impossible to shop for? Start here.','The gift they will actually use.','A book, a tea and a candle.','3 gift ideas for the hard-to-shop-for.','Cosy-night-in gift idea.'],'tea-order-quiz-v1':['Which Meiya matches your tea order?','Your tea order says a lot.','Tea people: this candle is for you.','Green tea, no sugar? Meet your candle.','Order tea, light a candle.'],'room-decor-arrow-v1':['Room Decor Ideas →','Small things that make a room feel like yours.','Your reading corner, finished.','A cozy corner in 5 steps.','Give me recommendations!']};
function utmBuilder(){const box=mk('section','card'),sel=mk('select'),med=mk('select'),out=mk('input'),cp=mk('button',null,'Copy'),stat=mk('span','small');
  box.append(mk('h3',null,'Link tagger'));SHOWS.forEach(s=>sel.append(new Option(s.name,s.id)));[['organic','Organic post'],['paid','Paid ad']].forEach(([v,l])=>med.append(new Option(l,v)));sel.setAttribute('aria-label','Slideshow');med.setAttribute('aria-label','Organic or paid');out.readOnly=true;out.setAttribute('aria-label','Tagged link');
  const upd=()=>{out.value=taggedLink(SHOWS.find(s=>s.id===sel.value),med.value)};sel.onchange=upd;med.onchange=upd;upd();cp.onclick=()=>copyText(out.value,stat,'Copied');
  const row=mk('div','arow');row.append(sel,med);box.append(mk('p','small','Every link carries the slideshow id, so Shopify can show which post a sale came from.'),row,out,cp,stat);return box}
function adsView(){const root=mk('div','facts');
  root.append(mk('p','small','Plan only. No ad account is connected and nothing is spent. The owner decides the budget.'));
  [['Rules from the research',['Only promote a post that already did well organically (check Marcus’s tracker).','1 concept, 3-5 different hooks, everything else identical.','Same audience and budget per variant; wait about 7 days before judging.','Name ads `pillar_concept_hookNumber` and tag links `utm_medium=paid`.','Claimed lifts from ad-tool blogs have no visible method. Our own tracker is the evidence.']]].forEach(([h,l])=>{const c=mk('section','card');c.append(mk('h3',null,h));const u=mk('ul');l.forEach(x=>{const li=mk('li');inline(li,x);u.append(li)});c.append(u);root.append(c)});
  Object.entries(HOOKS).forEach(([id,hs])=>{const s=SHOWS.find(x=>x.id===id),c=mk('section','card');c.append(mk('h3',null,'Hook ideas · '+s.name));const o=mk('ol');hs.forEach(x=>o.append(mk('li',null,x)));c.append(o,mk('p','small','Test these as slide 1 only. Keep slides 2+ and the caption identical.'));root.append(c)});
  const eco=mk('section','card');eco.append(mk('h3',null,'Rough break-even math (your cost numbers, unverified)'));
  const ul=mk('ul');['Your costs: about $5 per candle, $1 packaging, $6-8 shipping. I assumed $7 shipping and a typical card fee of about 2.9% + 30¢ (check your Shopify plan).','One candle at $24.99, shipping paid by you: about $11 left after costs and fees. Ad cost per order must stay below this to break even.','Two candles ($49.98, free shipping over $40): about $29 left per order.','Four-candle bundle ($80, if that offer is live): about $45 left per order.','This is only the first order, before returns and your time. Repeat buyers (email) improve it.'].forEach(x=>ul.append(mk('li',null,x)));eco.append(ul);root.append(eco);
  root.append(utmBuilder());return root}

const placeholder=(role,sections)=>()=>factsView(sections,'PLACEHOLDER desk for '+role+'. Draft ideas only: nothing is connected, sent or scheduled.');
const WORK={
 branding:['Stony’s work · brand direction','Brand guide v1 · 28 references received, 23 unique',()=>factsView([['Visual direction',['Simple product-shot slideshows','Clean backgrounds, generous space, restrained text','Modern Asian look guided by your actual references; no stock cultural motifs']],['Stony owns',['Photo intake and reference board','Consistent lighting, crop, palette and typography','Label and product identity checks before owner review']],['James creates',['Concept → automatically queued image prompts → Stony brand check → image generation → owner review']],['On hold',['New photos and shared guide are ready. Old concepts require rebriefing before generation; existing drafts are not approved brand examples. Paid ads remain on hold.']]])],
 bilal:['Bilal’s work · briefs','Live briefs with Stony’s check, the playbook and the research behind them',()=>{const root=mk('div','facts');root.append(mk('h3',null,'Live briefs'));SHOWS.forEach(sh=>{const l=brandLint(sh.brief,(window.MEIYA_DATA||{}).products),c=mk('section','card');c.append(mk('h3',null,sh.name),mk('p','small',(l.pass?'Passes Stony’s check':'Stony: '+l.issues.length+' to fix')+' · '+sh.slides.length+' frames · '+(sh.brief.variantOf?'hook test of '+sh.brief.variantOf:'original')),mk('p',null,sh.brief.hypothesis||''));l.issues.forEach(x=>c.append(mk('p','small','• '+x)));root.append(c)});root.append(docsView([['Playbook v1',DRAFTS.playbook],['Research',DRAFTS.research],['Old drafts (archive): art/scent/gifting',DRAFTS.art],['Old drafts (archive): styling/studio',DRAFTS.styling]]));return root}],
 research:['Kian’s work · competitor research','First pass 2026-11-16 · sources linked · labelled by reliability',()=>docsView([['Research',DRAFTS.research],['Playbook v1',DRAFTS.playbook]])],
 tracker:['Marcus’s work · what converts','Tracks each post down to hook, caption and images · you type in the results',trackerView],
 queue:['Sam’s work · posting queue','Owner-approved queue → shared ChatGPT worker → Metricool; provider receipt required',queueView],
 ads:['Stony’s work · ad test plan','Plan only · nothing spent',adsView],
 liam:['Liam’s work · catalog and offers','Current prices retained · recheck live Shopify before showing them',()=>factsView([['Current scents',['01 Yuzu & Sweet Orange','02 Jasmine & White Tea','03 Mandarin & Osmanthus','04 Asian Plum & Green Tea']],['Verified facts',['240 g, soy wax, bamboo wick','No.04 notes: Asian Plum · Green Tea · Vetiver','Prices stay as they are']],['Excluded',['Bamboo & Orchard Pear (No.05) is archived']],['Asset rules',['Original Meiya photographs only','No hand-held generated product image','No incorrect NORKA labels','No fabricated reviews or offers']],['Store facts from ChatGPT’s audit (verify live before use)',['Gift Wrap is a DRAFT add-on at $2.99. Do not advertise it until it is published.','Seen earlier, validity unknown: free shipping at $40+, a four-candle bundle at $80, an email pop-up offering 10% off.','Shipping zones, returns and active discount codes: unknown.']],['Offer ideas (need your decision, not live)',['Gift with purchase or free gift wrap (research says value-adds protect brand value better than discounts)','A tiered offer for the holiday window','Nothing is advertised until you choose']]])],
 email:['Augustine’s work · email and retention (placeholder)','Draft ideas only · nothing connected',placeholder('email and retention',[['Why it matters',['Research reports email and text drove about 42% of Black Friday weekend revenue for Klaviyo brands (vendor figure, 2024).','Repeat buyers are usually the cheapest profit.']],['Starter plan (drafts)',['Sign-up form on the website (needs a store/email tool, not connected)','Welcome email: story, the four scents, no discount unless you decide one','Thank-you email after purchase with candle-care tips','Holiday reminder emails, a few days apart']],['Needs from you',['Which email tool the store uses','Whether to offer a sign-up incentive']]])],
community:['Kaylee’s work · creators and community (placeholder)','Draft ideas only · nothing sent',placeholder('creators and community',[['Small-creator gifting (research: Salt & Stone and Le Labo gift to many small creators)',['Start with creators under about 10K followers who already post cosy home or tea content','Ask first; never send unrequested product','Gifted posts must be disclosed as gifted']],['Draft first message (not sent)',['“Hi [name], I love your [specific video]. We make small-batch soy candles at Meiya Candle Studio. Could we send you one to try? No obligation to post.”']],['Comment replies',['Warm, short, in the brand voice','Never invent reviews, offers or ingredient claims','Quiz slideshow comments: reply with the matching scent']]])],
};

