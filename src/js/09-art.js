'use strict';
/* ---------- SLIDE ART ENGINE: original illustrations + editorial layouts (1080 x 1920) ----------
   Everything is drawn in code, so there are no stock or AI images except the optional reference photo. */
const SITE='meiyacandlestudio.com';
const SERIF='Georgia,"Times New Roman",serif',SANS='"Helvetica Neue",Helvetica,Arial,sans-serif';
const PAL={
 cream:{bg:['#f6eedc','#efe3c8'],ink:'#1d201e',acc:'#c9372f',soft:'#8a8068'},
 plum:{bg:['#f6dde0','#ebc4cb'],ink:'#2b1a20',acc:'#8c2d4b',soft:'#8a5a66'},
 tea:{bg:['#e3ecd3','#cddcb8'],ink:'#1f2b1d',acc:'#3f6a3a',soft:'#5f7556'},
 jasmine:{bg:['#f8f4ea','#ece7d7'],ink:'#222522',acc:'#5f8a55',soft:'#7a7f70'},
 citrus:{bg:['#fcecb0','#f7d775'],ink:'#2b2210',acc:'#d2761f',soft:'#8a6f2a'},
 osman:{bg:['#f9dcb6','#f1bb82'],ink:'#2e1c0f',acc:'#b24a1b',soft:'#8a5a38'},
 ink:{bg:['#1c2024','#111416'],ink:'#f5f0e4',acc:'#e8493e',soft:'#a9a493'},
 sage:{bg:['#d3dfc9','#bccdae'],ink:'#1d2a1d',acc:'#2f5a38',soft:'#5d7358'},
 blush:{bg:['#f7e4de','#efd0c7'],ink:'#2b1d1b',acc:'#b24a3b',soft:'#8a6358'},
 night:{bg:['#263243','#18202c'],ink:'#f5f0e4',acc:'#f2c46d',soft:'#a9b3c4'}
};
/* ---- drawing helpers ---- */
function rr(g,x,y,w,h,r,fill,stroke,lw){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||3;g.stroke()}}
function ell(g,x,y,rx,ry,fill,rot=0){g.beginPath();g.ellipse(x,y,rx,ry,rot,0,Math.PI*2);g.fillStyle=fill;g.fill()}
function poly(g,pts,fill){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=fill;g.fill()}
function leaf(g,x,y,len,wid,ang,col,rib){g.save();g.translate(x,y);g.rotate(ang);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(len*.5,-wid,len,0);g.quadraticCurveTo(len*.5,wid,0,0);g.fillStyle=col;g.fill();if(rib){g.strokeStyle=rib;g.lineWidth=Math.max(2,wid*.08);g.beginPath();g.moveTo(len*.05,0);g.lineTo(len*.85,0);g.stroke()}g.restore()}
function blossom(g,x,y,r,ang,col,core){g.save();g.translate(x,y);g.rotate(ang);for(let i=0;i<5;i++){g.rotate(Math.PI*2/5);ell(g,0,-r*.62,r*.46,r*.58,col)}ell(g,0,0,r*.26,r*.26,core);for(let i=0;i<6;i++){g.rotate(Math.PI/3);ell(g,0,-r*.14,r*.04,r*.12,'rgba(0,0,0,.25)')}g.restore()}
function curve(g,pts,col,w){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i+=3)g.bezierCurveTo(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],pts[i+2][0],pts[i+2][1]);g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.stroke()}
function steam(g,x,y,h,col,n=3){g.strokeStyle=col;g.lineWidth=9;g.lineCap='round';for(let i=0;i<n;i++){const o=(i-1)*34;g.beginPath();g.moveTo(x+o,y);g.bezierCurveTo(x+o-26,y-h*.3,x+o+26,y-h*.6,x+o,y-h);g.stroke()}}
function shadow(g,x,y,w,a=.18){const gr=g.createRadialGradient(x,y,2,x,y,w);gr.addColorStop(0,'rgba(0,0,0,'+a+')');gr.addColorStop(1,'rgba(0,0,0,0)');g.save();g.translate(0,y);g.scale(1,.18);g.translate(0,-y);g.fillStyle=gr;g.beginPath();g.arc(x,y,w,0,Math.PI*2);g.fill();g.restore()}
function flameAt(g,x,y,s,bent=0){const gl=g.createRadialGradient(x,y-s*.4,2,x,y-s*.4,s*2.6);gl.addColorStop(0,'rgba(255,214,120,.55)');gl.addColorStop(1,'rgba(255,214,120,0)');g.fillStyle=gl;g.beginPath();g.arc(x,y-s*.4,s*2.6,0,Math.PI*2);g.fill();
  g.save();g.translate(x,y);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-s*.5,-s*.3,-s*.4+bent,-s*.9,bent,-s*1.5);g.bezierCurveTo(s*.5+bent,-s*.9,s*.5,-s*.3,0,0);const f=g.createLinearGradient(0,0,0,-s*1.5);f.addColorStop(0,'#ff9a3c');f.addColorStop(1,'#ffe27a');g.fillStyle=f;g.fill();g.beginPath();g.ellipse(bent*.3,-s*.35,s*.14,s*.3,0,0,Math.PI*2);g.fillStyle='#fff4c8';g.fill();g.restore()}
