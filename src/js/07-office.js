'use strict';
/* ---------- OFFICE ---------- */
const team=[
 {name:'Bilal',role:'Marketing lead',shirt:'#456a55',hair:'#46352d',badge:'STRATEGY',now:'Playbook v1 is written from the first research pass.',next:'Approve the 14-day posting order and decide on a holiday offer.',plan:['Read Kian’s research','Choose what to test first','Review Marcus’s tracker every week'],model:'Top tier. Strategy and decisions are worth the extra usage. Claude Fable 5.2 or Opus 5.5; ChatGPT best reasoning model.',work:'bilal'},
 {name:'James',role:'Content creation intern',shirt:'#a07a53',hair:'#6c422b',badge:'CREATING',now:'9 slideshow drafts: 3 originals and 6 new ones built from the research.',next:'Waiting on your inspiration to match the style.',plan:['One content pillar per slideshow','Hook on slide 1, one idea per slide','Layouts and visuals live here now'],model:'Mid tier for daily drafting (Claude Sonnet 5.5, ChatGPT default). Top tier only for a final brand-voice check.',work:'slides'},
 {name:'Marcus',role:'Analytics intern',shirt:'#a2617d',hair:'#171c24',badge:'TRACKING',now:'Metricool read verified; 3 real TikTok metric rows are available in the connection snapshot.',next:'Log each post with its hook, images and caption, then its results.',plan:['Judge nothing before 3 posts and 1,000 views','Compare by hook, image, caption and pillar','Do more of what converts, stop what does not'],model:'Mid tier to interpret results. The tracker itself is plain code and needs no model.',work:'tracker'},
 {name:'Sam',role:'Posting intern',shirt:'#657f9c',hair:'#282c34',badge:'WAITING FOR SETUP',now:'Metricool is connected to @matchastudy56. The provider schedule was empty when checked.',next:'Process only owner-approved jobs through the shared daily worker.',plan:['Copy caption and tagged link from the queue','Verify provider receipt before marking scheduled or posted','Mark each post when it goes live'],model:'Small tier (Claude Haiku 5.5 or a ChatGPT mini model). Checklists and copy-paste work.',work:'queue'},
 {name:'Kian',role:'Research intern',shirt:'#ba8b50',hair:'#624731',badge:'RESEARCHING',now:'First research pass done (web search, sources linked).',next:'Needs real ad screenshots to go deeper.',plan:['Boy Smells, Salt & Stone, Le Labo, Margiela, Otherland','Repeat monthly','Flag what cannot be verified'],model:'Top tier with web search. Research quality is the whole point.',work:'research'},
 {name:'Liam',role:'Catalog and pricing',shirt:'#6d938a',hair:'#181e24',badge:'CATALOG',now:'4 current scents. Current prices kept.',next:'Recheck live Shopify before showing any price or offer.',plan:['Exclude No.05 (archived)','Original photos only','Gift-set and offer ideas need your approval'],model:'Small tier. Facts and formatting, as long as you recheck Shopify.',work:'liam'},
 {name:'Stony',role:'Brand director',shirt:'#8b788f',hair:'#171d25',badge:'BRAND REVIEW',now:'Owns visual consistency. Waiting for the new product shoot and owner brand references.',next:'Create the reference board and guide James’s simple product-shot slideshows.',plan:['Review every photo and preserve original labels','Modern Asian direction from owner references, not generic motifs','Approve visual consistency before image generation'],model:'Visual reasoning for brand review; image generation stays with James.',work:'branding'},
 {name:'Augustine',role:'Email and retention intern',nick:'Agu',shirt:'#c26d5a',hair:'#14181d',badge:'PLACEHOLDER',now:'Placeholder desk. Nothing is connected.',next:'Plan an email sign-up and a thank-you email.',plan:['Welcome email','Post-purchase thank-you','Holiday reminders'],model:'Mid tier for email drafts.',work:'email'},
 {name:'Kaylee',role:'Creator and community intern',shirt:'#d6b04a',hair:'#14181d',badge:'PLACEHOLDER',now:'Placeholder desk. Nothing is connected.',next:'Plan small-creator gifting and comment replies.',plan:['Pick small creators to gift','Draft a polite outreach note','Reply to comments in the brand voice'],model:'Small tier for comment replies; mid tier for outreach notes.',work:'community'}
];
const OWNER=team.length;
const rowA=[55,205,355,505].map(x=>({x,y:140})),rowB=[48,159,270,381,492].map(x=>({x,y:248}));
const desks=[...rowA,...rowB];
const OWNER_DESK={x:262,y:60,w:116};
let officeLayerCtx;
const OFFICE_FLAMES=[];
const MUGS=['#c9372f','#4f7aa8','#e0b04a','#6aa86a','#a86ac9','#e8e0cc','#2f3a3d','#e07a5f','#7ab8b0'];
function plant2(x,y){r(x+3,y+14,12,10,'#a9633f');r(x+2,y+13,14,3,'#c47c4f');r(x+8,y,3,14,'#3f7a49');r(x+1,y+4,8,5,'#5d9a52');r(x+10,y+3,8,6,'#78b35f');r(x+4,y-2,6,5,'#6aa856');r(x+4,y+24,12,2,'rgba(0,0,0,.15)')}
function shelf(x,y){r(x,y,38,48,'#7b5a3e');r(x+2,y+2,34,44,'#5e4430');const cols=['#c9372f','#e6d6a8','#4f7a52','#d9a441','#6d8fa8','#a2617d'];for(let row=0;row<3;row++){const yy=y+3+row*15;for(let i=0;i<7;i++){const h=9+((i*5+row*3)%5);r(x+4+i*4.6,yy+13-h,4,h,cols[(i+row*2)%6])}r(x+2,yy+13,34,2,'#8a6a49')}}
/* candle display shelf: the four scents, top row lit */
function candleShelf(x,y){r(x,y,38,48,'#7b5a3e');r(x+2,y+2,34,44,'#5e4430');const cols=['#f2d27a','#f1ece0','#e9a35c','#c9d8b0'];
  for(let row=0;row<3;row++){const yy=y+3+row*15;for(let i=0;i<4;i++){const jx=Math.round(x+4+i*8);r(jx,yy+3,7,10,row===2?'#d8cfb8':cols[(i+row)%4]);r(jx,yy+3,7,2,'rgba(255,255,255,.35)');r(jx+2,yy+6,3,4,'#c9372f');if(row===0)OFFICE_FLAMES.push({x:jx+3,y:yy,s:i})}r(x+2,yy+13,34,2,'#8a6a49')}}
