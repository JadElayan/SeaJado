'use strict';
/* ---------- OWNER'S DESK: every post, who submitted it, and where it is in production ----------
   Production posts (briefs) move: needs images (ChatGPT) -> build final slides (this app) -> worker makes the video and imports it
   -> waiting for you -> approved/queued -> scheduled/published. Stages are read from real files and the server, never faked. */
const roleOf=n=>(team.find(t=>t.name===n)||{role:'Intern'}).role;
const dateLabel=s=>new Date(s.date+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});
let briefInfo={},imageRequests=[];
async function refreshBriefs(){try{if(!/^https?:$/.test(location.protocol))return false;const [r,ir]=await Promise.all([fetch('/api/briefs',{cache:'no-store'}),fetch('/api/images',{cache:'no-store'})]);if(!r.ok)return false;const d=await r.json();briefInfo=Object.fromEntries(d.briefs.map(b=>[b.id,b]));if(ir.ok)imageRequests=(await ir.json()).jobs;return true}catch{return false}}
const imageRequestFor=id=>[...imageRequests].reverse().find(j=>j.briefId===id);
async function queueImages(show){const r=await fetch('/api/images/request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:show.id})});const d=await r.json();if(!r.ok)throw Error(d.error);imageRequests=imageRequests.filter(j=>j.id!==d.job.id).concat(d.job);return d.job;}
function imageRequestControls(show){const wrap=mk('div','actions'),job=imageRequestFor(show.id),button=mk('button','prim',job?.state==='blocked'?'Retry image request':'Ask ChatGPT to make images'),status=mk('span','small');status.setAttribute('aria-live','polite');const labels={queued:'Queued for the ChatGPT worker · no images generated yet',generating:'Worker claimed the request · images being prepared',ready:'Images saved · human label check still needed',blocked:'Image request blocked'};status.textContent=job?(labels[job.state]||job.state)+(job.reason?' · '+job.reason:''):'Concept prompts queue automatically. New generation waits for Stony’s brand review and the worker run; no posting approval.';button.disabled=!!job&&['queued','generating'].includes(job.state);button.onclick=async()=>{button.disabled=true;status.textContent='Saving image prompts for ChatGPT…';try{const j=await queueImages(show);status.textContent='Queued '+j.missing.length+' missing images for ChatGPT. Nothing posted.';if(window.openai?.sendFollowUpMessage){try{await window.openai.sendFollowUpMessage({prompt:'Process the saved San Fran Jado image request '+j.id+' for '+j.briefId+'. Read the local image queue and use the built-in image-generation tool. Do not approve or publish the campaign.',title:'Generate campaign images'});status.textContent+=' Request sent to ChatGPT.';}catch{status.textContent+=' The worker will pick it up on its next run.';}}}catch(e){status.textContent=e.message;button.disabled=false;}};wrap.append(button,status);return wrap;}
const wfCampaigns=()=>{try{return workflowData?.campaigns||[]}catch{return[]}};
const campaignFor=id=>wfCampaigns().find(c=>c.id===id);
function stageOf(s){if(campaignFor(s.id))return'campaign';const i=briefInfo[s.id];if(!i)return'offline';if(i.finals.every(Boolean))return'finals';if(i.bg.every(Boolean))return'images';return'needs-images'}
const PHOTO_STAGE_LABEL={images:'PHOTOS READY · SEND TO YOUR REVIEW',finals:'SLIDES BUILT · SEND TO YOUR REVIEW','needs-images':'A PHOTOGRAPH IS MISSING FROM MEDIA/'};
const STAGE_LABEL={'needs-images':'NEEDS IMAGES FROM CHATGPT',images:'IMAGES READY · BUILD FINAL SLIDES',finals:'SLIDES SAVED · WAITING FOR THE WORKER',offline:'OPEN THE LOCAL SERVER TO SEE PRODUCTION STATUS'};
const stageLabel=s=>(s.kind==='photo'&&PHOTO_STAGE_LABEL[stageOf(s)])||STAGE_LABEL[stageOf(s)]||'IN REVIEW';
const CAMPAIGN_LABEL={review:'WAITING FOR YOU',queued:'APPROVED · QUEUED FOR THE WORKER',publishing:'WORKER PROCESSING',scheduled:'SCHEDULED · NOT YET PUBLISHED',published:'POSTED',rework:'SENT BACK',uncertain:'CHECK METRICOOL BEFORE RETRYING'};
function deskCounts(){const c=wfCampaigns(),prod=SHOWS.filter(s=>!campaignFor(s.id)).length;return{waiting:c.filter(p=>p.status==='review').length,approved:c.filter(p=>['queued','publishing','scheduled','uncertain'].includes(p.status)).length,rework:c.filter(p=>p.status==='rework').length,posted:c.filter(p=>p.status==='published').length,production:prod,total:c.length+prod}}

/* ---- the one block the owner (or ChatGPT) pastes to get all the pictures ---- */
function promptBlock(b){const n=b.slides.length,L=[
  'You are making the pictures for one TikTok slideshow for Meiya Candle Studio.','POST: '+b.title+' ('+b.pillar+')','',
  'RULES FOR EVERY IMAGE:',b.style,'',
  'REFERENCE IMAGES (attach these so the candle label is copied exactly): '+b.references.join(', '),'',
  'HOW TO RETURN THEM: make '+n+' separate images. Save each one as a PNG in the repo folder media/ with EXACTLY the file name shown. Put NO text in the pictures: the Meiya app adds the words.',''];
  b.slides.forEach(s=>{L.push('IMAGE '+s.n+' of '+n+' — save as media/'+b.id+'-bg-'+s.n+'.png (words added later: "'+s.t+'")');L.push(s.prompt);L.push('')});
  L.push('When all '+n+' images are saved, reply: "images ready for '+b.id+'".');return L.join('\n')}

/* ---- ZIP (store-only) so one tap gives a phone-ready post package ---- */
const CRC_T=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u8=>{let c=0xFFFFFFFF;for(let i=0;i<u8.length;i++)c=CRC_T[(c^u8[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
function makeZip(files){const enc=new TextEncoder(),u16=v=>[v&255,(v>>8)&255],u32=v=>[v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255],parts=[],cen=[];let off=0;
  files.forEach(f=>{const nm=enc.encode(f.name),crc=crc32(f.data),sz=f.data.length;const lh=new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(sz),...u32(sz),...u16(nm.length),...u16(0)]);parts.push(lh,nm,f.data);cen.push({nm,crc,sz,off});off+=lh.length+nm.length+sz});
  let cd=0;const cparts=[];cen.forEach(c=>{const h=new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c.crc),...u32(c.sz),...u32(c.sz),...u16(c.nm.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(c.off)]);cd+=h.length+c.nm.length;cparts.push(h,c.nm)});
  const end=new Uint8Array([0x50,0x4b,5,6,...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(cd),...u32(off),...u16(0)]);return new Blob([...parts,...cparts,end],{type:'application/zip'})}
const canvasBlob=cv=>new Promise(res=>cv.toBlob(res,'image/png'));
async function downloadCampaignPackage(p,statEl){if(statEl)statEl.textContent='Building package…';const files=[],enc=new TextEncoder();
  try{for(let i=0;i<p.images.length;i++){const r=await fetch(p.images[i]);if(!r.ok)throw Error('missing '+p.images[i]);files.push({name:'slide-'+(i+1)+(/\.jpe?g$/i.test(p.images[i])?'.jpg':'.png'),data:new Uint8Array(await r.arrayBuffer())})}}catch(e){if(statEl)statEl.textContent='Could not read the slides ('+e.message+'). Open the local server.';return}
  const link=taggedLink({id:p.id,account:p.account});
  files.push({name:'caption.txt',data:enc.encode(p.caption+'\n')},{name:'tagged-link.txt',data:enc.encode(link+'\n')});
  files.push({name:'POSTING-CHECKLIST.txt',data:enc.encode(['POSTING CHECKLIST — '+p.title,'Account: '+p.account,'Submitted by: '+(p.submittedBy||'James'),'','1. Open TikTok on the account above (log in yourself).','2. Create a photo post and add slide-1 to slide-'+p.images.length+' in order (or upload the video from the desk).','3. Paste caption.txt as the caption.',(p.aiDisclosure===false?'4. These are original illustrations. Add the AI label only if TikTok asks.':'4. TURN ON the "AI-generated content" label: these images are AI-generated.'),'5. Put the tagged link in the bio link, or follow TikTok rules for links.','6. Post, then record the result in the Meiya tracker.','','Reminder: no prices, offers or health claims. Scent notes are not ingredients.'].join('\n'))});
  const blob=makeZip(files),a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download='meiya-'+p.id+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);if(statEl)statEl.textContent='Package downloaded'}

/* ---- compose: put the Meiya text on the generated pictures and save the finished slides on the server ---- */
const bgReady=url=>new Promise(res=>{const e=bgImage(url);if(e.state!=='loading')return res(e.state==='ok');const t=setInterval(()=>{if(e.state!=='loading'){clearInterval(t);res(e.state==='ok')}},80);setTimeout(()=>{clearInterval(t);res(e.state==='ok')},15000)});
async function buildFinalSlides(show,statEl){const cv=document.createElement('canvas');cv.width=1080;cv.height=1920;const g=cv.getContext('2d');
  try{await brandFont;for(const s of show.slides){if(!await bgReady(s.bgUrl))throw Error('the picture for slide '+s.n+' could not be loaded')}
    for(let i=0;i<show.slides.length;i++){if(statEl)statEl.textContent='Saving slide '+(i+1)+' of '+show.slides.length+'…';renderSlide(g,show.slides[i],1080,1920);
      const blob=await canvasBlob(cv),dataUrl=await new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.readAsDataURL(blob)});
      const r=await fetch('/api/slides',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:show.id,n:show.slides[i].n,png:dataUrl})});const d=await r.json();if(!r.ok)throw Error(d.error)}
    if(statEl)statEl.textContent='All '+show.slides.length+' slides saved.'+(show.kind==='photo'?'':' Next the worker runs: node tools/finish-post.mjs '+show.id);await refreshBriefs();return true}
  catch(e){if(statEl)statEl.textContent='Could not save slides: '+e.message+(/tainted|insecure/i.test(e.message)?' (open the app from the local server, not as a file)':'');return false}}

