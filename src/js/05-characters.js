'use strict';
/* Chunky "village" style sprites: big head, dark outline, small body. Original art, drawn procedurally. */
function sprite(x,y,shirt,hair,ctx=c,scale=1,pose={}){
 const look=characterLooks[shirt]||{skin:'#e3b794',shade:'#c98e76',hair,height:40,highlight:'#79604b',style:'short'};hair=look.hair;
 const T=Math.round(32+(look.height-40)*.55),top=y+(40-T)*scale,OL='#2f2326';
 const ox=x+4*scale,R=[];/* fill rects [dx,dy,w,h,col] */
 const f=(dx,dy,w,h,col)=>R.push([dx,dy,w,h,col]);
 const dark=(col,k=.78)=>{const n=parseInt(col.slice(1),16);return'rgb('+[(n>>16)&255,(n>>8)&255,n&255].map(v=>Math.round(v*k))+')'};
 const pants=look.name==='Bilal'?'#2e3744':'#3d4a5e',shoe='#352a28',legTop=T-9;
 /* legs + shoes */
 const lL=pose.leg===1?2:0,lR=pose.leg===2?2:0;/* a lifted foot gives a walking step */
 f(4,legTop,3,T-legTop-2-lL,pants);f(9,legTop,3,T-legTop-2-lR,pants);f(3,T-3-lL,5,3,shoe);f(8,T-3-lR,5,3,shoe);f(4,T-3-lL,3,1,'#5b4a45');f(9,T-3-lR,3,1,'#5b4a45');
 /* torso + arms */
 const ty=14,th=legTop-ty+1;
 f(3,ty,10,th,shirt);f(3,ty,10,2,dark(shirt,.88));f(10,ty+2,3,th-2,dark(shirt,.84));f(2,ty+1,2,th-2,shirt);f(12,ty+1,2,th-2,dark(shirt,.84));
 f(2,ty+th-1,2,2,look.skin);f(12,ty+th-1,2,2,look.shade);
 f(6,ty,4,2,look.skin);f(7,ty+1,2,1,'#f4ecd8');/* collar */
 f(5,ty+th-2,6,1,dark(shirt,.8));/* hem */
 /* head */
 f(2,3,12,10,look.skin);f(2,10,12,3,look.skin);f(11,5,3,8,look.shade);f(1,7,1,3,look.skin);f(14,7,1,3,look.shade);
 const st=look.style;
 /* hair */
 if(st==='curly'){/* small, tight afro */
  f(1,1,14,5,hair);f(2,0,12,2,hair);for(let i=0;i<4;i++)f(3+i*3,-1,2,2,hair);f(1,3,2,6,hair);f(13,3,2,6,hair);f(3,5,10,2,hair);
  [[4,1],[8,0],[11,2],[2,5],[13,5],[6,5],[10,5]].forEach(([dx,dy])=>f(dx,dy,1,1,look.highlight))}
 else if(st==='curlybob'){/* curly, medium length, not puffy */
  f(1,0,14,6,hair);f(2,-1,3,2,hair);f(7,-1,3,2,hair);f(11,-1,3,2,hair);f(0,3,3,12,hair);f(13,3,3,12,hair);f(2,5,12,2,hair);
  f(7,1,2,4,look.shade);f(5,2,2,3,hair);f(9,2,2,3,hair);
  [[0,12,2,2],[1,14,3,1],[12,14,3,1],[14,12,2,2]].forEach(([dx,dy,w,h])=>f(dx,dy,w,h,hair));
  [[1,5],[1,8],[2,11],[14,6],[14,9],[13,12],[5,1],[11,1]].forEach(([dx,dy])=>f(dx,dy,1,1,look.highlight))}
 else if(st==='sidepart'){f(1,0,14,6,hair);f(0,3,3,7,hair);f(13,3,3,7,hair);f(2,5,8,2,hair);f(3,1,9,1,look.highlight);f(10,4,4,2,hair);f(2,6,2,2,hair)}
 else if(st==='middle'||st==='middlecurly'){/* centre part: voluminous, swept out and back, forehead and ears visible */
  f(1,0,14,4,hair);f(2,-1,12,1,hair);f(0,1,2,5,hair);f(14,1,2,5,hair);
  f(1,4,4,1,hair);f(11,4,4,1,hair);f(1,5,2,1,hair);f(13,5,2,1,hair);
  f(1,6,1,2,hair);f(14,6,1,2,hair);
  f(7,-1,1,4,look.highlight);
  f(4,0,2,1,look.highlight);f(3,1,2,1,look.highlight);f(2,2,2,1,look.highlight);f(10,0,2,1,look.highlight);f(11,1,2,1,look.highlight);f(12,2,2,1,look.highlight);
  if(st==='middlecurly'){[2,5,9,12].forEach(dx=>f(dx,-2,2,2,hair));f(0,0,1,2,hair);f(15,0,1,2,hair);f(0,5,1,2,hair);f(15,5,1,2,hair);f(1,7,1,1,hair);f(14,7,1,1,hair);[[3,0],[11,0],[4,2],[10,2]].forEach(([dx,dy])=>f(dx,dy,1,1,look.highlight))}}
 else if(st==='bob'){/* straight bob with a short fringe */
  f(1,0,14,5,hair);f(0,3,3,10,hair);f(13,3,3,10,hair);f(2,3,12,3,hair);f(3,6,3,1,hair);f(10,6,3,1,hair);f(4,1,5,1,look.highlight);f(1,12,2,1,look.highlight);f(13,12,2,1,look.highlight)}
 else{/* fringe: tufted peak on top, hair angling down to a small V gap, side locks over the ears */
  const sam=look.name==='Sam';
  f(1,0,14,4,hair);if(sam){f(1,3,2,3,hair);f(13,3,2,3,hair)}else{f(0,3,3,8,hair);f(13,3,3,8,hair)}   /* Sam: sides trimmed short, ears showing */
  f(5,-1,6,2,hair);f(7,-2,3,1,hair);                 /* top tuft */
  f(2,3,12,2,hair);                                    /* brow-line fringe */
  f(2,5,5,1,hair);f(9,5,5,1,hair);                     /* V opening in the middle */
  f(2,6,3,1,hair);f(11,6,3,1,hair);
  if(!sam){f(2,7,2,1,hair);f(12,7,2,1,hair)}
  if(!sam){f(4,6,1,1,hair);f(11,6,1,1,hair);f(3,8,1,1,hair);f(12,8,1,1,hair)}
  f(7,2,3,1,look.highlight);f(4,1,3,1,look.highlight);f(9,0,3,1,look.highlight);f(6,4,2,1,look.highlight);f(10,3,2,1,look.highlight)}
 if(look.goatee){f(6,12,4,1,hair);f(7,13,2,2,hair)}
 /* face */
 const ey=look.goatee?7:8,face=(pose.blink?[[4,ey+1,2,1,'#2a1f2c'],[10,ey+1,2,1,'#2a1f2c']]:[[4,ey,2,3,'#2a1f2c'],[10,ey,2,3,'#2a1f2c'],[4,ey,1,1,'#ffffff'],[10,ey,1,1,'#ffffff']]).concat(look.goatee?[]:[[3,11,2,1,'#e49b94'],[11,11,2,1,'#e49b94'],[7,11,2,1,'#a5584f']]);
 /* outline pass, then fills, then face */
 const sil=R.map(([dx,dy,w,h])=>[dx-1,dy-1,w+2,h+2]);
 [[0,T,16,1,'rgba(0,0,0,.18)']].forEach(([dx,dy,w,h,col])=>r(ox+dx*scale,top+dy*scale+scale,w*scale,h*scale,col,ctx));
 sil.forEach(([dx,dy,w,h])=>r(ox+dx*scale,top+dy*scale,w*scale,h*scale,OL,ctx));
 R.forEach(([dx,dy,w,h,col])=>r(ox+dx*scale,top+dy*scale,w*scale,h*scale,col,ctx));
 if(look.goatee){face.push([3,10,1,1,'#e49b94'],[12,10,1,1,'#e49b94'],[5,10,6,1,hair],[7,11,2,1,'#a5584f'])}
 if(pose.mug){const hy=ty+th-3;r(ox+13*scale,top+hy*scale,4*scale,4*scale,OL,ctx);r(ox+14*scale,top+(hy+1)*scale,2*scale,2*scale,'#f6efe0',ctx);r(ox+14*scale,top+(hy+1)*scale,2*scale,1*scale,'#7a5a3c',ctx)}
 face.forEach(([dx,dy,w,h,col])=>r(ox+dx*scale,top+dy*scale,w*scale,h*scale,col,ctx));
}