/* ---- objects ---- */
function jar(g,x,y,w,h,o={}){const wax=o.wax||'#f5eedd',lab=o.label||'#f3e8cf',acc=o.acc||'#c9372f';shadow(g,x,y+4,w*.7);
  rr(g,x-w/2,y-h,w,h,w*.09,'rgba(255,255,255,.55)','rgba(40,40,40,.28)',4);
  rr(g,x-w/2+10,y-h*.82,w-20,h*.82-10,w*.07,wax);ell(g,x,y-h*.82,w/2-10,h*.06,'#fffaf0');ell(g,x,y-h*.82,w/2-30,h*.035,'#efe2c4');
  g.fillStyle='#2b2623';g.fillRect(x-3,y-h*.82-h*.11,6,h*.11);
  if(o.lit!==false)flameAt(g,x,y-h*.82-h*.1,h*.12);
  if(o.label!==null){rr(g,x-w*.28,y-h*.66,w*.56,h*.46,6,lab,'rgba(60,40,30,.35)',2);ell(g,x,y-h*.5,w*.07,w*.07,acc);g.fillStyle='rgba(40,30,25,.6)';[[.13,.1],[.1,.15],[.12,.2]].forEach(([a,b])=>g.fillRect(x-w*a,y-h*.5+w*b+4,w*a*2,3))}
  rr(g,x-w/2+16,y-h+14,w*.08,h*.7,10,'rgba(255,255,255,.35)')}
function cup(g,x,y,s,tea='#9bb26e',body='#f7f3ea',stm=true){shadow(g,x,y+8,170*s,.2);ell(g,x,y,150*s,26*s,'#e8e1d2');ell(g,x,y-4*s,130*s,20*s,'#fbf8f0');
  g.beginPath();g.moveTo(x-105*s,y-150*s);g.bezierCurveTo(x-105*s,y-20*s,x-60*s,y-6*s,x,y-6*s);g.bezierCurveTo(x+60*s,y-6*s,x+105*s,y-20*s,x+105*s,y-150*s);g.closePath();g.fillStyle=body;g.fill();
  g.strokeStyle=body;g.lineWidth=26*s;g.beginPath();g.arc(x+118*s,y-95*s,34*s,-1.2,1.5);g.stroke();
  ell(g,x,y-150*s,105*s,24*s,'#e9e2d3');ell(g,x,y-148*s,92*s,17*s,tea);ell(g,x-22*s,y-152*s,34*s,5*s,'rgba(255,255,255,.35)');
  g.fillStyle='rgba(180,60,50,.55)';g.fillRect(x-100*s,y-90*s,200*s,5*s);
  if(stm)steam(g,x,y-190*s,150*s,'rgba(255,255,255,.7)')}
function books(g,x,y,s,cols){cols=cols||['#a33d36','#2f4a52','#d9a441'];shadow(g,x,y+6,230*s);
  [[0,380,74,0],[ -8,340,64,-.012],[10,300,68,.015]].forEach(([dx,w,h,rot],i)=>{const yy=y-[0,74,138][i]*s;g.save();g.translate(x+dx*s,yy);g.rotate(rot);rr(g,-w*s/2,-h*s,w*s,h*s,8*s,cols[i]);rr(g,-w*s/2+12*s,-h*s+8*s,w*s-24*s,h*s-16*s,4*s,'#f5eddc');g.fillStyle='rgba(0,0,0,.12)';g.fillRect(-w*s/2+12*s,-h*s/2,w*s-24*s,3*s);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-w*s/2+4*s,-h*s+10*s,5*s,h*s-20*s);g.restore()})}
function pot(g,x,y,s,leafc='#3f7a49'){shadow(g,x,y+4,120*s);for(let i=0;i<8;i++){const a=-Math.PI/2+(i-3.5)*.34;leaf(g,x,y-120*s,170*s,34*s,a,i%2?leafc:'#5c9a58','rgba(255,255,255,.2)')}poly(g,[[x-70*s,y-120*s],[x+70*s,y-120*s],[x+54*s,y],[x-54*s,y]],'#b9683f');rr(g,x-78*s,y-140*s,156*s,28*s,8*s,'#cf7d4d')}
function artLamp(g,x,y,s){const gl=g.createRadialGradient(x,y-250*s,10,x,y-250*s,420*s);gl.addColorStop(0,'rgba(255,214,130,.55)');gl.addColorStop(1,'rgba(255,214,130,0)');g.fillStyle=gl;g.beginPath();g.arc(x,y-250*s,420*s,0,Math.PI*2);g.fill();
  shadow(g,x,y+4,110*s);rr(g,x-8*s,y-260*s,16*s,260*s,6*s,'#3a3330');ell(g,x,y,80*s,14*s,'#3a3330');poly(g,[[x-80*s,y-250*s],[x+80*s,y-250*s],[x+120*s,y-390*s],[x-120*s,y-390*s]],'#f4c875');poly(g,[[x-30*s,y-250*s],[x+30*s,y-250*s],[x+44*s,y-390*s],[x-44*s,y-390*s]],'rgba(255,255,255,.35)')}
