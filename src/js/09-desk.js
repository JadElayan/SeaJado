'use strict';
/* ---------- OWNER'S DESK: what the interns submitted, what you approved, what is ready to post ---------- */
const DKEY='meiya-desk-v1';
const deskState=()=>lsGet(DKEY,{});
const statusOf=id=>(deskState()[id]||{}).status||'submitted';
function setStatus(id,status,note){const d=deskState();d[id]={...(d[id]||{}),status,at:new Date().toISOString()};if(note!=null)d[id].note=note;lsSet(DKEY,d)}
function deskCounts(){const d=deskState(),c={submitted:0,approved:0,rework:0,posted:0};SHOWS.forEach(s=>{c[(d[s.id]||{}).status||'submitted']++});return{waiting:c.submitted,approved:c.approved,rework:c.rework,posted:c.posted,total:SHOWS.length}}
const STATUS_LABEL={submitted:'WAITING FOR YOU',approved:'APPROVED · READY TO POST',rework:'SENT BACK',posted:'POSTED'};
const roleOf=n=>(team.find(t=>t.name===n)||{role:'Intern'}).role;
const dateLabel=s=>new Date(s.date+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});

/* ---- ZIP (store-only) so one tap gives a phone-ready post package ---- */
const CRC_T=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u8=>{let c=0xFFFFFFFF;for(let i=0;i<u8.length;i++)c=CRC_T[(c^u8[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
function makeZip(files){const enc=new TextEncoder(),u16=v=>[v&255,(v>>8)&255],u32=v=>[v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255],parts=[],cen=[];let off=0;
  files.forEach(f=>{const nm=enc.encode(f.name),crc=crc32(f.data),sz=f.data.length;const lh=new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(sz),...u32(sz),...u16(nm.length),...u16(0)]);parts.push(lh,nm,f.data);cen.push({nm,crc,sz,off});off+=lh.length+nm.length+sz});
  let cd=0;const cparts=[];cen.forEach(c=>{const h=new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c.crc),...u32(c.sz),...u32(c.sz),...u16(c.nm.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(c.off)]);cd+=h.length+c.nm.length;cparts.push(h,c.nm)});
  const end=new Uint8Array([0x50,0x4b,5,6,...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(cd),...u32(off),...u16(0)]);return new Blob([...parts,...cparts,end],{type:'application/zip'})}
const canvasBlob=cv=>new Promise(res=>cv.toBlob(res,'image/png'));
async function buildPackage(show){const files=[],cv=document.createElement('canvas');cv.width=1080;cv.height=1920;const g=cv.getContext('2d');
  for(let i=0;i<show.slides.length;i++){renderSlide(g,show.slides[i],1080,1920);files.push({name:'slide-'+(i+1)+'.png',data:new Uint8Array(await (await canvasBlob(cv)).arrayBuffer())})}
  const enc=new TextEncoder(),usesPhoto=show.slides.some(s=>s.crop);
  files.push({name:'caption.txt',data:enc.encode(show.caption+'\n')});
  files.push({name:'tagged-link.txt',data:enc.encode(taggedLink(show)+'\n')});
  files.push({name:'POSTING-CHECKLIST.txt',data:enc.encode(['POSTING CHECKLIST — '+show.name,'Account: '+show.account,'Planned: '+dateLabel(show)+' at '+show.time,'Submitted by: '+show.by+' ('+roleOf(show.by)+')','','1. Open TikTok on the account above (log in yourself).','2. Create a photo post / slideshow and add slide-1.png to slide-'+show.slides.length+'.png in order.','3. Paste caption.txt as the caption.',usesPhoto?'4. TURN ON the "AI-generated content" label: these slides use the AI-generated reference photo.':'4. These slides are original illustrations (no AI photo). Add the AI label only if TikTok asks.','5. Put the tagged link in the bio link, or follow TikTok rules for links.','6. Post, then tick "Posted" in the Meiya office so Gabby can track it.','','Reminder: no prices, offers or health claims. Scent notes are not ingredients.'].join('\n'))});
  return makeZip(files)}
