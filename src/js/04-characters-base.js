'use strict';
function r(x,y,w,h,col,ctx=c){ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),w,h)}function lineText(t,x,y,col='#263b35',size=7){c.fillStyle=col;c.font=size+'px monospace';c.textAlign='center';c.fillText(t,x,y)}function cloud(x,y){r(x,y,30,6,'#e9f6ec');r(x+5,y-5,21,6,'#f8fff1');r(x+13,y-9,9,5,'#f8fff1');r(x-4,y+3,39,4,'#d3e9e5')}function tree(x,y){r(x+7,y+14,4,15,'#7b6445');r(x+1,y+6,17,14,'#527c51');r(x+4,y,12,12,'#6b9556');r(x+6,y+2,6,4,'#8cae61');r(x,y+17,19,3,'#42684a')}function flower(x,y){r(x,y+2,1,4,'#66885a');r(x-1,y,3,2,'#f6e8ac')}const characterLooks={
'#a07a53':{name:'James',skin:'#ebc8ab',shade:'#cf9f84',hair:'#71472f',highlight:'#aa7650',height:40,style:'sidepart'},
'#456a55':{name:'Bilal',skin:'#a66f4e',shade:'#89573e',hair:'#171c22',highlight:'#45404a',height:46,style:'curly'},
'#657f9c':{name:'Sam',skin:'#ebc9b1',shade:'#d3a28c',hair:'#171b22',highlight:'#474957',height:40,style:'fringe'},
'#a2617d':{name:'Gabby',skin:'#d9af8f',shade:'#be8b73',hair:'#3b292a',highlight:'#795351',height:45,style:'curlybob'},
'#ba8b50':{name:'Kian',skin:'#ddbd9b',shade:'#c49a7e',hair:'#171c24',highlight:'#444956',height:29,style:'fringe'},
'#6d938a':{name:'Liam',skin:'#e0bf9d',shade:'#c59a7d',hair:'#171c24',highlight:'#424753',height:46,style:'middle'},
'#668a72':{name:'Owner',skin:'#d6a67c',shade:'#b98a61',hair:'#14181d',highlight:'#3f434d',height:40,style:'middlecurly',goatee:true},
'#c26d5a':{name:'Augustine',skin:'#b97f5b',shade:'#9c6646',hair:'#14181d',highlight:'#3f434d',height:40,style:'sidepart'},
'#d6b04a':{name:'Kaylee',skin:'#f0cfb2',shade:'#d9ad92',hair:'#14181d',highlight:'#3f434d',height:38,style:'bob'},
'#8b788f':{name:'Stony',skin:'#a77a52',shade:'#8a5f3d',hair:'#171c24',highlight:'#424854',height:28,style:'middle'}
};