/* James -> you: build the slides from the real photographs and put the post on your desk for review. Never approves. */
async function submitForReview(show,statEl){if(!await buildFinalSlides(show,statEl))return false;if(statEl)statEl.textContent='Making the video and sending it to your desk…';
  try{const r=await fetch('/api/briefs/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:show.id})}),d=await r.json();if(!r.ok)throw Error(d.error);
    await workflowRefresh();if(window.agencyRefresh)await agencyRefresh();if(statEl)statEl.textContent='On your desk for review (revision '+d.campaign.revision+'). Nothing is posted until you approve.';return true}
  catch(e){if(statEl)statEl.textContent='Could not send it to review: '+e.message;return false}}
/* ---- the desk ---- */
function deskView(){const root=mk('div','desk');let cur=null,filter='review',touched=false,timer=null;
  const onBg=()=>{if(!root.isConnected){window.removeEventListener('meiya-bg',onBg);return}root.querySelectorAll('canvas.pthumb').forEach(t=>{const s=SHOWS.find(x=>x.id===t.dataset.id);if(s)renderSlide(t.getContext('2d'),s.slides[0],162,288)})};
  window.addEventListener('meiya-bg',onBg);
  const approve=async p=>{try{const r=await fetch('/api/approve',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:p.id,revision:p.revision})});const d=await r.json();if(!r.ok)throw Error(d.error);await workflowRefresh();return null}catch(e){return e.message}};
  const render=()=>{root.replaceChildren();root.className=cur?'desk detail':'desk';
    if(cur){const show=SHOWS.find(s=>s.id===cur.id),camp=wfCampaigns().find(c=>c.id===cur.id),bk=mk('button',null,'← Back to my desk'),top=mk('div','dbar');bk.onclick=()=>{cur=null;render()};top.append(bk);const host=mk('div','dhost');host.append(top);
      if(camp){const pane=mk('div','campDetail');pane.append(workflowCard(camp));const st=mk('p','small'),pk=mk('button',null,'Download post package (slides, caption, link, checklist)');pk.onclick=()=>downloadCampaignPackage(camp,st);pane.append(pk,st);host.append(pane)}
      else if(show){const stage=stageOf(show),bar=mk('div','dbar'),st=mk('span','small'),badge=mk('span','badge',STAGE_LABEL[stage]||'');bar.append(badge);
        if(show.kind==='photo'){if(stage==='images'||stage==='finals'){const sb=mk('button','prim','Build slides and send to my review');sb.onclick=async()=>{sb.disabled=true;await submitForReview(show,st);sb.disabled=false;render()};bar.append(sb)}}
        else{const cp=mk('button',null,'Copy ChatGPT image prompts');cp.onclick=()=>copyText(promptBlock(show.brief),st,'Prompts copied: paste them into ChatGPT');bar.append(cp);if(stage==='needs-images'||stage==='offline')bar.append(imageRequestControls(show))}
        if(show.kind!=='photo'&&stage==='images'){const bd=mk('button','prim','Build final slides');bd.onclick=async()=>{bd.disabled=true;await buildFinalSlides(show,st);bd.disabled=false;render()};bar.append(bd)}
        if(show.kind!=='photo'&&stage==='finals'){const cm=mk('button',null,'Copy worker command');cm.onclick=()=>copyText('node tools/finish-post.mjs '+show.id,st,'Copied. The worker runs this to make the video and send it to your review.');bar.append(cm)}
        bar.append(st);host.append(bar);host.append(slidesView({only:show.id}));
        const det=mk('details','promptDetails');if(show.kind==='photo'){const lint=brandLint(show.brief,(window.MEIYA_DATA||{}).products);det.append(mk('summary',null,'Stony’s brand check · '+(lint.pass?'passes':lint.issues.length+' to fix')));[...lint.issues,...lint.notes].forEach(t=>det.append(mk('p','small',t)));show.slides.forEach(s=>det.append(mk('p','small','Slide '+s.n+': owner photograph, asset '+s.asset+' ('+s.photo+')')));det.append(mk('p','small',show.brief.provenance))}else{det.append(mk('summary',null,'Image prompts, one per slide'));show.slides.forEach(s=>det.append(mk('h4',null,'Slide '+s.n+': '+s.t),mk('p','small',s.prompt)))}host.append(det)}
      root.append(host);return}
    const c=deskCounts();if(!touched&&c.waiting===0&&c.production>0)filter='production';const tiles=mk('div','tiles');[['Waiting for you',c.waiting],['In production',c.production],['Approved',c.approved],['Posted',c.posted]].forEach(([k,v])=>{const t=mk('div','tile');t.append(mk('b',null,String(v)),mk('span',null,k));tiles.append(t)});
    const items=[...SHOWS.filter(s=>!campaignFor(s.id)).map(s=>({kind:'brief',id:s.id,show:s,order:s.day,bucket:'production'})),...wfCampaigns().map(p=>({kind:'camp',id:p.id,p,order:(SHOWS.find(s=>s.id===p.id)||{day:0}).day,bucket:p.status==='review'?'review':['queued','publishing','scheduled','uncertain'].includes(p.status)?'queue':p.status==='rework'?'rework':'posted'}))];
    const FILTERS=[['review','Waiting for you'],['production','In production'],['queue','Approved'],['rework','Sent back'],['posted','Posted'],['all','All']];
    const segs=mk('div','segs flat');FILTERS.forEach(([k,l])=>{const b=mk('button',null,l);b.setAttribute('aria-pressed',String(k===filter));b.onclick=()=>{filter=k;touched=true;render()};segs.append(b)});
    const head=mk('div','dhead');head.append(tiles,mk('p','small','Posts made from your real photographs go straight to “Send to my review”. Old AI-picture concepts stay on hold under the brand guide. Nothing posts until you approve.'),segs);const requestAll=mk('button',null,'Request all missing images'),allStatus=mk('p','small');allStatus.setAttribute('aria-live','polite');requestAll.onclick=async()=>{requestAll.disabled=true;let count=0;try{if(!await refreshBriefs())throw Error('Local server unavailable');for(const s of SHOWS){if(s.kind==='photo'||campaignFor(s.id)||stageOf(s)!=='needs-images')continue;const j=await queueImages(s);count+=j.missing.length;}allStatus.textContent=count?'Image requests saved ('+count+' images). Waiting for ChatGPT worker; nothing posted.':'No missing images to request.';}catch(e){allStatus.textContent='Saved requests remain queued. '+e.message;}requestAll.disabled=false;};head.append(requestAll,allStatus);
    const grid=mk('div','dgrid'),list=items.filter(i=>filter==='all'||i.bucket===filter).sort((a,b)=>a.order-b.order);
    if(!list.length)grid.append(mk('p','empty',filter==='review'?'Nothing is waiting for you right now. Check “In production” to see what is being made.':'Nothing here yet.'));
    list.forEach(it=>{const card=mk('article','pcard'),body=mk('div','pbody');card.dataset.id=it.id;let open;
      if(it.kind==='brief'){const s=it.show,th=mk('canvas');th.width=162;th.height=288;th.className='pthumb';th.dataset.id=s.id;th.setAttribute('aria-label','First slide of '+s.name);renderSlide(th.getContext('2d'),s.slides[0],162,288);
        body.append(mk('span','badge st-submitted',stageLabel(s)),mk('h3',null,s.name),mk('p','small','Submitted by '+s.by+' · '+roleOf(s.by)+' · research by '+s.brief.stages.research+', brief by '+s.brief.stages.brief+(s.kind==='photo'?' · real photographs':'')),mk('p','small',dateLabel(s)+' · '+s.time+' · '+s.account),mk('p','phook','“'+s.slides[0].t+'”'));
        const row=mk('div','actions');open=mk('button','prim','Open');open.onclick=()=>{cur={id:s.id};render()};row.append(open);if(s.kind==='photo'){const st2=mk('p','small');if(['images','finals'].includes(stageOf(s))){const sb=mk('button',null,'Send to my review');sb.onclick=async()=>{sb.disabled=true;await submitForReview(s,st2);render()};row.append(sb)}body.append(row,st2)}else{const cp=mk('button',null,'Copy ChatGPT prompts');cp.onclick=()=>copyText(promptBlock(s.brief),cp,'Copied');row.append(cp);body.append(row);if(stageOf(s)==='needs-images')body.append(imageRequestControls(s))}card.append(th,body);th.onclick=open.onclick}
      else{const p=it.p,img=mk('img');img.className='pthumb';img.src=p.images[0];img.alt='First image of '+p.title;
        body.append(mk('span','badge st-'+(p.status==='review'?'submitted':p.status==='published'?'posted':p.status==='rework'?'rework':'approved'),CAMPAIGN_LABEL[p.status]||p.status),mk('h3',null,p.title),mk('p','small','Submitted by '+(p.submittedBy||'James')+' · '+roleOf(p.submittedBy||'James')),mk('p','small',p.account+' · revision '+p.revision),mk('p','phook','“'+p.title+'”'));
        const row=mk('div','actions'),note=mk('p','small');open=mk('button','prim','Open');open.onclick=()=>{cur={id:p.id};render()};const ap=mk('button',null,'Approve');ap.disabled=p.status!=='review';ap.onclick=async()=>{ap.disabled=true;note.textContent='Saving exact revision for the worker…';const err=await approve(p);if(err){note.textContent=err;ap.disabled=false}else render()};row.append(open,ap);body.append(row,note);card.append(img,body);img.onclick=open.onclick}
      grid.append(card)});
    root.append(head,grid)};
  (async()=>{await refreshBriefs();try{await workflowRefresh()}catch{}render();timer=setInterval(async()=>{if(!root.isConnected){clearInterval(timer);return}const was=JSON.stringify([briefInfo,imageRequests]);await refreshBriefs();if(JSON.stringify([briefInfo,imageRequests])!==was)render()},8000)})();
  render();return root}