function poster(x,y,w,h,bg,lines){r(x-1,y-1,w+2,h+2,'#6b5848');r(x,y,w,h,bg);lines.forEach(([t,col,dy])=>txt(t,x+(w>>1),y+dy,col,1,'c'))}
function drawProp(i,d){const x=d.x,y=d.y;
  if(i===0){r(x+6,y+2,5,5,'#f6e27a');r(x+11,y+1,5,5,'#f2a0b8');r(x+8,y+5,5,5,'#9fd9a0')}
  else if(i===1){r(x+7,y+1,10,1,'#2a2f33');r(x+6,y+2,2,5,'#2a2f33');r(x+16,y+2,2,5,'#2a2f33');r(x+5,y+5,3,4,'#c9372f');r(x+16,y+5,3,4,'#c9372f')}
  else if(i===2){r(x+6,y+8,13,1,'#4d4338');r(x+7,y+5,2,3,'#c9372f');r(x+10,y+3,2,5,'#4f7a52');r(x+13,y+1,2,7,'#d9a441');r(x+16,y+4,2,4,'#6d8fa8');r(x+31,y-7,3,5,'#e8c27a');r(x+36,y-10,3,8,'#e8493e');r(x+41,y-6,3,4,'#5f8fa8')}
  else if(i===3){r(x+7,y+1,11,9,'#f6efdc');r(x+7,y+1,11,3,'#c9372f');[9,12,15].forEach(dx=>{r(x+dx,y+5,2,1,'#6b6558');r(x+dx,y+7,2,1,'#6b6558')})}
  else if(i===4){r(x+8,y+1,6,1,'#2f3a3d');r(x+7,y+2,1,4,'#2f3a3d');r(x+14,y+2,1,4,'#2f3a3d');r(x+8,y+6,6,1,'#2f3a3d');r(x+8,y+2,6,4,'#cfe6ea');r(x+13,y+7,3,2,'#6b4a2c')}
  else if(i===5){r(x+8,y+3,8,7,'#efe6d0');r(x+8,y+3,8,1,'#c9b999');r(x+10,y+5,4,3,'#c9372f');r(x+12,y+2,1,1,'#2a2a2a');OFFICE_FLAMES.push({x:x+11,y:y-1,s:5})}
  else if(i===6){r(x+7,y+1,12,8,'#c9372f');r(x+9,y+3,2,4,'#fff');r(x+11,y+4,2,2,'#fff');r(x+14,y+3,3,1,'#fff');r(x+14,y+5,3,1,'#fff')}
  else if(i===7){r(x+7,y+3,12,8,'#f6efdc');r(x+8,y+4,2,1,'#b9ad88');r(x+10,y+5,2,1,'#b9ad88');r(x+12,y+5,2,1,'#b9ad88');r(x+14,y+4,2,1,'#b9ad88');r(x+16,y+3,2,1,'#c9372f')}
  else{r(x+8,y+3,9,7,'#d95f5f');r(x+12,y+3,1,7,'#f6efdc');r(x+8,y+6,9,1,'#f6efdc');r(x+10,y+1,5,2,'#f6efdc')}}
