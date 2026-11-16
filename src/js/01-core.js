'use strict';
const W=640,H=360,el=id=>document.getElementById(id);
const canvas=el('world');let c=canvas.getContext('2d');const mainCtx=c,pctx=el('portrait').getContext('2d');
c.imageSmoothingEnabled=false;pctx.imageSmoothingEnabled=false;
const reducedMQ=matchMedia('(prefers-reduced-motion:reduce)');
let scene='city',selected=0,transitioning=false,motionPaused=reducedMQ.matches,motionTime=3000;
const KEY='meiya-little-office-v1';let store={notes:{},feedback:''};
try{const p=JSON.parse(localStorage.getItem(KEY)||'{}');store={...store,...p};if(!store.notes||typeof store.notes!=='object')store.notes={}}catch{}
if(store.notes.Tony&&!store.notes.Liam)store.notes.Liam=store.notes.Tony;
function save(){try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}}