function gift(g,x,y,s,col='#c9372f',rib='#f6eedc'){shadow(g,x,y+4,150*s);rr(g,x-120*s,y-170*s,240*s,170*s,10*s,col);rr(g,x-132*s,y-210*s,264*s,52*s,10*s,col);g.fillStyle=rib;g.fillRect(x-16*s,y-210*s,32*s,210*s);
  ell(g,x-38*s,y-236*s,40*s,24*s,rib,-.5);ell(g,x+38*s,y-236*s,40*s,24*s,rib,.5);ell(g,x,y-232*s,14*s,14*s,rib);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x+40*s,y-160*s,80*s,160*s)}
function plum(g,x0,y0,x1,y1,s=1){curve(g,[[x0,y0],[x0+(x1-x0)*.3,y0-60*s],[x0+(x1-x0)*.6,y1+120*s],[x1,y1]],'#4a2c2a',16*s);curve(g,[[x0+(x1-x0)*.45,y0-(y0-y1)*.5],[x0+(x1-x0)*.55,y0-(y0-y1)*.62],[x0+(x1-x0)*.7,y0-(y0-y1)*.7],[x0+(x1-x0)*.8,y0-(y0-y1)*.95]],'#4a2c2a',9*s);
  [[.25,.12,34],[.42,.34,40],[.58,.52,44],[.72,.78,38],[.92,.98,34],[.5,.8,30],[.8,.55,30]].forEach(([a,b,r],i)=>blossom(g,x0+(x1-x0)*a,y0-(y0-y1)*b-(i%2?10:-30)*s,r*s,i,i%3?'#f6c3cf':'#fbe1e7','#e8a23b'));
  [[.35,.2],[.65,.6],[.88,.85]].forEach(([a,b])=>ell(g,x0+(x1-x0)*a,y0-(y0-y1)*b,10*s,13*s,'#c7566f'))}
function teaLeaves(g,x,y,s,n=7,ang0=0){for(let i=0;i<n;i++){const a=ang0+i*(Math.PI*2/n);leaf(g,x,y,120*s,26*s,a,i%2?'#6f9a52':'#8cb06a','rgba(255,255,255,.35)')}}
function citrus(g,x,y,r,rind,pulp,segs=9){ell(g,x,y,r,r,rind);ell(g,x,y,r*.9,r*.9,'#fbf3d0');ell(g,x,y,r*.82,r*.82,pulp);g.strokeStyle='#fbf3d0';g.lineWidth=r*.05;for(let i=0;i<segs;i++){const a=i*Math.PI*2/segs;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r*.82,y+Math.sin(a)*r*.82);g.stroke()}ell(g,x,y,r*.09,r*.09,'#fbf3d0')}
function jasminef(g,x,y,r,ang){g.save();g.translate(x,y);g.rotate(ang);for(let i=0;i<6;i++){g.rotate(Math.PI/3);ell(g,0,-r*.6,r*.22,r*.62,'#ffffff')}ell(g,0,0,r*.2,r*.2,'#f1dca0');g.restore();g.save();g.translate(x,y);g.rotate(ang);for(let i=0;i<6;i++){g.rotate(Math.PI/3);ell(g,0,-r*.62,r*.05,r*.4,'rgba(120,140,100,.22)')}g.restore()}
function osman(g,x,y,s,ang){g.save();g.translate(x,y);g.rotate(ang);g.strokeStyle='#6b4a2c';g.lineWidth=7*s;g.beginPath();g.moveTo(0,0);g.lineTo(0,-120*s);g.stroke();for(let i=0;i<9;i++){const px=((i*37)%50-25)*s*.4,py=-(i*14+6)*s;for(let k=0;k<4;k++){g.save();g.translate(px,py);g.rotate(k*Math.PI/2);ell(g,0,-7*s,5*s,8*s,i%2?'#f0a24a':'#f7b865');g.restore()}ell(g,px,py,3*s,3*s,'#c9631f')}g.restore()}
function windLines(g,x,y,s,col){g.strokeStyle=col;g.lineWidth=8*s;g.lineCap='round';[[0,0],[40,50],[-20,100]].forEach(([dx,dy])=>{g.beginPath();g.moveTo(x+dx*s,y+dy*s);g.bezierCurveTo(x+dx*s+70*s,y+dy*s-20*s,x+dx*s+130*s,y+dy*s+20*s,x+dx*s+200*s,y+dy*s)});g.stroke()}
function scissors(g,x,y,s,col='#2b2f33'){g.save();g.translate(x,y);g.rotate(-.5);g.strokeStyle=col;g.lineWidth=14*s;g.lineCap='round';g.beginPath();g.arc(-52*s,70*s,40*s,0,Math.PI*2);g.stroke();g.beginPath();g.arc(52*s,70*s,40*s,0,Math.PI*2);g.stroke();g.lineWidth=16*s;g.beginPath();g.moveTo(-40*s,40*s);g.lineTo(80*s,-240*s);g.stroke();g.beginPath();g.moveTo(40*s,40*s);g.lineTo(-80*s,-240*s);g.stroke();ell(g,0,-4*s,12*s,12*s,'#c9372f');g.restore()}
/* jar cross-section: even melt pool vs tunnel */
function section(g,x,y,w,h,mode){rr(g,x-w/2,y-h,w,h,28,'rgba(255,255,255,.5)','#2b2623',6);
  const top=y-h*.78;rr(g,x-w/2+12,top,w-24,h*.78-12,18,'#f2e7cc');
  if(mode==='even'){rr(g,x-w/2+12,top,w-24,h*.2,12,'#f9d98a');g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x-w/2+30,top+10,w-60,8)}
  else{rr(g,x-w*.12,top,w*.24,h*.55,12,'#f9d98a');g.fillStyle='#f2e7cc'}
  g.fillStyle='#2b2623';g.fillRect(x-3,top-h*.12,6,h*.14);flameAt(g,x,top-h*.12,h*.1,mode==='draft'?30:0);
  g.strokeStyle='#c9372f';g.lineWidth=7;g.setLineDash([16,12]);g.beginPath();g.moveTo(x-w/2+12,top+h*.22);g.lineTo(x+w/2-12,top+h*.22);g.stroke();g.setLineDash([])}
