'use strict';
/* ---------- OFFICE ---------- */
const team=[
 {name:'Bilal',role:'Marketing lead',shirt:'#456a55',hair:'#46352d',badge:'STRATEGY',now:'Playbook v1 is written from the first research pass.',next:'Approve the 14-day posting order and decide on a holiday offer.',plan:['Read Kian’s research','Choose what to test first','Review Gabby’s tracker every week'],model:'Top tier. Strategy and decisions are worth the extra usage. Claude Fable 5.2 or Opus 5.5; ChatGPT best reasoning model.',work:'bilal'},
 {name:'James',role:'Content creation intern',shirt:'#a07a53',hair:'#6c422b',badge:'CREATING',now:'9 slideshow drafts: 3 originals and 6 new ones built from the research.',next:'Waiting on your inspiration to match the style.',plan:['One content pillar per slideshow','Hook on slide 1, one idea per slide','Layouts and visuals live here now'],model:'Mid tier for daily drafting (Claude Sonnet 5.5, ChatGPT default). Top tier only for a final brand-voice check.',work:'slides'},
 {name:'Gabby',role:'Analytics intern',shirt:'#a2617d',hair:'#322c30',badge:'TRACKING',now:'Tracker is ready. No posts logged yet.',next:'Log each post with its hook, images and caption, then its results.',plan:['Judge nothing before 3 posts and 1,000 views','Compare by hook, image, caption and pillar','Do more of what converts, stop what does not'],model:'Mid tier to interpret results. The tracker itself is plain code and needs no model.',work:'tracker'},
 {name:'Sam',role:'Posting intern',shirt:'#657f9c',hair:'#282c34',badge:'WAITING FOR SETUP',now:'Posting queue is ready. No accounts are connected.',next:'You create the accounts; then one post per account at 6 pm Pacific.',plan:['Copy caption and tagged link from the queue','Nothing is scheduled or posted','Mark each post when it goes live'],model:'Small tier (Claude Haiku 5.5 or a ChatGPT mini model). Checklists and copy-paste work.',work:'queue'},
 {name:'Kian',role:'Research intern',shirt:'#ba8b50',hair:'#624731',badge:'RESEARCHING',now:'First research pass done (web search, sources linked).',next:'Needs real ad screenshots to go deeper.',plan:['Boy Smells, Salt & Stone, Le Labo, Margiela, Otherland','Repeat monthly','Flag what cannot be verified'],model:'Top tier with web search. Research quality is the whole point.',work:'research'},
 {name:'Liam',role:'Catalog and pricing',shirt:'#6d938a',hair:'#181e24',badge:'CATALOG',now:'4 current scents. Current prices kept.',next:'Recheck live Shopify before showing any price or offer.',plan:['Exclude No.05 (archived)','Original photos only','Gift-set and offer ideas need your approval'],model:'Small tier. Facts and formatting, as long as you recheck Shopify.',work:'liam'},
 {name:'Stony',role:'Ads intern',shirt:'#8b788f',hair:'#171d25',badge:'PLANNING',now:'Ad test plan drafted. Nothing spent, no ad account connected.',next:'Waiting for organic winners and your budget decision.',plan:['3-5 hooks per concept','Change one thing at a time','Tag every link'],model:'Mid tier for hook variants; top tier for budget and offer decisions.',work:'ads'},
 {name:'Augustine',role:'Email and retention intern',nick:'Agu',shirt:'#c26d5a',hair:'#3a2a22',badge:'PLACEHOLDER',now:'Placeholder desk. Nothing is connected.',next:'Plan an email sign-up and a thank-you email.',plan:['Welcome email','Post-purchase thank-you','Holiday reminders'],model:'Mid tier for email drafts.',work:'email'},
 {name:'Kaylee',role:'Creator and community intern',shirt:'#d6b04a',hair:'#7a4a2c',badge:'PLACEHOLDER',now:'Placeholder desk. Nothing is connected.',next:'Plan small-creator gifting and comment replies.',plan:['Pick small creators to gift','Draft a polite outreach note','Reply to comments in the brand voice'],model:'Small tier for comment replies; mid tier for outreach notes.',work:'community'}
];
const OWNER=team.length;
const rowA=[55,205,355,505].map(x=>({x,y:140})),rowB=[48,159,270,381,492].map(x=>({x,y:248}));
const desks=[...rowA,...rowB];
const OWNER_DESK={x:262,y:60,w:116};
let officeLayerCtx;
function plant2(x,y){r(x+3,y+14,12,10,'#a9633f');r(x+2,y+13,14,3,'#c47c4f');r(x+8,y,3,14,'#3f7a49');r(x+1,y+4,8,5,'#5d9a52');r(x+10,y+3,8,6,'#78b35f');r(x+4,y-2,6,5,'#6aa856');r(x+4,y+24,12,2,'rgba(0,0,0,.15)')}
function shelf(x,y){r(x,y,38,48,'#7b5a3e');r(x+2,y+2,34,44,'#5e4430');const cols=['#c9372f','#e6d6a8','#4f7a52','#d9a441','#6d8fa8','#a2617d'];for(let row=0;row<3;row++){const yy=y+3+row*15;for(let i=0;i<7;i++){const h=9+((i*5+row*3)%5);r(x+4+i*4.6,yy+13-h,4,h,cols[(i+row*2)%6])}r(x+2,yy+13,34,2,'#8a6a49')}}
function deskArt(d,i){
  r(d.x-4,d.y+19,92,34,'rgba(60,35,20,.2)');
  r(d.x,d.y,81,29,'#aa784d');r(d.x,d.y,81,4,'#e3b77e');r(d.x+4,d.y+29,5,20,'#7a5b41');r(d.x+70,d.y+29,5,20,'#7a5b41');
  r(d.x+25,d.y-20,31,22,'#2f3a38');r(d.x+28,d.y-17,25,16,'#a4c5b5');r(d.x+29,d.y-15,10,2,'#cee2c5');r(d.x+29,d.y-10,18,1,'#79a69b');r(d.x+36,d.y+2,7,4,'#535b4d');
  r(d.x+27,d.y+10,28,6,'#e4d3ad');r(d.x+29,d.y+11,24,1,'#adac8d');r(d.x+63,d.y+5,9,12,'#f2e8c9');r(d.x+66,d.y+2,3,3,'#b17b51');r(d.x+7,d.y+10,12,8,'#f1ddae');r(d.x+9,d.y+12,8,1,'#a7a07c');
  r(d.x+27,d.y+37,27,12,'#4d4038');r(d.x+30,d.y+33,21,11,'#76695a');
  tag(team[i].name,d.x+41,d.y+71,'#f6ecd0','#4b4231');
}
function buildOffice(){
  officeLayerCtx=layer();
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
    /* owner wall logo */
    r(274,3,92,28,'#14191c');r(274,3,92,2,'#c9372f');r(274,29,92,2,'#c9372f');txt('MEIYA',320,8,'#e8493e',2,'c');txt('CANDLE STUDIO',320,21,'#e9e9e0',1,'c');
    /* furniture around the edges */
    shelf(16,70);shelf(586,70);plant2(18,126);plant2(602,126);
    r(190,96,260,20,'#a33d36');r(193,99,254,14,'#c0524a');for(let x=196;x<446;x+=12)r(x,104,6,2,'#e9c9a0');
    plant2(18,296);plant2(602,296);
    /* door and mat */
    r(290,332,60,28,'#5b432e');r(294,334,52,26,'#8d6a46');r(298,338,18,20,'#a6c9cc');r(324,338,18,20,'#a6c9cc');r(312,350,3,5,'#e5c26b');r(290,330,60,3,'#a97d4b');r(300,326,40,5,'#b9423a');
    /* owner desk at the top middle */
    r(300,42,40,28,'#3a4247');r(304,38,32,32,'#4a545a');
    sprite(308,34,'#668a72','#584335',c,1);
    r(OWNER_DESK.x-4,OWNER_DESK.y+22,OWNER_DESK.w+8,10,'rgba(60,35,20,.22)');
    r(OWNER_DESK.x,OWNER_DESK.y,OWNER_DESK.w,32,'#8a5a38');r(OWNER_DESK.x,OWNER_DESK.y,OWNER_DESK.w,5,'#d9a46c');r(OWNER_DESK.x,OWNER_DESK.y+26,OWNER_DESK.w,6,'#6d4429');r(OWNER_DESK.x+4,OWNER_DESK.y+14,OWNER_DESK.w-8,2,'#c9372f');
    r(334,50,30,16,'#1d2427');r(337,53,24,10,'#2f4a52');r(346,66,6,3,'#1d2427');
    r(268,54,16,12,'#f3ecd6');r(270,56,12,1,'#a9a285');r(292,56,8,10,'#f2e8c9');r(294,53,4,3,'#c9372f');
    plant2(386,48);plant2(236,48);
    tag('YOUR DESK',320,96,'#14191c','#f3e7c8');
    /* desks */
    desks.forEach((d,i)=>deskArt(d,i));
  });
}
function clipRect(x,y,w,h,fn){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()}
function drawOffice(t){
  c.drawImage(officeLayerCtx.canvas,0,0);
  [[96,10],[450,10]].forEach(([x,y],k)=>clipRect(x,y,94,18,()=>{cloud(x+((t*.012+k*40)%130)-30,y+12);cloud(x+((t*.008+60+k*20)%140)-40,y+6)}));
  /* blinking cursor + staff, gentle idle lift */
  desks.forEach((d,i)=>{const m=team[i],lift=(Math.floor(t/650+i*1.7)%4===0)?1:0;
    if(Math.floor(t/500+i)%2)r(d.x+30,d.y-8,2,4,'#2d5a4d');
    sprite(d.x+32,d.y+25-lift,m.shirt,m.hair)});
}
