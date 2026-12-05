'use strict';
/* ---------- CITY: San Fran Jado ---------- */
let cityBg,cityMid,cityFg,cityBgNight,cityBgOver;
const BASE=288;
function glassTower(x,top,w,pal,sign,high=false){const h=BASE-top;
  r(x+5,top+5,w,h,'rgba(15,30,50,.2)');
  r(x,top,w,h,pal.wall);
  r(x+3,top+4,w-6,h-44,pal.glass);
  /* diagonal sun reflections */
  for(let yy=top+8;yy<BASE-44;yy+=3){const hx=x+5+((yy*5)%(w-18));r(hx,yy,Math.min(4,x+w-4-hx),1,pal.hi)}
  wins(x+3,top+4,w-6,h-44,{pad:2,cw:6,ch:5,gx:2,gy:5,glass:pal.pane,lit:pal.lit,litP:.1,seed:top});
  for(let xx=x+3+8;xx<x+w-4;xx+=10)r(xx,top+4,1,h-44,pal.mull);
  r(x,top,w,3,pal.cap);r(x,top,2,h,pal.edge);r(x+w-2,top,2,h,pal.edge);
  /* crown: two setbacks and an antenna */
  r(x+8,top-8,w-16,8,pal.wall);r(x+8,top-8,w-16,2,pal.cap);r(x+w/2-14,top-14,28,6,pal.wall);r(x+w/2-14,top-14,28,2,pal.cap);r(x+w/2,top-30,2,16,'#3a4349');r(x+w/2-1,top-32,4,3,pal.beacon);
  /* podium */
  r(x-3,BASE-40,w+6,40,pal.base);r(x-3,BASE-40,w+6,3,pal.cap);
  r(x+6,BASE-30,w-12,16,'#e7e0cc');r(x+6,BASE-30,w-12,2,pal.edge);if(high){r(x+4,BASE-62,w-8,15,'#2d363c');r(x+5,BASE-61,w-10,13,'#e7e0cc');txt(sign,x+w/2,BASE-58,'#4a4a42',1,'c')}else txt(sign,x+w/2,BASE-24,'#4a4a42',1,'c');
  r(x+w/2-7,BASE-12,14,12,'#2d363c');r(x+w/2-5,BASE-10,10,10,pal.pane);
}
function meiyaTier(x,y,w,h,seed){
  r(x,y,w,h,'#11171b');
  r(x,y,6,h,'#eef0ea');r(x+w-6,y,6,h,'#eef0ea');
  r(x+6,y,1,h,'#c9372f');r(x+w-7,y,1,h,'#c9372f');
  wins(x+8,y,w-16,h,{pad:2,cw:7,ch:5,gx:3,gy:5,glass:'#26363e',lit:'#f1d98e',litP:.08,seed});
  for(let yy=y+7;yy<y+h-3;yy+=10)r(x+7,yy,w-14,1,'#dfe3dc');
  r(x,y,w,2,'#f4f5f0');r(x,y+h-3,w,3,'#c9372f');
}
function meiyaTower(){
  const X=252,Wd=136,top=26;
  meiyaTier(290,top,60,34,2);meiyaTier(276,top+34,88,40,3);meiyaTier(258,top+74,124,130,5);
  /* flame mark + antenna */
  r(318,6,4,20,'#252c30');r(310,26,20,2,'#f4f5f0');
  r(303,32,34,3,'#c9372f');
  /* brand band */
  r(258,230,124,22,'#f4f5f0');r(258,230,124,2,'#c9372f');r(258,250,124,2,'#11171b');
  txt('MEIYA',320,236,'#c9372f',2,'c');
  /* podium and lobby */
  r(246,254,148,34,'#12181c');r(240,251,160,5,'#f4f5f0');r(240,256,160,2,'#c9372f');
  for(let xx=252;xx<388;xx+=17){r(xx,262,15,26,'#8cbfce');r(xx,262,15,9,'#f3dca0');r(xx+15,262,2,26,'#12181c')}
  r(304,262,32,26,'#12181c');r(306,264,13,24,'#a7d3df');r(321,264,13,24,'#a7d3df');r(317,274,2,5,'#c9372f');r(321,274,2,5,'#c9372f');
  r(300,258,40,3,'#c9372f');
}
function matchaCafe(){
  /* small matcha cafe, attached to the lower right of the HQ */
  r(398,244,84,5,'rgba(20,40,30,.2)');
  r(396,240,80,48,'#f3ecd6');r(396,238,80,4,'#33503a');
  r(400,243,72,13,'#2e4a35');r(400,243,72,1,'#4f7a52');txt('MATCHA CAFE',436,246,'#ecf4d6',1,'c');
  for(let xx=394;xx<478;xx+=8){r(xx,257,8,8,((xx-394)/8)%2?'#f7f1df':'#78a65a');r(xx,265,8,2,((xx-394)/8)%2?'#f7f1df':'#78a65a');r(xx+1,267,6,1,((xx-394)/8)%2?'#e6dfc8':'#5f8a46')}
  r(394,256,84,1,'#4f7a52');
  r(400,270,46,16,'#2c3b36');r(402,272,42,12,'#f6df9f');r(402,272,42,2,'#f1c978');
  r(402,281,42,3,'#a97b4f');r(406,276,4,5,'#e9f2d8');r(407,277,2,2,'#7fb069');r(418,276,4,5,'#e9f2d8');r(419,277,2,2,'#7fb069');r(430,276,4,5,'#e9f2d8');r(431,277,2,2,'#7fb069');
  r(452,270,16,18,'#3a4a44');r(454,272,12,16,'#ccdfc0');r(463,279,2,3,'#c9372f');
  r(470,270,5,18,'#a97b4f');
  /* sidewalk: A-frame board, plant, table */
  r(384,274,9,14,'#2e3a35');r(385,275,7,10,'#445b50');txt('M',388,277,'#e8f0d0',1,'c');
  r(480,282,8,6,'#a9633f');r(480,274,8,9,'#4f8b4a');r(483,271,3,5,'#6aa856');
  r(486,284,14,2,'#e4ddc6');r(492,286,2,8,'#4c4a42');r(484,292,18,2,'#2b2f31');
  r(505,278,2,10,'#33503a');
}
function farSkyline(){
  const hz=[[145,18,170],[165,22,150],[190,16,185],[214,12,195],[242,12,190],[394,20,160],[416,16,182],[432,22,150],[456,18,176],[478,24,140],[504,16,190],[524,20,160],[548,18,176],[568,26,150],[598,18,180],[616,24,158]];
  hz.forEach(([x,w,top])=>{r(x,top,w,256-top,'#a3b7c4');r(x,top,w,2,'#bccbd5');for(let yy=top+6;yy<250;yy+=7)for(let xx=x+3;xx+2<=x+w-3;xx+=5)if(hsh(xx,yy)<.3)r(xx,yy,2,3,'#c0d0da')});
  /* pyramid spire, a nod to the SF skyline */
  for(let i=0;i<=120;i++){const w=Math.max(2,Math.round(i*.34));r(232-(w>>1),84+i*1.4,w,2,i%2?'#b6c3cc':'#a9b8c3')}
  r(231,70,2,16,'#93a3af');
}
function cityHills(){
  r(0,196,170,34,'#78b2c6');for(let i=0;i<30;i++)r((i*37)%165,199+(i*11)%28,6,1,'#9ccbd9');
  for(let x=150;x<640;x++){const top=Math.round(206-14*Math.sin(x/70)-8*Math.sin(x/23+1));r(x,top,1,260-top,x<400?'#a8c7a2':'#9cc09a')}
  for(let x=150;x<640;x++){const top=Math.round(226-10*Math.sin(x/55+2)-4*Math.sin(x/17));r(x,top,1,262-top,'#86ad78')}
}
function bridge(){
  const red='#cf4a34',dark='#a8372a';
  r(0,178,150,3,red);r(0,181,150,1,dark);
  [34,104].forEach(x=>{r(x,112,4,70,red);r(x-2,128,8,2,red);r(x-2,150,8,2,red);r(x,112,1,70,'#e36a52')});
  for(let x=0;x<=34;x++)r(x,Math.round(178-(x/34)*64+Math.sin(x/34*Math.PI)*8),1,1,dark);
  for(let x=34;x<=104;x++){const u=(x-69)/35;r(x+2,Math.round(172-56*u*u),1,2,red)}
  for(let x=104;x<=150;x++)r(x,Math.round(114+((x-104)/46)*64-Math.sin((x-104)/46*Math.PI)*8),1,1,dark);
  for(let x=38;x<104;x+=6){const u=(x-69)/35;const y0=Math.round(172-56*u*u);r(x+2,y0+2,1,178-y0,'#b73f2e')}
  r(0,150,170,40,'rgba(255,240,225,.32)');
}
function houseRow(){
  const cols=[['#e8a7a0','#a55a58'],['#f1d58b','#b08b3d'],['#9fc7d9','#4f7f95'],['#c9b3d9','#7a5f91'],['#a8d3a2','#5b8f58'],['#f0b78a','#b4693b']];
  for(let i=0;i<8;i++){const x=546+i*12,slope=Math.round(236-(x-540)*.52),[wl,rf]=cols[i%6];
    r(x,slope-18,11,18,wl);r(x-1,slope-20,13,3,rf);r(x+2,slope-26,7,6,rf);r(x+4,slope-13,3,4,'#f6efd1');r(x+1,slope-9,3,5,'#7c6a58');r(x+7,slope-9,3,4,'#f6efd1');r(x,slope,11,260-slope,'#7da66f')}
  r(546,236,100,30,'#7da66f');
}
function buildCity(){
  cityBg=layer();cityMid=layer();cityFg=layer();
  withCtx(cityBg,()=>{
    vgrad(0,0,W,230,[[0,[88,158,214]],[.45,[160,208,235]],[.8,[252,228,190]],[1,[255,236,208]]]);
    disc(552,112,44,'rgba(255,236,190,.18)');disc(552,112,30,'rgba(255,236,190,.32)');disc(552,112,18,'#fff0c4');disc(552,112,14,'#ffe29a');
  });
  cityBgNight=layer();cityBgOver=layer();
  withCtx(cityBgNight,()=>{vgrad(0,0,W,230,[[0,[10,16,48]],[.55,[28,36,84]],[1,[74,66,110]]]);for(let i=0;i<90;i++)r((i*173)%W,(i*59)%150,1,1,i%5?'#cfd8f0':'#fff6d0');disc(552,96,20,'rgba(240,240,220,.10)');disc(552,96,13,'#f4f1dc');disc(547,92,3,'#d9d6c0');disc(558,101,2,'#d9d6c0')});
  withCtx(cityBgOver,()=>{vgrad(0,0,W,230,[[0,[112,126,142]],[.6,[160,170,182]],[1,[196,196,196]]])});
  withCtx(cityMid,()=>{
    bridge();
    cityHills();
    farSkyline();
    r(0,205,W,34,'rgba(255,240,225,.2)');
    houseRow();
    WIN_REC=CITY_CELLS;CITY_CELLS.length=0;
    /* outer towers */
    glassTower(20,176,76,{wall:'#31464b',glass:'#5b8c8a',pane:'#35595b',hi:'#86b9ae',mull:'#d9e4de',cap:'#e8efe9',edge:'#27383c',beacon:'#d94a3d',base:'#2a3a3d',lit:'#f4e2a4'},'FUTURE');
    glassTower(118,92,94,{wall:'#34505e',glass:'#4f87a3',pane:'#2e5b73',hi:'#8cc3d6',mull:'#e2ecee',cap:'#eef3f2',edge:'#2a4351',beacon:'#d94a3d',base:'#2b4250',lit:'#f6e6a8'},'CONVICTION');
    glassTower(452,80,88,{wall:'#4b4a63',glass:'#7a78a5',pane:'#4a4a76',hi:'#e3b98d',mull:'#ece7e2',cap:'#f1ece7',edge:'#3a3950',beacon:'#d94a3d',base:'#3b3a52',lit:'#f6e2a2'},'PERSONAL HQ',true);
    meiyaTower();
    WIN_REC=null;
    matchaCafe();
    /* ground */
    r(0,BASE,W,12,'#d9cfb6');for(let x=0;x<W;x+=20)r(x,BASE,1,12,'#c3b89d');r(0,BASE+12,W,2,'#b3a68a');
    r(0,302,W,42,'#5c6770');for(let i=0;i<260;i++)r((i*53)%W,303+(i*29)%40,2,1,i%3?'#56606a':'#67737c');
    r(0,303,W,10,'#5aa482');r(0,333,W,10,'#5aa482');r(0,313,W,1,'#e9e6cf');r(0,332,W,1,'#e9e6cf');
    for(let x=6;x<W;x+=26)r(x,323,14,2,'#ece4b5');
    [80,300,520].forEach(x=>{r(x,306,2,2,'#eef6ef');r(x+8,306,2,2,'#eef6ef');r(x+2,305,6,1,'#eef6ef')});
    [180,420].forEach(x=>{r(x,336,2,2,'#eef6ef');r(x+8,336,2,2,'#eef6ef');r(x+2,335,6,1,'#eef6ef')});
    r(0,343,W,2,'#b3a68a');r(0,345,W,15,'#d9cfb6');for(let x=0;x<W;x+=20)r(x,345,1,15,'#c3b89d');
  });
  withCtx(cityFg,()=>{
    tree2(104,300,46,'#5c9a58','#7dbb62');tree2(234,300,44,'#5c9a58','#7dbb62');tree2(532,300,46,'#e8a5b7','#f4c5d0');tree2(606,300,40,'#5c9a58','#7dbb62');
    lamp(246,300);lamp(398,300);lamp(560,300);
    r(14,352,40,8,'#6d8f5b');r(18,348,10,6,'#4f8b4a');r(30,347,12,7,'#6aa856');
    r(590,352,40,8,'#6d8f5b');r(596,348,12,6,'#4f8b4a');r(612,347,10,7,'#e8a5b7');
    r(330,352,3,8,'#c9372f');r(329,350,5,3,'#c9372f');
  });
}
function bird(x,y,f){c.fillStyle='#2d3b4a';const p=f?[[0,2],[1,1],[2,0],[3,1],[4,2]]:[[0,0],[1,1],[2,2],[3,1],[4,0]];p.forEach(([a,b])=>c.fillRect(Math.round(x+a),Math.round(y+b),1,1))}
function wheel(R,cx,cy,t){const k='#20262b';R(cx-2,cy-4,5,1,k);R(cx-3,cy-3,1,1,k);R(cx+3,cy-3,1,1,k);R(cx-4,cy-2,1,5,k);R(cx+4,cy-2,1,5,k);R(cx-3,cy+3,1,1,k);R(cx+3,cy+3,1,1,k);R(cx-2,cy+4,5,1,k);if(Math.floor(t/90)%2)R(cx-2,cy,5,1,'#b4bcc0');else R(cx,cy-2,1,5,'#b4bcc0')}
function cyclist(x,y,dir,t,jersey){const S=18,R=(dx,dy,w,h,cl)=>r(dir>0?x+dx:x+S-dx-w,y+dy,w,h,cl);
  R(1,16,17,1,'rgba(0,0,0,.2)');wheel(R,4,11,t);wheel(R,14,11,t);
  R(5,11,4,1,'#2b3a46');R(8,6,1,5,'#2b3a46');R(8,6,6,1,'#2b3a46');R(13,6,1,5,'#2b3a46');R(12,5,4,1,'#2b3a46');R(6,5,4,1,'#1c2226');
  const f=Math.floor(t/110)%2;
  R(8,3,4,4,jersey);R(11,4,3,1,'#e0b896');R(10,0,3,3,'#e0b896');R(10,0,3,1,'#c9372f');
  R(8,7,2,3,'#2f3a44');R(f?9:7,9,3,1,'#2f3a44');R(f?10:6,10,2,1,'#1c2226');
}
function carSprite(x,y,col,dir){const S=38,R=(dx,dy,w,h,cl)=>r(dir>0?x+dx:x+S-dx-w,y+dy,w,h,cl);
  R(1,13,36,2,'rgba(0,0,0,.2)');R(0,5,38,8,col);R(7,0,22,6,col);R(9,1,8,4,'#cfe6ea');R(19,1,8,4,'#a9ccd3');R(0,5,38,2,'rgba(255,255,255,.22)');
  R(33,6,4,3,'#f6e3a6');R(1,7,3,3,'#e0594a');R(5,10,8,5,'#20262b');R(25,10,8,5,'#20262b');R(8,12,2,2,'#b4bcc0');R(28,12,2,2,'#b4bcc0')}