/* ---- scenes: background + art (art area is y 760-1560) ---- */
function bg(g,p){const gr=g.createLinearGradient(0,0,0,1920);gr.addColorStop(0,p.bg[0]);gr.addColorStop(1,p.bg[1]);g.fillStyle=gr;g.fillRect(0,0,1080,1920)}
function grain(g,dark){g.fillStyle=dark?'rgba(255,255,255,.035)':'rgba(60,40,20,.045)';for(let k=0;k<1400;k++)g.fillRect(hsh(k,11)*1080,hsh(k,13)*1920,2,2)}
const SCENES={
 tea:g=>{teaLeaves(g,230,1380,1.2,6,.3);teaLeaves(g,880,1250,1,5,1);cup(g,560,1500,2.1);leaf(g,860,1490,150,34,-.4,'#6f9a52','rgba(255,255,255,.3)')},
 plum:g=>{plum(g,70,1580,1010,820,1.5);cup(g,780,1560,1.2,'#9bb26e','#fbf8f0',false)},
 jasmine:g=>{curve(g,[[60,1500],[300,1300],[500,1560],[1020,1100]],'#5f8a55',12);[[200,1390,70,.2],[430,1450,80,1],[640,1380,66,.5],[860,1210,76,.9],[960,1120,56,0],[340,1330,54,.7]].forEach(([x,y,r,a])=>jasminef(g,x,y,r,a));[[260,1420],[520,1500],[760,1330]].forEach(([x,y])=>leaf(g,x,y,120,30,-.6,'#6f9a52','rgba(255,255,255,.35)'));cup(g,540,1560,1.5,'#d8d29a')},
 citrus:g=>{[[270,1270,170,'#f0c23a','#f6d75a'],[740,1160,210,'#e8892b','#f4a346'],[560,1510,130,'#f0c23a','#f6d75a']].forEach(([x,y,r,a,b])=>{shadow(g,x,y+r,r*.9,.15);citrus(g,x,y,r,a,b)});leaf(g,820,1420,200,46,-.7,'#4f8a45','rgba(255,255,255,.3)');leaf(g,130,1450,180,40,-.2,'#5c9a52','rgba(255,255,255,.3)')},
 osman:g=>{osman(g,260,1560,3,-.2);osman(g,780,1500,2.6,.35);[[520,1330,150],[420,1480,110]].forEach(([x,y,r])=>{shadow(g,x,y+r,r*.9,.15);citrus(g,x,y,r,'#e8892b','#f4a346',10)});leaf(g,560,1470,170,40,-.9,'#4f8a45')},
 gift:g=>{books(g,300,1540,1.25);jar(g,300,1284,160,180,{lit:false});gift(g,780,1540,1.35,'#c9372f');cup(g,590,1566,.8,'#9bb26e','#fbf8f0',false)},
 books:g=>{books(g,540,1560,2.1,['#a33d36','#2f4a52','#d9a441']);pot(g,880,1200,.9)},
 room:g=>{rr(g,100,1160,880,26,8,'#8a6a49');pot(g,230,1160,.8);books(g,520,1160,.95);jar(g,770,1160,150,150,{});artLamp(g,930,1560,.9);rr(g,100,1500,880,22,8,'#8a6a49');cup(g,300,1500,.8);jar(g,640,1500,130,120,{lit:false,label:null})},
 lamp:g=>{artLamp(g,540,1600,1.6)},
 tunnel:g=>{section(g,540,1560,520,640,'tunnel')},
 even:g=>{section(g,540,1560,520,640,'even')},
 wick:g=>{scissors(g,500,1460,1.5);rr(g,640,1260,12,260,6,'#2b2623');ell(g,646,1262,26,12,'rgba(40,30,25,.35)');jar(g,830,1560,230,260,{lit:false})},
 draft:g=>{windLines(g,90,1180,1.6,'rgba(70,90,110,.55)');section(g,720,1560,420,520,'draft')},
 safe:g=>{rr(g,150,1500,780,34,12,'#8a6a49');jar(g,540,1500,230,260,{});g.strokeStyle='#c9372f';g.lineWidth=7;g.setLineDash([22,16]);g.beginPath();g.arc(540,1380,330,Math.PI*1.02,Math.PI*1.98);g.stroke();g.setLineDash([])},
 shelf:g=>{rr(g,90,1180,900,26,8,'#8a6a49');jar(g,260,1180,150,170,{});books(g,600,1180,.9);pot(g,870,1180,.7)},
 night:g=>{jar(g,540,1560,360,420,{});for(let i=0;i<40;i++)ell(g,hsh(i,3)*1080,780+hsh(i,5)*400,3,3,'rgba(255,244,200,.5)')},
 end:g=>{jar(g,540,1290,300,340,{})},
 none:(g,p)=>{g.globalAlpha=.1;ell(g,900,1470,360,360,p.acc);g.globalAlpha=.07;ell(g,900,1470,250,250,p.acc);g.globalAlpha=.05;ell(g,900,1470,150,150,p.acc);g.globalAlpha=1}
};
const SCENE_PAL={tea:'tea',plum:'plum',jasmine:'jasmine',citrus:'citrus',osman:'osman',gift:'cream',books:'sage',room:'blush',lamp:'night',tunnel:'cream',even:'cream',wick:'sage',draft:'blush',safe:'cream',shelf:'sage',night:'night',end:'cream',none:'cream'};
const CROPS={full:[166,0,789,1403],candle:[60,0,789,1403],books:[150,407,560,996],plant:[420,200,560,996],matcha:[561,407,560,996]};
function wrapLines(g,text,maxW){const out=[];String(text).split('\n').forEach(par=>{let line='';par.split(' ').forEach(w=>{const t=line?line+' '+w:w;if(g.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t});out.push(line)});return out}
function spaced(g,on,px){if('letterSpacing' in g)g.letterSpacing=on?px+'px':'0px'}
/* text block, left aligned inside the TikTok safe area (x 100-900, y 220-1500) */
function textBlock(g,s,p,top=300){let y=top;g.textAlign='left';
  g.fillStyle=p.soft;g.font='700 30px '+SANS;spaced(g,1,6);g.fillText('MEIYA CANDLE STUDIO',100,150);spaced(g,0);
  if(s.k){g.fillStyle=p.acc;g.font='700 36px '+SANS;spaced(g,1,8);g.fillText(String(s.k).toUpperCase(),100,y);spaced(g,0);y+=34;g.fillRect(100,y,90,6);y+=62}
  g.fillStyle=p.ink;const len=s.t.length,size=len>70?66:len>46?76:len>26?88:104;g.font='700 '+size+'px '+SERIF;
  wrapLines(g,s.t,820).forEach(l=>{y+=size*1.14;g.fillText(l,100,y)});
  if(s.s){g.fillStyle=p.soft;g.font='400 42px '+SANS;y+=26;wrapLines(g,s.s,800).forEach(l=>{y+=56;g.fillText(l,100,y)})}
  return y}
function ctaBar(g,p){g.textAlign='left';g.fillStyle=p.acc;rr(g,100,1380,520,92,46,p.acc);g.fillStyle='#fff';g.font='700 36px '+SANS;g.fillText(SITE,140,1440)}
/* ---- generated-image slides: a background picture (made by ChatGPT) with the Meiya text on top ---- */
const BG=new Map();
/* Brand serif (Cormorant Garamond, OFL) for photo slides; falls back to Georgia if the file cannot load. */
const BRAND_SERIF='"Cormorant Garamond",Georgia,"Times New Roman",serif';
const brandFont=(()=>{try{const base=location.pathname.includes('/src/')?'assets/fonts/':'src/assets/fonts/',ff=new FontFace('Cormorant Garamond','url('+base+'CormorantGaramond.woff2)',{weight:'300 700'});document.fonts.add(ff);return ff.load().then(()=>{window.dispatchEvent(new Event('meiya-bg'));return true}).catch(()=>false)}catch{return Promise.resolve(false)}})();
/* A real product photograph with quiet editorial text: small spaced label, a thin rule, one serif line. Text stays inside TikTok's safe area. */
const NATIVE_SANS='"Proxima Nova","Helvetica Neue",Arial,sans-serif';
/* TikTok's own font (TikTok Sans, SIL OFL, bundled in assets/fonts) for creator-post words, drawn the way TikTok's text tool does:
   centred, semibold, one block in the upper part of the frame. On a light photo TikTok's "background" style (black words in a
   white rounded box per line) keeps them readable; on a dark photo plain white words with a soft shadow. */
const TT_SANS='"TikTok Sans","Helvetica Neue",Arial,sans-serif';
const ttFont=(()=>{try{const base=location.pathname.includes('/src/')?'assets/fonts/':'src/assets/fonts/',ff=new FontFace('TikTok Sans','url('+base+'TikTokSans.woff2)',{weight:'300 900'});document.fonts.add(ff);return ff.load().then(()=>{window.dispatchEvent(new Event('meiya-bg'));return true}).catch(()=>false)}catch{return Promise.resolve(false)}})();
function ttBright(g,x,y,w,h){try{const m=g.getTransform(),d=g.getImageData(Math.round(m.a*x+m.e),Math.round(m.d*y+m.f),Math.max(1,Math.round(m.a*w)),Math.max(1,Math.round(m.d*h))).data;let sum=0,n=0;for(let i=0;i<d.length;i+=16){sum+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];n++}return n?sum/n:255}catch{return 255}}
function ttText(g,s){const lines=[s.t,s.s].filter(Boolean).map(String);if(!lines.length)return;
  const size=58,lh=size*1.3;g.save();g.font='600 '+size+'px '+TT_SANS;g.textAlign='center';g.textBaseline='middle';
  const wrapped=lines.flatMap(l=>wrapLines(g,l,940)),blockH=wrapped.length*lh,top=s.textTop||200;  /* just below TikTok's top bar */
  const style=s.textStyle||(ttBright(g,140,top-20,800,blockH+40)>150?'box':'plain');
  wrapped.forEach((l,i)=>{const y=top+lh*i+lh/2,w=g.measureText(l).width;
    if(style==='box'){g.fillStyle='#ffffff';rr(g,540-w/2-22,y-lh/2+4,w+44,lh-4,14,'#ffffff');g.fillStyle='#161823';g.fillText(l,540,y+2)}
    else{g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=8;g.shadowOffsetY=2;g.fillStyle='#ffffff';g.fillText(l,540,y+2);g.shadowBlur=0;g.shadowOffsetY=0}});
  g.restore()}