function deskArt(d,i){
  r(d.x-4,d.y+19,92,34,'rgba(60,35,20,.2)');
  r(d.x,d.y,81,29,'#aa784d');r(d.x,d.y,81,4,'#e3b77e');r(d.x+4,d.y+29,5,20,'#7a5b41');r(d.x+70,d.y+29,5,20,'#7a5b41');
  r(d.x+25,d.y-20,31,22,'#2f3a38');r(d.x+28,d.y-17,25,16,'#a4c5b5');r(d.x+29,d.y-15,10,2,'#cee2c5');r(d.x+29,d.y-10,18,1,'#79a69b');r(d.x+36,d.y+2,7,4,'#535b4d');
  r(d.x+27,d.y+10,28,6,'#e4d3ad');r(d.x+29,d.y+11,24,1,'#adac8d');r(d.x+63,d.y+5,9,12,'#f2e8c9');r(d.x+66,d.y+2,3,3,'#b17b51');r(d.x+7,d.y+10,12,8,'#f1ddae');r(d.x+9,d.y+12,8,1,'#a7a07c');
  r(d.x+27,d.y+37,27,12,'#4d4038');r(d.x+30,d.y+33,21,11,'#76695a');
  r(d.x+57,d.y+8,5,5,MUGS[i]);r(d.x+57,d.y+8,5,1,'rgba(255,255,255,.4)');r(d.x+62,d.y+9,1,3,MUGS[i]);r(d.x+57,d.y+13,5,1,'rgba(0,0,0,.18)');
  drawProp(i,d);
  tag(team[i].name,d.x+41,d.y+71,'#f6ecd0','#4b4231');
}
function buildOffice(){
  officeLayerCtx=layer();OFFICE_FLAMES.length=0;
  withCtx(officeLayerCtx,()=>{
    r(0,0,W,H,'#4a3d34');
    /* floor planks */
    for(let y=66,k=0;y<H;y+=14,k++){r(8,y,W-16,14,k%2?'#c8975c':'#d2a368');r(8,y,W-16,1,'#a97d4b');for(let x=(k%2?20:64);x<W-8;x+=70)r(x,y,1,14,'#a97d4b')}
    /* back wall */
    r(8,0,W-16,66,'#bcd6b4');r(8,44,W-16,22,'#eadfc2');r(8,44,W-16,2,'#cdbf9c');r(8,62,W-16,5,'#7a5d44');
    r(0,0,8,H,'#5d4a3c');r(W-8,0,8,H,'#5d4a3c');
    /* windows with a view of Seajado */
    [[96,10],[450,10]].forEach(([x,y])=>{r(x-4,y-3,102,44,'#8a7860');r(x,y,94,36,'#9dd0e8');vgrad(x,y,94,36,[[0,[120,180,226]],[1,[255,230,190]]]);
      for(let i=0;i<11;i++){const bx=x+2+i*8,bh=10+((i*7)%11);r(bx,y+36-bh,7,bh,i%3?'#7d97a8':'#6a8394');for(let yy=y+36-bh+2;yy<y+34;yy+=4)r(bx+1,yy,2,2,'#cfe0e8')}
      r(x+30,y+10,3,26,'#8fa2ad');r(x+31,y,2,10,'#8fa2ad');
      r(x+46,y,2,36,'#e8d9ae');r(x,y+17,94,2,'#e8d9ae');r(x-4,y+41,102,3,'#a59471')});
    /* owner wall logo and motivational posters */
    r(274,3,92,28,'#14191c');r(274,3,92,2,'#c9372f');r(274,29,92,2,'#c9372f');txt('MEIYA',320,8,'#e8493e',2,'c');txt('CANDLE STUDIO',320,21,'#e9e9e0',1,'c');
    poster(200,6,58,38,'#f4ecd8',[['INVEST','#c9372f',5],['IN','#3a3a34',15],['YOURSELF','#3a3a34',25]]);r(212,41,34,2,'#c9372f');
    poster(382,6,58,38,'#2c4a3c',[['TEST.','#f4ecd8',6],['LEARN.','#e8c27a',16],['REPEAT.','#f4ecd8',26]]);
    /* furniture around the edges */
    shelf(16,70);candleShelf(586,70);plant2(18,126);plant2(602,126);
    r(190,96,260,20,'#a33d36');r(193,99,254,14,'#c0524a');for(let x=196;x<446;x+=12)r(x,104,6,2,'#e9c9a0');
    plant2(18,296);plant2(602,296);
    /* coffee corner */
    r(592,196,40,10,'#8a6a49');r(592,196,40,2,'#b58a5c');r(594,206,3,14,'#6b4a2c');r(626,206,3,14,'#6b4a2c');
    r(598,168,24,28,'#2f3a3d');r(600,170,20,8,'#c9372f');r(604,180,12,10,'#1b2124');r(609,190,2,4,'#9aa4a6');r(624,190,5,6,'#e8e0cc');r(612,192,6,4,'#e8e0cc');
    tag('COFFEE',612,208);
    /* door and mat */
    r(290,332,60,28,'#5b432e');r(294,334,52,26,'#8d6a46');r(298,338,18,20,'#a6c9cc');r(324,338,18,20,'#a6c9cc');r(312,350,3,5,'#e5c26b');r(290,330,60,3,'#a97d4b');r(300,326,40,5,'#b9423a');
    /* owner desk at the top middle */
    r(300,42,40,28,'#3a4247');r(304,38,32,32,'#4a545a');
    sprite(308,34,'#668a72','#584335',c,1);
    r(OWNER_DESK.x-4,OWNER_DESK.y+22,OWNER_DESK.w+8,10,'rgba(60,35,20,.22)');
    r(OWNER_DESK.x,OWNER_DESK.y,OWNER_DESK.w,32,'#8a5a38');r(OWNER_DESK.x,OWNER_DESK.y,OWNER_DESK.w,5,'#d9a46c');r(OWNER_DESK.x,OWNER_DESK.y+26,OWNER_DESK.w,6,'#6d4429');r(OWNER_DESK.x+4,OWNER_DESK.y+14,OWNER_DESK.w-8,2,'#c9372f');
    r(334,50,30,16,'#1d2427');r(337,53,24,10,'#2f4a52');r(346,66,6,3,'#1d2427');
    r(268,54,16,12,'#f3ecd6');r(270,56,12,1,'#a9a285');r(292,56,8,10,'#f2e8c9');r(294,53,4,3,'#c9372f');
    r(371,52,7,8,'#f2ead7');r(371,52,7,2,'rgba(255,255,255,.4)');r(373,55,3,4,'#c9372f');OFFICE_FLAMES.push({x:374,y:49,s:9});
    plant2(386,48);plant2(236,48);
    tag('YOUR DESK',320,96,'#14191c','#f3e7c8');
    /* desks */
    desks.forEach((d,i)=>deskArt(d,i));
  });
}
function clipRect(x,y,w,h,fn){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()}
function flame(f,t){const k=Math.floor(t/120+f.s*3)%3;r(f.x,f.y+1,2,2,'#ffd45a');r(f.x+(k===1?1:0),f.y-1,1,2,k===2?'#ffb347':'#ff9a3c');if(WX.night>.05)glow(f.x+1,f.y+1,9,.55*WX.night)}

