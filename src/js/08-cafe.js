'use strict';
/* ---------- MATCHA CAFE (inside). Decor only: nothing is for sale and nothing is connected. ---------- */
let cafeLayerCtx;const CAFE_FLAMES=[];
function cafeTable(x,y,flameSeed){r(x-16,y+22,32,4,'rgba(60,35,20,.18)');r(x-2,y+8,4,16,'#6b4a2c');r(x-16,y,32,9,'#b98a5c');r(x-16,y,32,2,'#d9b184');
  r(x+5,y-8,8,8,'#f2ead7');r(x+5,y-8,8,2,'rgba(255,255,255,.4)');r(x+7,y-5,4,4,'#c9372f');CAFE_FLAMES.push({x:x+8,y:y-12,s:flameSeed});
  r(x-12,y-4,6,4,'#f6efe0');r(x-11,y-3,4,2,'#7fb069')}
function cafeChair(x,y){r(x-7,y,14,3,'#8a6a49');r(x-7,y-12,3,12,'#6b4a2c');r(x+4,y-12,3,12,'#6b4a2c');r(x-5,y+3,2,12,'#6b4a2c');r(x+3,y+3,2,12,'#6b4a2c')}
function buildCafe(){
  cafeLayerCtx=layer();CAFE_FLAMES.length=0;
  withCtx(cafeLayerCtx,()=>{
    /* floor tiles and walls */
    for(let y=150;y<H;y+=20)for(let x=0;x<W;x+=20)r(x,y,20,20,((x+y)/20)%2?'#e9dfc7':'#d9ceb0');
    r(0,0,W,150,'#efe4c8');r(0,96,W,54,'#7fa863');r(0,96,W,3,'#9cc47c');for(let x=0;x<W;x+=40)r(x,102,1,46,'#6c9453');r(0,146,W,4,'#5f7f4a');
    r(0,0,8,H,'#5d4a3c');r(W-8,0,8,H,'#5d4a3c');
    /* big window with the street outside */
    r(36,14,172,84,'#8a7860');r(40,18,164,76,'#9dd0e8');vgrad(40,18,164,76,[[0,[120,180,226]],[1,[255,230,190]]]);
    for(let i=0;i<14;i++){const bx=42+i*11.5,bh=18+((i*7)%24);r(bx,94-bh,10,bh,i%3?'#7d97a8':'#6a8394');for(let yy=94-bh+3;yy<90;yy+=5)r(bx+2,yy,3,2,'#cfe0e8')}
    r(121,18,3,76,'#e8d9ae');r(40,54,164,3,'#e8d9ae');r(32,96,180,4,'#a59471');
    /* menu board, decor only */
    r(262,14,116,80,'#6b5848');r(265,17,110,74,'#27352f');
    txt('MATCHA',320,24,'#f4ecd8',2,'c');r(285,41,70,1,'#cfd8c0');
    ['LATTE','ICED','HOJICHA','TEA'].forEach((t,i)=>txt(t,320,48+i*10,i%2?'#e8c27a':'#f4ecd8',1,'c'));
    /* string lights */
    for(let x=10;x<W-10;x+=26){r(x,0,1,6+((x/26)%2?3:0),'#5a5a52');r(x-1,6+((x/26)%2?3:0),3,3,((x/26)%2?'#f6d98a':'#f2a9b8'))}
    /* shelf with tins and plant */
    r(410,40,100,4,'#8a6a49');[[416,'#7fb069'],[434,'#e8c27a'],[452,'#c9372f'],[470,'#f4ecd8'],[488,'#6d8fa8']].forEach(([x,c2])=>{r(x,26,12,14,c2);r(x,26,12,3,'rgba(255,255,255,.35)')});
    plant2(540,60);plant2(20,120);plant2(520,300);
    r(236,262,128,48,'#b9645a');r(240,266,120,40,'#c97a6e');for(let x=246;x<356;x+=10)r(x,284,5,2,'#e9c9a0');
    /* tables, chairs and two customers */
    [[110,230,2],[300,285,3],[505,245,4]].forEach(([x,y,s])=>{cafeChair(x-24,y+16);cafeChair(x+24,y+16);cafeTable(x,y,s)});
    sprite(88,198,'#b5676a','#4a2f25');sprite(512,214,'#6a8fb5','#2b2326');
    /* counter with the barista behind it */
    sprite(318,108,'#4f7a52','#2b2326');
    r(246,152,200,10,'#8a6a49');r(246,152,200,3,'#c49a62');r(250,162,192,44,'#6f9d52');r(250,162,192,4,'#86b369');for(let x=258;x<440;x+=24)r(x,170,16,28,'#5f8a46');
    r(262,140,18,12,'#2f3a3d');r(264,142,14,5,'#a4c5b5');            /* register */
    r(300,142,10,10,'#f6efe0');r(302,144,6,3,'#7fb069');r(354,144,6,8,'#8a6a49');r(355,138,1,8,'#c49a62');r(358,138,1,8,'#c49a62'); /* bowl and whisk */
    r(386,140,26,12,'#f2ead7');r(388,142,22,3,'#7fb069');r(388,146,22,3,'#e8c27a');tag('MATCHA CAFE',346,212,'#2e4a35','#ecf4d6');
    /* door */
    r(556,296,56,64,'#5b432e');r(560,300,48,60,'#8d6a46');r(564,304,18,22,'#a6c9cc');r(586,304,18,22,'#a6c9cc');r(582,332,3,6,'#e5c26b');r(550,350,68,10,'#b9423a');
    tag('BACK TO STREET',572,284);
  });
}
function drawCafe(t){
  c.drawImage(cafeLayerCtx.canvas,0,0);
  clipRect(40,18,164,76,()=>{if(WX.cloud<.9){cloud(40+((t*.012)%190)-30,40);cloud(40+((t*.008+90)%200)-40,28)}
    if(WX.cloud>.01){c.fillStyle='rgba(150,162,176,'+(.6*WX.cloud)+')';c.fillRect(40,18,164,76)}
    if(WX.night>.01){c.fillStyle='rgba(8,14,44,'+(.72*WX.night)+')';c.fillRect(40,18,164,76)}
    wxRain(t,40,18,164,76,.6)});
  /* barista idles and whisks */
  const k=Math.floor(t/260)%2;r(356+k,140,1,8,'#c49a62');
  CAFE_FLAMES.forEach(f=>flame(f,t));
  const s=Math.floor(t/300)%3;[[308,136],[400,136]].forEach(([x,y],i)=>r(x+((s+i)%2),y-s,1,2,'rgba(255,255,255,.6)'));
  wxTint(.28,.16);
  if(WX.night>.02){glow(320,60,90,.12*WX.night,'255,230,170');[[40,18]].forEach(([x,y])=>{c.globalAlpha=WX.night;for(let q=0;q<60;q++)r(x+Math.floor(hsh(q,3)*160),y+30+Math.floor(hsh(q,5)*40),1,2,'#ffd987');c.globalAlpha=1})}
}
