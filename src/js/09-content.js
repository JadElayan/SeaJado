'use strict';
/* ---------- CONTENT: production briefs (briefs/*.json, bundled into src/data/briefs.js) become the posts on the desk ----------
   Each brief carries the research, the slide-by-slide plan, one image prompt per slide, the on-screen text and the caption.
   ChatGPT generates the pictures (media/<id>-bg-<n>.png); this app adds the text and builds the final slides. */
const START_DATE=Date.UTC(2026,10,17); /* day 1 = Tuesday 17 Nov 2026 */
const dayDate=d=>new Date(START_DATE+(d-1)*86400000).toISOString().slice(0,10);
const BRIEFS=window.MEIYA_BRIEFS||[];
const SHOWS=BRIEFS.map(b=>({id:b.id,day:b.day,date:dayDate(b.day),time:'6:00 PM Pacific',by:b.submittedBy,pillar:b.pillar,account:b.account,hook:b.hookType,name:b.title,note:b.note,tag:'PRODUCTION BRIEF',caption:b.caption,brief:b,
  slides:b.slides.map(s=>({n:s.n,t:s.t,s:s.s,k:s.k,pos:s.pos,cta:s.cta,prompt:s.prompt,bgUrl:'/media/'+b.id+'-bg-'+s.n+'.png'}))}));