function ownerRight(){return deskView()}

/* ---- Sam: what the worker has been asked to post ---- */
function queueView(){const root=mk('div','queue');
  root.append(mk('p','small','Sam’s list is what you approved. This is a checklist, not a poster: the ChatGPT worker sends queued posts to Metricool when it runs. No new accounts exist yet; @matchastudy56 is the first account.'));
  const list=wfCampaigns().filter(p=>['queued','publishing','scheduled','published','uncertain'].includes(p.status));
  if(!list.length){root.append(mk('p','empty','Nothing is queued. Approve a post on your desk and it appears here.'));return root}
  list.forEach(p=>{const card=mk('section','card qcard'),row=mk('div','actions'),stat=mk('span','small'),pk=mk('button',null,'Download post package'),cp=mk('button',null,'Copy caption'),cl=mk('button',null,'Copy tagged link');
    pk.onclick=()=>downloadCampaignPackage(p,stat);cp.onclick=()=>copyText(p.caption,stat,'Caption copied');cl.onclick=()=>copyText(taggedLink({id:p.id,account:p.account}),stat,'Tagged link copied');
    row.append(pk,cp,cl,stat);card.append(mk('h3',null,p.title),mk('p','small',CAMPAIGN_LABEL[p.status]+' · '+p.account+' · submitted by '+(p.submittedBy||'James')),mk('p','small',p.error||''),row);root.append(card)});
  return root}