/* ---- staff routines: sit, wander to the coffee corner, chat, report to the owner ---- */
const CORR=228,COFFEE_STAND={x:612,y:228},OWNER_STAND={x:320,y:136};
const seatOf=i=>({x:desks[i].x+44,y:desks[i].y+65}),chanX=i=>i<4?desks[i].x+111:desks[i].x+96;
const walkers=desks.map((d,i)=>({i,mode:'seat',at:seatOf(i),route:[],path:[],next:4000+i*1900+hsh(i,5)*7000,hold:0,mug:false,emote:null,back:false}));
let lastT=null;
function startWalk(w,t){const i=w.i,sx=chanX(i),S=seatOf(i),roll=hsh(i,Math.floor(t/1000));
  let tx,ty,dur,emote=null,mug=false;
  if(roll<.5){tx=COFFEE_STAND.x;ty=COFFEE_STAND.y;dur=5000;mug=true}
  else if(roll<.8){const j=(i+1+Math.floor(hsh(i,Math.floor(t/900))*(desks.length-1)))%desks.length;tx=chanX(j)-18;ty=CORR;dur=4500;emote='dots'}
  else{tx=OWNER_STAND.x;ty=OWNER_STAND.y;dur=3500;emote='bang'}
  w.route=[{x:sx,y:S.y},{x:sx,y:CORR},{x:tx,y:CORR},{x:tx,y:ty}];w.path=w.route.map(p=>p);w.dur=dur;w.emote=emote;w.goMug=mug;w.mode='walk';w.back=false}