/* A plain notes-style slide for list items without a photo: warm paper, dark text, nothing else. */
function renderNoteSlide(g,s){g.fillStyle='#FBF8F1';g.fillRect(0,0,1080,1920);
  g.textAlign='left';g.fillStyle='#1d1d1f';const t=String(s.t||''),size=t.length>48?66:t.length>26?78:92;g.font='600 '+size+'px '+NATIVE_SANS;let y=600;
  wrapLines(g,t,860).forEach(l=>{y+=size*1.2;g.fillText(l,110,y)});
  if(s.s){g.font='400 48px '+NATIVE_SANS;g.fillStyle='#6e6e73';y+=30;wrapLines(g,s.s,840).forEach(l=>{y+=62;g.fillText(l,112,y)})}}
function renderPhotoSlide(g,s,img){
  if(img&&s.layout==='detail'){ /* close-up of the label; words stay at the top, away from the label's own print */
    const z=Math.min(3,Math.max(1.2,s.zoom||1.8)),[fx,fy]=s.focus||[.5,.62],sc=Math.max(1080/img.naturalWidth,1920/img.naturalHeight)*z,w=img.naturalWidth*sc,h=img.naturalHeight*sc;
    const x=Math.min(0,Math.max(1080-w,540-fx*w)),y=Math.min(0,Math.max(1920-h,1150-fy*h));g.drawImage(img,x,y,w,h);if(s.voice==='creator'){if(s.textMode!=='app')ttText(g,s);return}
    const gr=g.createLinearGradient(0,0,0,900);gr.addColorStop(0,'rgba(8,10,9,.66)');gr.addColorStop(1,'rgba(8,10,9,0)');g.fillStyle=gr;g.fillRect(0,0,1080,900);img=null;s={...s,_drawn:true}}
  if(img){ /* framing: zoom (1–3) and focus [x,y] (0–1, the point of the photo to centre, e.g. the candle) */
    const z=Math.min(3,Math.max(1,s.zoom||1)),[fx,fy]=s.focus||[.5,.5],sc=Math.max(1080/img.naturalWidth,1920/img.naturalHeight)*z,w=img.naturalWidth*sc,h=img.naturalHeight*sc;
    g.drawImage(img,Math.min(0,Math.max(1080-w,540-fx*w)),Math.min(0,Math.max(1920-h,960-fy*h)),w,h);
    if(s.voice==='creator'){if(s.textMode!=='app')ttText(g,s);return} /* TikTok-font words, or clean when the owner types them in TikTok */
    const gr=g.createLinearGradient(0,0,0,1000);gr.addColorStop(0,'rgba(8,10,9,.62)');gr.addColorStop(.55,'rgba(8,10,9,.34)');gr.addColorStop(1,'rgba(8,10,9,0)');g.fillStyle=gr;g.fillRect(0,0,1080,1000);
    if(s.cta){const b=g.createLinearGradient(0,1920,0,1250);b.addColorStop(0,'rgba(8,10,9,.5)');b.addColorStop(1,'rgba(8,10,9,0)');g.fillStyle=b;g.fillRect(0,1250,1080,670)}}
  else if(!s._drawn){g.fillStyle='#F2F2EF';g.fillRect(0,0,1080,1920);g.strokeStyle='rgba(17,17,17,.3)';g.lineWidth=2;g.strokeRect(60,60,960,1800);g.textAlign='center';g.fillStyle='rgba(17,17,17,.55)';g.font='600 34px '+BRAND_SERIF;spaced(g,1,8);g.fillText(s.layout==='scene'?'SCENE PICTURE COMING':location.protocol==='file:'?'PRODUCT PHOTOGRAPH':'PHOTOGRAPH LOADING',540,1010);if(s.layout==='scene'){g.font='400 30px '+BRAND_SERIF;spaced(g,0);wrapLines(g,String(s.scene||''),760).slice(0,4).forEach((l,i)=>g.fillText(l,540,1070+i*42))}spaced(g,0)}
  if(s.voice==='creator'&&s._drawn)return;
  const lit=img||s._drawn,ink=lit?'#fff':'#111';g.textAlign='left';g.fillStyle=ink;if(lit){g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=18}
  let y=268;
  if(s.k){g.font='600 30px '+BRAND_SERIF;spaced(g,1,9);g.globalAlpha=.92;g.fillText(String(s.k).toUpperCase(),96,y);spaced(g,0);g.globalAlpha=1;y+=34;g.shadowBlur=0;g.fillRect(98,y,72,2);if(lit)g.shadowBlur=18;y+=26}
  const len=String(s.t||'').length,size=len>52?70:len>30?86:104;g.font='500 '+size+'px '+BRAND_SERIF;
  /* balanced lines: no single orphan word on the last line */
  let lines=/ · /.test(String(s.t||''))?(()=>{const parts=String(s.t).split(' · '),out=[];let cur='';for(const p of parts){const next=cur?cur+' · '+p:p;if(cur&&g.measureText(next).width>870){out.push(cur+' ·');cur=p}else cur=next}out.push(cur);return out})():wrapLines(g,s.t||'',870);for(let w=820;w>=520&&!/ · /.test(String(s.t||''))&&lines.length>1&&(lines[lines.length-1].trim().split(/\s+/).length<2||g.measureText(lines[lines.length-1]).width<g.measureText(lines[0]).width*.45);w-=40){const t=wrapLines(g,s.t||'',w);if(t.length===lines.length)lines=t}
  lines.forEach(l=>{y+=size*1.1;g.fillText(l,94,y)});
  if(s.s){const price=/^\$\d/.test(String(s.s));g.font=price?'500 76px '+BRAND_SERIF:'italic 400 46px '+BRAND_SERIF;y+=price?40:26;wrapLines(g,s.s,840).forEach(l=>{y+=price?84:58;g.fillText(l,96,y)})}
  if(s.cta&&!String(s.t||'').toLowerCase().includes(SITE)){g.font='600 30px '+BRAND_SERIF;spaced(g,1,9);y+=64;g.fillText(SITE.toUpperCase(),96,y);spaced(g,0)}
  g.shadowBlur=0}
