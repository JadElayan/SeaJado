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

/* ---- slideshow drafts: the one original Meiya photograph, cropped; plus typographic cards ---- */
const CROPS={full:[166,0,789,1403],candle:[60,0,789,1403],books:[150,407,560,996],plant:[420,200,560,996],matcha:[561,407,560,996]};
const SITE='meiyacandlestudio.com';
const SHOWS=[
 {id:'room-decor-1',name:'Room decor · small things',pillar:'Spaces',account:'@meiya.spaces',hook:'statement',tag:'DRAFT v1',note:'Original direction from the owner: short title, simple white sans-serif, lifestyle objects, candle placed naturally.',
  slides:[{crop:'full',title:'Small things that make a room feel like yours'},{crop:'books',title:'A stack of books you keep coming back to'},{crop:'plant',title:'Something green on the shelf'},{crop:'matcha',title:'A little matcha ritual',sub:'Slow mornings count.'},{crop:'candle',title:'And a candle for the corner',sub:'Meiya · Asian Plum & Green Tea',cta:true}],
  caption:'Small things that make a room feel like yours: books, something green, a matcha ritual and a Meiya candle. What is on your shelf? Asian Plum & Green Tea at meiyacandlestudio.com.\n\n#MeiyaCandleStudio #RoomDecor #CosyHome'},
 {id:'room-decor-arrow-1',name:'Room decor · arrow hook (from your post)',pillar:'Spaces',account:'@meiya.spaces',hook:'list',tag:'NEW · from your own post',note:'Mirrors your @matchastudy56 post (2,496 views, 202 likes, 50 saves): an arrow in the slide-1 title and a "recommendations" caption. Same slides as the statement version, so the hook is the only change.',
  slides:[{crop:'full',title:'Room Decor Ideas →'},{crop:'books',title:'A stack of books you keep coming back to'},{crop:'plant',title:'Something green on the shelf'},{crop:'matcha',title:'A little matcha ritual',sub:'Slow mornings count.'},{crop:'candle',title:'And a candle for the corner',sub:'Meiya · Asian Plum & Green Tea',cta:true}],
  caption:'Give me recommendations! What would you add to this corner? Asian Plum & Green Tea at meiyacandlestudio.com.\n\n#MeiyaCandleStudio #RoomDecor #CosyHome'},
 {id:'gift-impossible-1',name:'Gifts · impossible to shop for',pillar:'Gifting',account:'@meiya.gifting',hook:'problem',tag:'NEW · research-based',note:'Holiday window (Black Friday is Nov 27). Problem-first hook, one idea per slide, a gift idea and not a packaged set. No offer mentioned until the owner decides one.',
  slides:[{crop:'full',title:'Impossible to shop for? Start here.'},{crop:'books',title:'A book they will reread.',sub:'Pick one you love.'},{crop:'matcha',title:'A tea they would not buy themselves.'},{card:'cream',kicker:'THEN ADD',title:'A candle for their favourite corner.'},{crop:'candle',title:'Meiya Asian Plum & Green Tea',sub:'A gift idea, not a set.',cta:true}],
  caption:'Impossible to shop for? A book they will reread, a tea they would not buy themselves and a Meiya candle for their favourite corner. Which would you add? meiyacandlestudio.com\n\n#MeiyaCandleStudio #GiftIdeas #HolidayGifts'},
 {id:'holiday-gift-1',name:'Holiday gifts · cosy evenings',pillar:'Gifting',account:'@meiya.gifting',hook:'statement',tag:'DRAFT v1',note:'Original gift-guide text, kept as the baseline to compare against the new gift slideshow.',
  slides:[{crop:'full',title:'Holiday gifts for\nthe friend who loves\na cosy night in.',sub:'A few thoughtful ideas.'},{crop:'books',title:'A book for\nwinter evenings.',sub:'Choose a story they will want to stay in for.'},{crop:'matcha',title:'Their favourite tea.',sub:'A little something for the evening ritual.'},{crop:'candle',title:'Asian Plum\n& Green Tea',sub:'A Meiya candle to complete the gift.',cta:true}],
  caption:'A book, their favourite tea, and a Meiya candle. A few gift ideas for the friend who loves a cosy evening. Explore Asian Plum & Green Tea at meiyacandlestudio.com.\n\n#MeiyaCandleStudio #GiftIdeas #CosyNights'},
 {id:'partner-gift-1',name:'Partner gift · cosy nights',pillar:'Gifting',account:'@meiya.gifting',hook:'statement',tag:'DRAFT v1',note:'Original text, kept as a baseline. You choose the book and tea yourself.',
  slides:[{crop:'full',title:'Gifts for your partner\nwho loves cosy nights.',sub:'Start with the little things they love.'},{crop:'books',title:'A book with\na note from you.',sub:'Make the first page personal.'},{crop:'matcha',title:'Their favourite tea.',sub:'You already know which one.'},{crop:'candle',title:'A Meiya candle.',sub:'Asian Plum & Green Tea',cta:true}],
  caption:'For your partner who loves a cosy night: a book with a note, their favourite tea, and a Meiya candle. Discover Asian Plum & Green Tea at meiyacandlestudio.com.\n\n#MeiyaCandleStudio #GiftForYourPartner #ThoughtfulGifts'},
 {id:'tea-quiz-1',name:'Scent · which Meiya is your tea order',pillar:'Scent / tea',account:'@meiya.scent',hook:'quiz',tag:'NEW · research-based',note:'Tea and matcha are rising 2026 fragrance notes. The quiz asks for comments. Matches are playful suggestions about scent notes, not ingredient claims. Other scents are shown as type cards, never with the wrong label.',
  slides:[{card:'green',kicker:'TEA LOVERS',title:'Which Meiya matches your tea order?'},{card:'cream',kicker:'NO.04',title:'Green tea, no sugar',sub:'Asian Plum & Green Tea'},{card:'cream',kicker:'NO.02',title:'Jasmine tea in the afternoon',sub:'Jasmine & White Tea'},{card:'cream',kicker:'NO.01',title:'Iced citrus tea',sub:'Yuzu & Sweet Orange'},{card:'cream',kicker:'NO.03',title:'A warm osmanthus cup',sub:'Mandarin & Osmanthus'},{crop:'candle',title:'Comment your tea order.',sub:'We will match it.',cta:true}],
  caption:'Comment your tea order and we will match it to a Meiya scent. Scent notes, not ingredients. meiyacandlestudio.com\n\n#MeiyaCandleStudio #TeaLover #CandleTok'},
 {id:'care-tunnel-1',name:'Candle care · why it tunnels',pillar:'Candle care',account:'@meiya.studiojournal',hook:'problem',tag:'NEW · research-based',note:'Candle-care education is the strongest proven candle format on TikTok. General candle advice, no medical or safety-certification claims. Check the wick advice against our bamboo wick before posting.',
  slides:[{crop:'candle',title:'Why your candle is tunneling.'},{card:'ink',kicker:'1',title:'Tunneling means the wax melts a narrow well down the middle.'},{card:'ink',kicker:'2',title:'First burn: let the wax melt edge to edge.',sub:'Set aside enough time.'},{card:'ink',kicker:'3',title:'Trim the wick before every burn.'},{card:'ink',kicker:'4',title:'Keep it away from drafts.'},{crop:'full',title:'Never leave a burning candle unattended.',sub:SITE,cta:true}],
  caption:'Four habits for an even burn. Save this for your next candle, and never leave a flame unattended. Which one do you forget? meiyacandlestudio.com\n\n#CandleCare #CandleTips #MeiyaCandleStudio'},
 {id:'care-habits-1',name:'Candle care · 3 habits to stop',pillar:'Candle care',account:'@meiya.studiojournal',hook:'list',tag:'NEW · research-based',note:'A second care format to test list-style against the problem-style slideshow above.',
  slides:[{crop:'candle',title:'3 candle habits to stop today.'},{card:'ink',kicker:'STOP',title:'Short burns that never melt edge to edge.'},{card:'ink',kicker:'STOP',title:'A long, untrimmed wick.'},{card:'ink',kicker:'STOP',title:'Burning it in a draft.'},{crop:'full',title:'Light it. Trim it. Enjoy it.',sub:SITE,cta:true}],
  caption:'3 habits to stop and a better way to enjoy your candle. Which one were you guilty of? meiyacandlestudio.com\n\n#CandleCare #CandleTok #MeiyaCandleStudio'},
 {id:'room-reset-1',name:'Spaces · winter room reset',pillar:'Spaces',account:'@meiya.spaces',hook:'list',tag:'NEW · research-based',note:'A list-style room slideshow, to compare against the statement-style room decor slideshow.',
  slides:[{crop:'full',title:'4 small steps to reset your room for winter.'},{crop:'books',title:'Clear one surface.'},{crop:'plant',title:'Add something green.'},{card:'cream',kicker:'STEP 3',title:'Warm the lighting.',sub:'Lamps over overheads.'},{crop:'candle',title:'Light a candle.',sub:'Meiya · Asian Plum & Green Tea',cta:true}],
  caption:'4 small steps to reset your room for winter. Which one will you do first? Asian Plum & Green Tea at meiyacandlestudio.com.\n\n#MeiyaCandleStudio #RoomReset #CosyHome'},
 {id:'studio-label-1',name:'Studio · look closer at the label',pillar:'Studio / art',account:'@meiya.art',hook:'statement',tag:'NEW · research-based',note:'Uses only verified facts: 240 g, soy wax, bamboo wick, Asian Plum / Green Tea / Vetiver. Notes are fragrance notes, not ingredients.',
  slides:[{crop:'candle',title:'Look closer at the label.'},{card:'ink',kicker:'NO.04',title:'Asian Plum & Green Tea'},{card:'cream',kicker:'FRAGRANCE NOTES',title:'Asian Plum · Green Tea · Vetiver',sub:'Scent notes, not ingredients.'},{card:'cream',kicker:'THE CANDLE',title:'240 g soy wax, bamboo wick.'},{crop:'full',title:'Find your scent.',sub:SITE,cta:true}],
  caption:'A closer look at Asian Plum & Green Tea: 240 g soy wax, bamboo wick, fragrance notes of Asian plum, green tea and vetiver. meiyacandlestudio.com\n\n#MeiyaCandleStudio #CandleDesign #SoyCandle'}
];
const taggedLink=(s,medium='organic')=>'https://'+SITE+'/?utm_source=tiktok&utm_medium='+medium+'&utm_campaign='+s.id+'&utm_content='+s.account.replace('@','');
function wrapLines(g,text,maxW){const out=[];text.split('\n').forEach(par=>{let line='';par.split(' ').forEach(w=>{const t=line?line+' '+w:w;if(g.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t});out.push(line)});return out}
const FAM='"Helvetica Neue",Helvetica,Arial,sans-serif';
function renderSlide(g,s,cw,ch){
  g.save();g.scale(cw/1080,ch/1920);g.clearRect(0,0,1080,1920);g.textAlign='center';
  if(s.card){const P={cream:['#efe6d3','#27362f','#c9372f'],green:['#2c4a3c','#f4f1e6','#e8c27a'],ink:['#15191c','#f4f1e6','#e8493e']}[s.card];
    g.fillStyle=P[0];g.fillRect(0,0,1080,1920);
    g.fillStyle=P[2];g.font='700 40px '+FAM;if('letterSpacing' in g)g.letterSpacing='8px';g.fillText(s.kicker||'',540,700);if('letterSpacing' in g)g.letterSpacing='0px';g.fillRect(500,740,80,6);
    g.fillStyle=P[1];const size=s.title.length>34?72:88;g.font='700 '+size+'px '+FAM;let y=870;wrapLines(g,s.title,860).forEach(l=>{g.fillText(l,540,y);y+=size*1.2});
    if(s.sub){g.globalAlpha=.8;g.font='400 44px '+FAM;wrapLines(g,s.sub,820).forEach(l=>{y+=12;g.fillText(l,540,y+34);y+=34});g.globalAlpha=1}
    if(s.cta){g.font='600 38px '+FAM;g.fillText(SITE,540,1430)}
  }else{
    const [sx,sy,sw,sh]=CROPS[s.crop]||CROPS.full;
    if(photo.complete&&photo.naturalWidth)g.drawImage(photo,sx,sy,sw,sh,0,0,1080,1920);else{g.fillStyle='#d9d4c8';g.fillRect(0,0,1080,1920)}
    const low=s.pos==='low'||s.crop==='books';
    const gr=low?g.createLinearGradient(0,1750,0,800):g.createLinearGradient(0,0,0,1000);gr.addColorStop(0,'rgba(10,14,12,'+(low?.72:.58)+')');gr.addColorStop(1,'rgba(10,14,12,0)');g.fillStyle=gr;if(low)g.fillRect(0,800,1080,1120);else g.fillRect(0,0,1080,1000);
    g.fillStyle='#fff';g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=18;
    const size=s.title.length>40?70:84;g.font='700 '+size+'px '+FAM;
    let y=low?1230:300;wrapLines(g,s.title,880).forEach(l=>{g.fillText(l,540,y);y+=size*1.18});
    if(s.sub){g.font='400 42px '+FAM;wrapLines(g,s.sub,820).forEach(l=>{y+=18;g.fillText(l,540,y+30);y+=30})}
    if(s.cta){g.shadowBlur=14;g.font='600 38px '+FAM;g.fillText(SITE,540,1430)}
  }
  g.restore();
}
const imgLabel=s=>s.card?'card:'+s.card:'photo:'+s.crop;

function slidesView(){
  const root=mk('div','viewer');let si=0,ci=0;
  const bar=mk('div','vbar'),sel=mk('select');sel.setAttribute('aria-label','Choose slideshow');SHOWS.forEach((s,i)=>sel.append(new Option(s.name,i)));
  const prev=mk('button','sq','◀'),next=mk('button','sq','▶'),count=mk('span','count');prev.title='Previous slide (←)';next.title='Next slide (→)';prev.setAttribute('aria-label','Previous slide');next.setAttribute('aria-label','Next slide');
  const exp=mk('button','prim','Export slide PNG'),all=mk('button','','Export all'),stat=mk('span','vstat','Draft · not posted');
  bar.append(sel,prev,count,next,exp,all,stat);
  const main=mk('div','vmain'),strip=mk('div','strip'),box=mk('div','slideBox'),cv=mk('canvas');cv.width=1080;cv.height=1920;cv.setAttribute('aria-label','Slide preview');box.append(cv);
  const info=mk('div','vinfo');main.append(strip,box,info);root.append(bar,main);
  const g=cv.getContext('2d');
  function fit(){root.classList.toggle('narrow',root.clientWidth>0&&root.clientWidth<640);const w=box.clientWidth-24,h=box.clientHeight-24;if(w<=0||h<=0)return;const hh=Math.max(120,Math.min(h,w*16/9)),ww=hh*9/16;cv.style.width=Math.floor(ww)+'px';cv.style.height=Math.floor(hh)+'px'}
  function infoPanel(){const s=SHOWS[ci],sl=s.slides[si];info.replaceChildren();
    info.append(mk('h3',null,s.name),mk('span','badge',s.tag+' · NOT POSTED'));
    info.append(mk('p','small',s.pillar+' · '+s.account+' · hook: '+s.hook));
    info.append(mk('h4',null,'This slide'),mk('p','slidetext',(sl.kicker?sl.kicker+' — ':'')+sl.title.replace(/\n/g,' ')+(sl.sub?' — '+sl.sub:'')),mk('p','small','Image: '+imgLabel(sl)));
    info.append(mk('h4',null,'Caption'),mk('p','caption',s.caption));
    const row=mk('div','actions'),cp=mk('button',null,'Copy caption'),cl=mk('button',null,'Copy tagged link');
    cp.onclick=()=>copyText(s.caption,stat,'Caption copied');cl.onclick=()=>copyText(taggedLink(s),stat,'Tagged link copied');row.append(cp,cl);
    info.append(row,mk('p','small',s.note+' Website link only; no TikTok Shop tag. Visuals: the Meiya reference photo, cropped (it is AI-generated, so label posts as AI-generated), and typographic cards.'))}
  function show(){const s=SHOWS[ci];count.textContent='Slide '+(si+1)+' of '+s.slides.length;renderSlide(g,s.slides[si],1080,1920);[...strip.children].forEach((b,i)=>{b.setAttribute('aria-current',i===si?'true':'false')});infoPanel();fit()}
  function build(){strip.replaceChildren();SHOWS[ci].slides.forEach((s,i)=>{const b=mk('button','thumb');b.setAttribute('aria-label','Go to slide '+(i+1));const t=mk('canvas');t.width=108;t.height=192;b.append(t);b.onclick=()=>{si=i;show()};strip.append(b);const draw=()=>renderSlide(t.getContext('2d'),s,108,192);draw();if(!photo.complete)photo.addEventListener('load',draw,{once:true})});show()}
  sel.onchange=()=>{ci=+sel.value;si=0;build()};
  const go=d=>{const n=SHOWS[ci].slides.length;si=(si+d+n)%n;show()};
  prev.onclick=()=>go(-1);next.onclick=()=>go(1);root.tabIndex=-1;
  root.addEventListener('keydown',e=>{if(e.target.matches('textarea,input'))return;if(e.key==='ArrowLeft'){go(-1);e.preventDefault()}if(e.key==='ArrowRight'){go(1);e.preventDefault()}});
  const dl=name=>new Promise(res=>cv.toBlob(b=>{const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);res()},'image/png'));
  exp.onclick=async()=>{await dl('meiya-'+SHOWS[ci].id+'-slide-'+(si+1)+'.png');stat.textContent='PNG downloaded (slide '+(si+1)+')'};
  all.onclick=async()=>{const keep=si;for(let i=0;i<SHOWS[ci].slides.length;i++){si=i;show();await dl('meiya-'+SHOWS[ci].id+'-slide-'+(i+1)+'.png');await new Promise(r=>setTimeout(r,350))}si=keep;show();stat.textContent='All slides downloaded'};
  const ro=new ResizeObserver(fit);ro.observe(box);ro.observe(root);
  if(!photo.complete)photo.addEventListener('load',()=>show(),{once:true});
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
const POSTS=[['Art','@meiya.art',['What would a painting smell like?','A scene. A mood. A scent.','Asian Plum · Green Tea · Vetiver','Discover Meiya at meiyacandlestudio.com.'],'Scent as an art form. Meet Asian Plum & Green Tea by Meiya Candle Studio.'],['Scent','@meiya.scent',['For the tea lover.','Your favourite cup. Your favourite corner.','Asian Plum · Green Tea · Vetiver','Meet your next candle at meiyacandlestudio.com.'],'A tea-inspired scent for your space. Fragrance notes, not ingredient claims.'],['Holiday gift guide','@meiya.gifting',['Holiday gifts for someone who loves staying in.','A book they’ll cancel plans for.','Their favourite tea.','A Meiya candle for their cosy corner.'],'A book, their favourite tea and a Meiya candle. A gift-guide idea, not a packaged bundle. meiyacandlestudio.com.'],['Partner gift guide','@meiya.gifting · next',['A gift for your favourite person’s night in.','A book you think they’ll love.','Their favourite tea and a handwritten note.','Finish with a Meiya candle.'],'A thoughtful night-in gift idea. Choose the book and tea yourself; explore Meiya at meiyacandlestudio.com. Not a packaged set.'],['Spaces','@meiya.spaces',['Small things that make a room feel like yours.','A book you return to.','A detail with a story.','Meiya Asian Plum & Green Tea.'],'Your space, in the little details. meiyacandlestudio.com.'],['Studio','@meiya.studiojournal',['A closer look at Asian Plum & Green Tea.','Illustrated label. Clear glass.','Asian Plum · Green Tea · Vetiver','240g · Soy wax · Bamboo wick'],'Spend a moment with the details. Asian Plum & Green Tea by Meiya Candle Studio.']];
function outlinesView(){const root=mk('div','docs'),tabs=mk('div','segs'),body=mk('div','docbody');
  POSTS.forEach((p,i)=>{const b=mk('button',null,p[0]);b.onclick=()=>{[...tabs.children].forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');body.replaceChildren(mk('h3',null,p[0]+' · DRAFT'),mk('p','small',p[1]),(()=>{const ol=mk('ol');p[2].forEach(t=>ol.append(mk('li',null,t)));return ol})(),mk('p',null,'Caption: '+p[3]))};tabs.append(b);if(i===2)setTimeout(()=>b.click())});
  root.append(tabs,body);return root}
function ownerRight(){const root=mk('div','ownerRight'),segs=mk('div','segs'),host=mk('div','host');
  const views=[['Slideshows',slidesView],['Post outlines',outlinesView],['Tracker',trackerView]];
  views.forEach(([n,f],i)=>{const b=mk('button',null,n);b.onclick=()=>{[...segs.children].forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');host.replaceChildren(f())};segs.append(b);if(!i)b.click()});
  root.append(segs,host);return root}

/* ---- Gabby: what converts? tracker down to hook, caption and image ---- */
const TKEY='meiya-tracker-v1',MET=['views','likes','comments','shares','saves','visits','clicks','orders','revenue'];
const loadPosts=()=>lsGet(TKEY,[]),savePosts=p=>lsSet(TKEY,p);
const hookWords=t=>t.trim().split(/\s+/).filter(Boolean).length;
function snapshot(show,date){const sl=show.slides;const o={id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),date,show:show.id,pillar:show.pillar,account:show.account,hookType:show.hook,hook:sl[0].title.replace(/\n/g,' '),caption:show.caption,images:sl.map(imgLabel),slideCount:sl.length,cta:'website'};MET.forEach(k=>o[k]=0);return o}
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
  const fillForm=()=>{const s=SHOWS.find(x=>x.id===fs.value);fh.value=s.slides[0].title.replace(/\n/g,' ');fc.value=s.caption};fs.onchange=fillForm;fillForm();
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
  ksel.onchange=()=>{kpi=ksel.value;renderIns()};renderAll();return root}

/* ---- Sam: posting queue (a checklist; this app never posts) ---- */
const QKEY='meiya-queue-v1';
function queueView(){const root=mk('div','queue'),q=lsGet(QKEY,{});
  const intro=mk('p','small','This is a checklist. Nothing here posts anything: you (or ChatGPT) post, then you tick it. Ticking logs the post for Gabby’s tracker. The five new accounts do not exist yet (ChatGPT’s audit confirms this); the main @meiyacandlestudio account does.');root.append(intro);
  const order=['Gifting','Scent / tea','Candle care','Spaces','Studio / art'],used={},list=SHOWS.slice().sort((a,b)=>order.indexOf(a.pillar)-order.indexOf(b.pillar));
  const start=new Date(Date.UTC(2026,10,17));
  list.forEach(s=>{const n=used[s.account]=(used[s.account]||0);used[s.account]++;const d=new Date(start.getTime()+n*86400000).toISOString().slice(0,10);
    const st=q[s.id]||(q[s.id]={posted:false,date:d,logged:false});
    const card=mk('section','card qcard');const h=mk('h3',null,s.name);const meta=mk('p','small',s.pillar+' · '+s.account+' · suggested '+d+' at 6 pm Pacific');
    const row=mk('div','actions'),cb=mk('input');cb.type='checkbox';cb.checked=st.posted;cb.id='q-'+s.id;const lb=mk('label','inl','Posted');lb.htmlFor=cb.id;lb.style.margin='0';
    const dt=mk('input');dt.type='date';dt.value=st.date;dt.setAttribute('aria-label','Date posted for '+s.name);
    const cp=mk('button',null,'Copy caption'),cl=mk('button',null,'Copy tagged link'),stat=mk('span','small');
    cp.onclick=()=>copyText(s.caption,stat,'Caption copied');cl.onclick=()=>copyText(taggedLink(s),stat,'Tagged link copied');
    const save=()=>lsSet(QKEY,q);
    cb.onchange=()=>{st.posted=cb.checked;st.date=dt.value;if(st.posted&&!st.logged){logPost(s,st.date||d);st.logged=true;stat.textContent='Marked posted and logged for Gabby.'}save()};
    dt.onchange=()=>{st.date=dt.value;save()};
    row.append(cb,lb,dt,cp,cl,stat);card.append(h,meta,row);root.append(card)});
  return root}

/* ---- Stony: ad test plan + link tagger ---- */
const HOOKS={'gift-impossible-1':['Impossible to shop for? Start here.','The gift they will actually use.','A book, a tea and a candle.','3 gift ideas for the hard-to-shop-for.','Cosy-night-in gift idea.'],'tea-quiz-1':['Which Meiya matches your tea order?','Your tea order says a lot.','Tea people: this candle is for you.','Green tea, no sugar? Meet your candle.','Order tea, light a candle.'],'care-tunnel-1':['Why your candle is tunneling.','Do this before you light it.','The first burn matters.','Your candle should not look like this.','Four habits for an even burn.']};
function utmBuilder(){const box=mk('section','card'),sel=mk('select'),med=mk('select'),out=mk('input'),cp=mk('button',null,'Copy'),stat=mk('span','small');
  box.append(mk('h3',null,'Link tagger'));SHOWS.forEach(s=>sel.append(new Option(s.name,s.id)));[['organic','Organic post'],['paid','Paid ad']].forEach(([v,l])=>med.append(new Option(l,v)));sel.setAttribute('aria-label','Slideshow');med.setAttribute('aria-label','Organic or paid');out.readOnly=true;out.setAttribute('aria-label','Tagged link');
  const upd=()=>{out.value=taggedLink(SHOWS.find(s=>s.id===sel.value),med.value)};sel.onchange=upd;med.onchange=upd;upd();cp.onclick=()=>copyText(out.value,stat,'Copied');
  const row=mk('div','arow');row.append(sel,med);box.append(mk('p','small','Every link carries the slideshow id, so Shopify can show which post a sale came from.'),row,out,cp,stat);return box}
function adsView(){const root=mk('div','facts');
  root.append(mk('p','small','Plan only. No ad account is connected and nothing is spent. The owner decides the budget.'));
  [['Rules from the research',['Only promote a post that already did well organically (check Gabby’s tracker).','1 concept, 3-5 different hooks, everything else identical.','Same audience and budget per variant; wait about 7 days before judging.','Name ads `pillar_concept_hookNumber` and tag links `utm_medium=paid`.','Claimed lifts from ad-tool blogs have no visible method. Our own tracker is the evidence.']]].forEach(([h,l])=>{const c=mk('section','card');c.append(mk('h3',null,h));const u=mk('ul');l.forEach(x=>{const li=mk('li');inline(li,x);u.append(li)});c.append(u);root.append(c)});
  Object.entries(HOOKS).forEach(([id,hs])=>{const s=SHOWS.find(x=>x.id===id),c=mk('section','card');c.append(mk('h3',null,'Hook ideas · '+s.name));const o=mk('ol');hs.forEach(x=>o.append(mk('li',null,x)));c.append(o,mk('p','small','Test these as slide 1 only. Keep slides 2+ and the caption identical.'));root.append(c)});
  const eco=mk('section','card');eco.append(mk('h3',null,'Rough break-even math (your cost numbers, unverified)'));
  const ul=mk('ul');['Your costs: about $5 per candle, $1 packaging, $6-8 shipping. I assumed $7 shipping and a typical card fee of about 2.9% + 30¢ (check your Shopify plan).','One candle at $24.99, shipping paid by you: about $11 left after costs and fees. Ad cost per order must stay below this to break even.','Two candles ($49.98, free shipping over $40): about $29 left per order.','Four-candle bundle ($80, if that offer is live): about $45 left per order.','This is only the first order, before returns and your time. Repeat buyers (email) improve it.'].forEach(x=>ul.append(mk('li',null,x)));eco.append(ul);root.append(eco);
  root.append(utmBuilder());return root}

const placeholder=(role,sections)=>()=>factsView(sections,'PLACEHOLDER desk for '+role+'. Draft ideas only: nothing is connected, sent or scheduled.');
const WORK={
 bilal:['Bilal’s work · playbook and drafts','Playbook v1, the research it came from, and the 35 drafted posts',()=>docsView([['Playbook v1',DRAFTS.playbook],['Research',DRAFTS.research],['Drafts: art/scent/gifting',DRAFTS.art],['Drafts: styling/studio',DRAFTS.styling]])],
 research:['Kian’s work · competitor research','First pass 2026-11-16 · sources linked · labelled by reliability',()=>docsView([['Research',DRAFTS.research],['Playbook v1',DRAFTS.playbook]])],
 tracker:['Gabby’s work · what converts','Tracks each post down to hook, caption and images · you type in the results',trackerView],
 queue:['Sam’s work · posting queue','A checklist. You post by hand; nothing is connected',queueView],
 ads:['Stony’s work · ad test plan','Plan only · nothing spent',adsView],
 liam:['Liam’s work · catalog and offers','Current prices retained · recheck live Shopify before showing them',()=>factsView([['Current scents',['01 Yuzu & Sweet Orange','02 Jasmine & White Tea','03 Mandarin & Osmanthus','04 Asian Plum & Green Tea']],['Verified facts',['240 g, soy wax, bamboo wick','No.04 notes: Asian Plum · Green Tea · Vetiver','Prices stay as they are']],['Excluded',['Bamboo & Orchard Pear (No.05) is archived']],['Asset rules',['Original Meiya photographs only','No hand-held generated product image','No incorrect NORKA labels','No fabricated reviews or offers']],['Store facts from ChatGPT’s audit (verify live before use)',['Gift Wrap is a DRAFT add-on at $2.99. Do not advertise it until it is published.','Seen earlier, validity unknown: free shipping at $40+, a four-candle bundle at $80, an email pop-up offering 10% off.','Shipping zones, returns and active discount codes: unknown.']],['Offer ideas (need your decision, not live)',['Gift with purchase or free gift wrap (research says value-adds protect brand value better than discounts)','A tiered offer for the holiday window','Nothing is advertised until you choose']]])],
 email:['Remy’s work · email and retention (placeholder)','Draft ideas only · nothing connected',placeholder('email and retention',[['Why it matters',['Research reports email and text drove about 42% of Black Friday weekend revenue for Klaviyo brands (vendor figure, 2024).','Repeat buyers are usually the cheapest profit.']],['Starter plan (drafts)',['Sign-up form on the website (needs a store/email tool, not connected)','Welcome email: story, the four scents, no discount unless you decide one','Thank-you email after purchase with candle-care tips','Holiday reminder emails, a few days apart']],['Needs from you',['Which email tool the store uses','Whether to offer a sign-up incentive']]])],
community:['Cleo’s work · creators and community (placeholder)','Draft ideas only · nothing sent',placeholder('creators and community',[['Small-creator gifting (research: Salt & Stone and Le Labo gift to many small creators)',['Start with creators under about 10K followers who already post cosy home or tea content','Ask first; never send unrequested product','Gifted posts must be disclosed as gifted']],['Draft first message (not sent)',['“Hi [name], I love your [specific video]. We make small-batch soy candles at Meiya Candle Studio. Could we send you one to try? No obligation to post.”']],['Comment replies',['Warm, short, in the brand voice','Never invent reviews, offers or ingredient claims','Quiz slideshow comments: reply with the matching scent']]])],
};