function walker(x,y,dir,t,shirt){const f=Math.floor(t/160)%2;r(x+1,y,3,3,'#dcb592');r(x,y+3,5,5,shirt);r(x+(f?0:1),y+8,2,3,'#2f3a44');r(x+(f?3:2),y+8,2,3,'#2f3a44')}
function drawCity(t){
  c.drawImage(cityBg.canvas,0,0);
  if(WX.cloud>.01){c.globalAlpha=WX.cloud;c.drawImage(cityBgOver.canvas,0,0);c.globalAlpha=1}
  if(WX.night>.01){c.globalAlpha=WX.night;c.drawImage(cityBgNight.canvas,0,0);c.globalAlpha=1}
  /* the Personal HQ sign sits on the tower face, so it is drawn after the night windows */
  r(456,BASE-62,80,15,'#2d363c');r(457,BASE-61,78,13,'#e7e0cc');txt('PERSONAL HQ',496,BASE-58,'#4a4a42',1,'c');
  [[30,34,.004],[220,22,.003],[420,48,.0035],[560,28,.0045]].forEach(([x,y,s],i)=>cloud(((x+t*s*10)%760)-60,y));
  [[0,52,.034,11],[1,86,.026,17],[2,40,.04,23],[3,120,.02,31],[4,66,.03,41]].forEach(([i,y,s,ph])=>bird(((i*190+t*s)%760)-40,y+Math.sin(t/900+ph)*5,Math.floor(t/150+ph)%2));
  c.drawImage(cityMid.canvas,0,0);
  /* beacon + cafe steam */
  if(Math.floor(t/700)%2)r(317,2,6,4,'#ff5a4a');else r(318,3,4,2,'#9a2b24');
  const sy=Math.floor(t/260)%3;r(408+(sy%2),273-sy,1,2,'#ffffffaa');r(420-(sy%2),273-sy,1,2,'#ffffff88');
  /* street life */
  const wrap=(v,n)=>((v%n)+n)%n;
  carSprite(wrap(t*.03,760)-80,316,'#4d6f8a',1);carSprite(wrap(-t*.021+400,760)-80,316,'#c9503f',-1);
  cyclist(wrap(t*.018,700)-60,297,1,t,'#e8c13c');cyclist(wrap(-t*.014+300,700)-60,328,-1,t,'#c9372f');
  walker(wrap(t*.007+100,700)-30,290,1,t,'#8a5fb0');walker(wrap(-t*.006+500,700)-30,290,-1,t,'#3f8a6a');
  c.drawImage(cityFg.canvas,0,0);
  wxTint(.42,.28);
  const n=WX.night;
  if(n>.02){CITY_CELLS.forEach(([x,y,w,h])=>{if(hsh(x,y)<.5&&!(x+w>456&&x<536&&y+h>BASE-62&&y<BASE-47)){c.globalAlpha=n*.9;r(x,y,w,h,'#ffd987');c.globalAlpha=1}});
    [246,398,560].forEach(x=>glow(x-3,260,18,n));r(402,272,42,12,'rgba(255,230,160,'+(.55*n)+')');r(260,262,128,26,'rgba(255,225,160,'+(.3*n)+')')}
  if(WX.rain>.3)for(let i=0;i<10;i++){const slot=Math.floor(t/400)+i*7;r(Math.floor(hsh(slot,i)*W),306+Math.floor(hsh(i,slot)*34),3,1,'rgba(220,235,250,.5)')}
  wxRain(t);
}