async function downloadPackage(show,statEl){if(statEl)statEl.textContent='Building package…';const blob=await buildPackage(show),a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download='meiya-'+show.id+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);if(statEl)statEl.textContent='Package downloaded: '+show.slides.length+' slides, caption, link, checklist'}

/* ---- action bar used on a post's detail page ---- */
function deskActions(show,onChange){const bar=mk('div','dbar'),stat=mk('span','small'),badge=mk('span','badge'),noteIn=mk('input');noteIn.placeholder='Note to '+show.by+' (what to change)';noteIn.setAttribute('aria-label','Note to '+show.by);
  const approve=mk('button','prim','Approve'),back=mk('button',null,'Send back'),posted=mk('button',null,'Mark as posted'),pkg=mk('button',null,'Download post package');
  const sync=()=>{const st=statusOf(show.id),note=(deskState()[show.id]||{}).note;badge.textContent=STATUS_LABEL[st];approve.disabled=st==='approved'||st==='posted';back.disabled=st==='posted';posted.disabled=st==='posted';stat.textContent=st==='rework'&&note?'Sent back: '+note:''};
  approve.onclick=()=>{setStatus(show.id,'approved');sync();onChange&&onChange()};
  back.onclick=()=>{setStatus(show.id,'rework',noteIn.value.trim()||'Please revise.');sync();onChange&&onChange()};
  posted.onclick=()=>{if(statusOf(show.id)!=='posted'){const d=deskState();setStatus(show.id,'posted');if(!(d[show.id]||{}).logged){logPost(show,new Date().toISOString().slice(0,10));const d2=deskState();d2[show.id].logged=true;lsSet(DKEY,d2)}}sync();onChange&&onChange()};
  pkg.onclick=()=>downloadPackage(show,stat);
  bar.append(badge,approve,back,noteIn,posted,pkg,stat);sync();return bar}

function deskView(){const root=mk('div','desk');let cur=null,filter='submitted';
  const render=()=>{root.replaceChildren();root.className=cur?'desk detail':'desk';
    if(cur){const show=SHOWS.find(s=>s.id===cur),bk=mk('button',null,'← Back to my desk');bk.onclick=()=>{cur=null;render()};const top=mk('div','dbar');top.append(bk);
      const host=mk('div','dhost');host.append(top);const v=slidesView({only:cur,extra:()=>deskActions(show,()=>{})});v.classList.add('inpane');host.append(v);root.append(host);return}
    const c=deskCounts(),tiles=mk('div','tiles');[['Waiting for you',c.waiting],['Approved',c.approved],['Sent back',c.rework],['Posted',c.posted]].forEach(([k,v])=>{const t=mk('div','tile');t.append(mk('b',null,String(v)),mk('span',null,k));tiles.append(t)});
    const segs=mk('div','segs flat');[['submitted','Waiting for you'],['approved','Approved'],['rework','Sent back'],['posted','Posted'],['all','All']].forEach(([k,l])=>{const b=mk('button',null,l);b.setAttribute('aria-pressed',String(k===filter));b.onclick=()=>{filter=k;render()};segs.append(b)});
    const head=mk('div','dhead');head.append(tiles,mk('p','small','Each card is a post an intern drafted for you. Open it, approve it or send it back with a note. Approved posts go to Sam’s posting queue. Nothing posts by itself: you upload with the post package, then mark it posted.'),segs);
    const PO=['Gifting','Scent / tea','Candle care','Spaces','Studio / art'],grid=mk('div','dgrid'),list=SHOWS.filter(s=>filter==='all'||statusOf(s.id)===filter).sort((a,b)=>a.day-b.day||PO.indexOf(a.pillar)-PO.indexOf(b.pillar));
    if(!list.length)grid.append(mk('p','empty',filter==='submitted'?'Nothing is waiting for you. Everything has been reviewed.':'Nothing here yet.'));
    list.forEach(s=>{const st=statusOf(s.id),card=mk('article','pcard');card.dataset.id=s.id;
      const th=mk('canvas');th.width=162;th.height=288;th.className='pthumb';th.setAttribute('aria-label','First slide of '+s.name);const draw=()=>renderSlide(th.getContext('2d'),s.slides[0],162,288);draw();if(!photo.complete)photo.addEventListener('load',draw,{once:true});
      const body=mk('div','pbody');body.append(mk('span','badge st-'+st,STATUS_LABEL[st]),mk('h3',null,s.name),mk('p','small','Submitted by '+s.by+' · '+roleOf(s.by)),mk('p','small',dateLabel(s)+' · '+s.time+' · '+s.account),mk('p','phook','“'+s.slides[0].t+'”'));
      const row=mk('div','actions'),open=mk('button','prim','Open'),ap=mk('button',null,'Approve');open.onclick=()=>{cur=s.id;render()};ap.disabled=st==='approved'||st==='posted';ap.onclick=()=>{setStatus(s.id,'approved');render()};row.append(open,ap);body.append(row);card.append(th,body);th.onclick=open.onclick;grid.append(card)});
    root.append(head,grid)};
  render();return root}
