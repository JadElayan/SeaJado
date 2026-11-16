'use strict';
/* ---------- WEATHER: day / overcast / rain / night. Auto follows your real clock; a button can force one. ---------- */
const WX_MODES=['auto','day','overcast','rain','night'];
const WX={mode:'auto',night:0,rain:0,cloud:0};
try{const m=localStorage.getItem('meiya-weather-v1');if(WX_MODES.includes(m))WX.mode=m}catch{}
let WIN_REC=null;const CITY_CELLS=[];
function wxTarget(){
  if(WX.mode==='day')return{n:0,r:0,c:0};if(WX.mode==='overcast')return{n:0,r:0,c:1};if(WX.mode==='rain')return{n:0,r:1,c:1};if(WX.mode==='night')return{n:1,r:0,c:0};
  const d=new Date(),h=d.getHours()+d.getMinutes()/60;
  const n=(h>=19.5||h<5.5)?1:(h>=18.5?h-18.5:(h>=5.5&&h<6.5?6.5-h:0));
  const blk=Math.floor(Date.now()/1200000),rain=hsh(blk,7)<.22?1:0;/* a shower roughly one 20-minute block in five */
  return{n:Math.min(1,Math.max(0,n)),r:rain,c:rain?1:(hsh(blk,3)<.25?.7:0)}}
function wxStep(dt,snap){const T=wxTarget(),k=snap?1:Math.min(1,dt/1500);
  WX.night+=(T.n-WX.night)*k;WX.rain+=(T.r-WX.rain)*k;WX.cloud+=(T.c-WX.cloud)*k;
  if(Math.abs(T.n-WX.night)<.01)WX.night=T.n;if(Math.abs(T.r-WX.rain)<.01)WX.rain=T.r;if(Math.abs(T.c-WX.cloud)<.01)WX.cloud=T.c}
function wxLabel(){const T=wxTarget();if(T.r>.5)return'Rain';if(T.n>.85)return'Night';if(T.n>.15)return'Evening';if(T.c>.5)return'Overcast';return'Clear'}
/* rain streaks, optionally clipped to a rectangle */
function wxRain(t,x0=0,y0=0,w=W,h=H,density=1){if(WX.rain<.02)return;c.fillStyle='rgba(205,225,245,'+(.5*WX.rain)+')';const n=Math.round(120*density*(w*h)/(W*H)+10);
  for(let i=0;i<n;i++){const sp=.3+(i%4)*.07,yy=((i*53)+t*sp)%(h+8)-4,xx=((i*97)+yy*.25+i*13)%w;c.fillRect(Math.round(x0+xx),Math.round(y0+yy),1,3);c.fillRect(Math.round(x0+xx+1),Math.round(y0+yy+3),1,2)}}
/* full-scene colour grading: overcast grey, then night blue */
function wxTint(night=.5,cloud=.3){if(WX.cloud>.01){c.fillStyle='rgba(96,106,120,'+(cloud*WX.cloud)+')';c.fillRect(0,0,W,H)}
  if(WX.night>.01){c.fillStyle='rgba(8,16,50,'+(night*WX.night)+')';c.fillRect(0,0,W,H)}}
function glow(x,y,rad,a,rgb='255,222,150'){for(let i=3;i>=1;i--)disc(x,y,Math.round(rad*i/3),'rgba('+rgb+','+(a*(4-i)/6)+')')}
function nightAmount(){return WX.night}