function bgImage(url){let e=BG.get(url);if(!e){if(location.protocol==='file:'&&url.startsWith('/')){e={img:null,state:'missing'};BG.set(url,e);return e}e={img:new Image(),state:'loading'};e.img.onload=()=>{e.state='ok';window.dispatchEvent(new Event('meiya-bg'))};e.img.onerror=()=>{e.state='missing'};e.img.src=url;BG.set(url,e)}return e}
function renderBgSlide(g,s,img){const low=s.pos==='low';
  if(img){ /* framing: zoom (1–3) and focus [x,y] (0–1, the point of the photo to centre, e.g. the candle) */
    const z=Math.min(3,Math.max(1,s.zoom||1)),[fx,fy]=s.focus||[.5,.5],sc=Math.max(1080/img.naturalWidth,1920/img.naturalHeight)*z,w=img.naturalWidth*sc,h=img.naturalHeight*sc;
    g.drawImage(img,Math.min(0,Math.max(1080-w,540-fx*w)),Math.min(0,Math.max(1920-h,960-fy*h)),w,h);
    if(s.voice==='creator'){if(s.textMode!=='app')ttText(g,s);return} /* TikTok-font words, or clean when the owner types them in TikTok */
    const gr=low?g.createLinearGradient(0,1560,0,820):g.createLinearGradient(0,0,0,980);gr.addColorStop(0,'rgba(12,14,12,'+(low?.66:.58)+')');gr.addColorStop(1,'rgba(12,14,12,0)');g.fillStyle=gr;if(low)g.fillRect(0,820,1080,740);else g.fillRect(0,0,1080,980)}
  else{const gr=g.createLinearGradient(0,0,0,1920);gr.addColorStop(0,'#e7dfce');gr.addColorStop(1,'#cfc3ab');g.fillStyle=gr;g.fillRect(0,0,1080,1920);g.strokeStyle='rgba(60,45,30,.28)';g.lineWidth=4;g.setLineDash([26,18]);g.strokeRect(70,70,940,1780);g.setLineDash([]);
    g.textAlign='center';g.fillStyle='rgba(60,45,30,.55)';g.font='700 38px '+SANS;spaced(g,1,6);g.fillText('IMAGE PENDING',540,1000);spaced(g,0);g.font='400 32px '+SANS;g.fillText('ChatGPT makes this picture from the brief',540,1052)}
  const ink=img?'#fff':'#2b2418';g.textAlign='left';if(img){g.shadowColor='rgba(0,0,0,.42)';g.shadowBlur=22}
  let y=low?1120:290;
  if(s.k){g.fillStyle=img?'#f6d9a8':'#8c2d1f';g.font='700 34px '+SANS;spaced(g,1,8);g.fillText(String(s.k).toUpperCase(),100,y);spaced(g,0);y+=46}
  g.fillStyle=ink;const len=s.t.length,size=len>40?72:len>26?84:98;g.font='700 '+size+'px '+SERIF;wrapLines(g,s.t,840).forEach(l=>{y+=size*1.13;g.fillText(l,100,y)});
  if(s.s){g.font='400 44px '+SANS;y+=24;wrapLines(g,s.s,800).forEach(l=>{y+=58;g.fillText(l,100,y)})}
  g.shadowBlur=0;
  if(s.cta){rr(g,100,1388,560,92,46,'rgba(255,255,255,.94)');g.fillStyle='#1d201e';g.font='700 38px '+SANS;g.fillText(SITE,140,1448)}}