function stepWalker(w,t,dt){
  if(w.mode==='seat'){if(t>=w.next&&walkers.filter(o=>o.mode!=='seat').length<2)startWalk(w,t);return}
  if(w.mode==='hold'){if(t>=w.holdUntil){w.path=w.route.slice().reverse().concat([seatOf(w.i)]);w.mode='walk';w.back=true;w.emote=null}return}
  let step=dt*.03;
  while(step>0&&w.path.length){const p=w.path[0],dx=p.x-w.at.x,dy=p.y-w.at.y,dist=Math.hypot(dx,dy);if(dist<=step){w.at={x:p.x,y:p.y};w.path.shift();step-=dist}else{w.at={x:w.at.x+dx/dist*step,y:w.at.y+dy/dist*step};step=0}}
  if(!w.path.length){if(w.back){w.mode='seat';w.at=seatOf(w.i);w.next=t+9000+hsh(w.i,Math.floor(t/1000))*16000;w.mug=false}else{w.mode='hold';w.holdUntil=t+w.dur;w.mug=!!w.goMug}}}
function emoteBubble(cx,top,kind,t){const x=cx-6,y=top-12;r(x,y,12,9,'#2f2326');r(x+1,y+1,10,7,'#fbf6e6');r(cx-1,y+9,3,2,'#2f2326');r(cx,y+9,1,1,'#fbf6e6');
  if(kind==='dots'){const k=Math.floor(t/250)%3;[0,1,2].forEach(n=>r(x+3+n*3,y+5-(k===n?1:0),1,1,'#2f2326'))}else{r(cx,y+2,2,3,'#c9372f');r(cx,y+6,2,1,'#c9372f')}}