function ownerRight(){const root=mk('div','ownerRight'),segs=mk('div','segs'),host=mk('div','host');
  [['Desk',deskView],['Tracker',trackerView]].forEach(([n,f],i)=>{const b=mk('button',null,n);b.onclick=()=>{[...segs.children].forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');host.replaceChildren(f())};segs.append(b);if(!i)b.click()});
  root.append(segs,host);return root}

/* ---- Sam: approved posts ready to upload ---- */
function queueView(){const root=mk('div','queue');
  root.append(mk('p','small','Posts you approved at your desk appear here. This is a checklist: nothing here posts anything. Download the post package, upload it from your phone, then tick Posted (that also logs it for Gabby). No new accounts exist yet; the main @meiyacandlestudio account does.'));
  const d=deskState(),list=SHOWS.filter(s=>['approved','posted'].includes((d[s.id]||{}).status)).sort((a,b)=>a.day-b.day);
  if(!list.length){root.append(mk('p','empty','Nothing approved yet. Approve posts on your desk (click your desk in the office) and they appear here.'));return root}
  list.forEach(s=>{const st=statusOf(s.id),card=mk('section','card qcard');card.append(mk('h3',null,s.name),mk('p','small',dateLabel(s)+' · '+s.time+' · '+s.account+' · submitted by '+s.by));
    const row=mk('div','actions'),cb=mk('input');cb.type='checkbox';cb.checked=st==='posted';cb.id='q-'+s.id;const lb=mk('label','inl','Posted');lb.htmlFor=cb.id;lb.style.margin='0';
    const pkg=mk('button',null,'Download post package'),cp=mk('button',null,'Copy caption'),cl=mk('button',null,'Copy tagged link'),stat=mk('span','small');
    pkg.onclick=()=>downloadPackage(s,stat);cp.onclick=()=>copyText(s.caption,stat,'Caption copied');cl.onclick=()=>copyText(taggedLink(s),stat,'Tagged link copied');
    cb.onchange=()=>{if(cb.checked){const dd=deskState();setStatus(s.id,'posted');if(!(dd[s.id]||{}).logged){logPost(s,new Date().toISOString().slice(0,10));const d2=deskState();d2[s.id].logged=true;lsSet(DKEY,d2)}stat.textContent='Marked posted and logged for Gabby.'}else{setStatus(s.id,'approved');stat.textContent='Moved back to approved.'}};
    row.append(cb,lb,pkg,cp,cl,stat);card.append(row);root.append(card)});
  return root}