function renderSlide(g,s,cw,ch){
  g.save();g.scale(cw/1080,ch/1920);g.clearRect(0,0,1080,1920);
  if(s.layout==='note')renderNoteSlide(g,s);
  else if(s.photo||s.layout==='scene'){const e=bgImage(s.bgUrl);renderPhotoSlide(g,s,e.state==='ok'?e.img:null)}
  else if(s.bgUrl!==undefined){const e=bgImage(s.bgUrl);renderBgSlide(g,s,e.state==='ok'?e.img:null)}
  else if(s.crop){ /* reference photo slide (AI-generated image: label posts as AI-generated) */
    const [sx,sy,sw,sh]=CROPS[s.crop]||CROPS.full;
    if(photo.complete&&photo.naturalWidth)g.drawImage(photo,sx,sy,sw,sh,0,0,1080,1920);else{g.fillStyle='#d9d4c8';g.fillRect(0,0,1080,1920)}
    const low=s.crop==='books',gr=low?g.createLinearGradient(0,1750,0,800):g.createLinearGradient(0,0,0,1000);gr.addColorStop(0,'rgba(10,14,12,'+(low?.74:.6)+')');gr.addColorStop(1,'rgba(10,14,12,0)');g.fillStyle=gr;if(low)g.fillRect(0,800,1080,1120);else g.fillRect(0,0,1080,1000);
    g.textAlign='left';g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=20;g.fillStyle='#fff';
    let y=low?1190:300;if(s.k){g.font='700 34px '+SANS;spaced(g,1,8);g.fillText(String(s.k).toUpperCase(),100,y);spaced(g,0);y+=40}
    const size=s.t.length>40?72:90;g.font='700 '+size+'px '+SERIF;wrapLines(g,s.t,840).forEach(l=>{y+=size*1.14;g.fillText(l,100,y)});
    if(s.s){g.font='400 42px '+SANS;y+=22;wrapLines(g,s.s,800).forEach(l=>{y+=56;g.fillText(l,100,y)})}
    if(s.cta){g.shadowBlur=14;g.font='700 38px '+SANS;g.fillText(SITE,100,1440)}
  }else{
    const sc=s.art||'none',p=PAL[s.pal||SCENE_PAL[sc]||'cream'];bg(g,p);
    if(s.pal==='ink'||s.pal==='night'||sc==='night'||sc==='lamp')grain(g,true);else grain(g,false);
    if(s.num){g.fillStyle=p.acc;g.globalAlpha=.12;g.font='italic 700 520px '+SERIF;g.textAlign='right';g.fillText(String(s.num),1010,760);g.globalAlpha=1}
    g.save();if(sc!=='end'&&sc!=='none'){g.translate(540,1130);g.scale(1.15,1.15);g.translate(-540,-1280)}(SCENES[sc]||SCENES.none)(g,p);g.restore();
    textBlock(g,s,p,s.art&&s.art!=='none'?300:640);
    if(s.cta)ctaBar(g,p);
    g.strokeStyle=p.soft;g.globalAlpha=.35;g.lineWidth=2;g.strokeRect(40,40,1000,1840);g.globalAlpha=1
  }
  g.restore()}
const imgLabel=s=>s.bgUrl!==undefined?'ai-photo':s.crop?'photo:'+s.crop:'art:'+(s.art||'text');