function drawOffice(t){
  const dt=lastT==null?0:Math.min(120,Math.max(0,t-lastT));lastT=t;
  c.drawImage(officeLayerCtx.canvas,0,0);
  /* weather through the windows */
  [[96,10],[450,10]].forEach(([x,y],k)=>clipRect(x,y,94,36,()=>{
    if(WX.cloud<.9){cloud(x+((t*.012+k*40)%130)-30,y+12);cloud(x+((t*.008+60+k*20)%140)-40,y+6)}
    if(WX.cloud>.01){c.fillStyle='rgba(150,162,176,'+(.6*WX.cloud)+')';c.fillRect(x,y,94,36)}
    if(WX.night>.01){c.fillStyle='rgba(8,14,44,'+(.72*WX.night)+')';c.fillRect(x,y,94,36)}
    wxRain(t,x,y,94,36,.5)}));
  if(dt)walkers.forEach(w=>stepWalker(w,t,dt));
  /* desk life: cursor, steam */
  desks.forEach((d,i)=>{if(Math.floor(t/500+i)%2)r(d.x+30,d.y-8,2,4,'#2d5a4d');const s=Math.floor(t/300+i)%3;r(d.x+58+(s%2),d.y+5-s,1,2,'rgba(255,255,255,.55)')});
  /* people, back to front */
  const order=walkers.map(w=>w).sort((a,b)=>a.at.y-b.at.y);
  order.forEach(w=>{const i=w.i,m=team[i],seated=w.mode==='seat',moving=w.mode==='walk',lift=seated&&(Math.floor(t/650+i*1.7)%4===0)?1:0;
    const pose={leg:moving?(Math.floor(t/140)%2?1:2):0,blink:Math.floor(t/100+i*17)%40===0,mug:w.mug||(w.mode==='walk'&&w.back&&w.goMug)};
    sprite(w.at.x-12,w.at.y-40-lift,m.shirt,m.hair,c,1,pose);
    if(w.mode==='hold'&&w.emote)emoteBubble(w.at.x,w.at.y-40,w.emote,t)});
  OFFICE_FLAMES.forEach(f=>flame(f,t));
  {const w=deskCounts().waiting;
    if(w>0){const label=String(w),bw=tw(label)+8,bx=276,by=40+(Math.floor(t/500)%2);r(bx,by,bw,11,'#2f2326');r(bx+1,by+1,bw-2,9,'#e8493e');txt(label,bx+bw/2,by+2,'#fff',1,'c');r(bx+3,by+11,3,2,'#2f2326')}}
  if(Math.floor(t/600)%2)r(604,172,2,2,'#ff6a5a');
  wxTint(.3,.16);
  if(WX.night>.02)[[96,10],[450,10]].forEach(([x,y])=>{c.globalAlpha=WX.night;for(let k=0;k<44;k++)r(x+Math.floor(hsh(k,x)*92),y+16+Math.floor(hsh(k,y)*18),1,2,'#ffd987');c.globalAlpha=1;glow(x+47,y+46,60,.12*WX.night)});
}


