'use strict';
/* ---------- CONTENT: production briefs (briefs/*.json, bundled into src/data/briefs.js) become the posts on the desk ----------
   Each brief carries the research, the slide-by-slide plan, one image prompt per slide, the on-screen text and the caption.
   ChatGPT generates the pictures (media/<id>-bg-<n>.png); this app adds the text and builds the final slides. */
const START_DATE=Date.UTC(2026,10,17); /* day 1 = Tuesday 17 Nov 2026 */
const dayDate=d=>new Date(START_DATE+(d-1)*86400000).toISOString().slice(0,10);
const BRIEFS=expandBriefs(window.MEIYA_BRIEFS||[]);
/* Opened as a plain file, photographs are read from the folder next to the page; through the server they come from /media/. */
const MEDIA_BASE=location.protocol==='file:'?(location.pathname.includes('/src/')?'../media/':'media/'):'/media/';
const SHOWS=BRIEFS.map(b=>({id:b.id,day:b.day,date:dayDate(b.day),time:'6:00 PM Pacific',by:b.submittedBy,pillar:b.pillar,account:b.account,hook:b.hookType,name:b.title,note:b.note,tag:b.kind==='photo'?'REAL PHOTOGRAPHS':'PRODUCTION BRIEF',caption:b.caption,brief:b,
  kind:b.kind||'concept',
  slides:b.slides.map(s=>({n:s.n,t:s.t,s:s.s,k:s.k,pos:s.pos,cta:s.cta,prompt:s.prompt,voice:((typeof ACCOUNTS!=='undefined'&&ACCOUNTS[b.account])||{}).voice||'brand',textMode:b.textMode||'picture',photo:s.photo,asset:s.asset,ai:s.ai===true,layout:s.layout,scene:s.scene,focus:s.focus,zoom:s.zoom,bgUrl:s.layout==='note'?null:s.photo?MEDIA_BASE+s.photo:'/media/'+(b.variantOf||b.id)+'-bg-'+s.n+'.png'}))}));
