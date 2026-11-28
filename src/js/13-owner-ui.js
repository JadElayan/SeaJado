'use strict';
/* ---------- Your desk, redesigned (owner feedback 2026-11-18: "easier to understand when you click in") ----------
   Three tabs: To do (a short checklist), Posts (one big card per post, with a step bar) and Results (a card per posted post).
   Everything else (agency map, campaign records, the full status board, messages for ChatGPT and Claude) lives under "How it works".
   Plain words only. All actions reuse the same server routes as before; nothing here posts or approves on its own. */
const OW_STEPS=['Idea','Slides','Your review','Posted','Results'];
const OW_STEP_OF={facts:0,research:0,brief:0,brand:0,slides:1,approval:2,publish:3,results:4};
let owTab='todo',owFocus=null;
const owShow=id=>SHOWS.find(s=>s.id===id);
/* words on the picture (default) or typed in TikTok: the owner's choice per post, applied to the slides drawn here */
let owPrefs={};
const owShopLive=()=>{const o=((window.MEIYA_DATA||{}).products||{}).offers||{};return!!(o.tiktokShop&&o.tiktokShop.live)};
const owShopOn=s=>owShopLive()&&s.brief.account==='@matchastudy56'&&((owPrefs[s.id]||owPrefs[s.brief.variantOf]||{}).shop!==false);
function owApplyPrefs(){for(const s of SHOWS){const id=s.brief.variantOf||s.id,pr=owPrefs[s.id]||owPrefs[id]||{},m=pr.textMode||s.brief.textMode||'picture',shop=owShopOn(s);s.brief.textMode=m;s.slides.forEach(x=>{x.textMode=m;if(x._t0===undefined){x._t0=x.t;x._s0=x.s}x.t=shop?shopWords(x._t0):x._t0;x.s=x._s0&&(shop?shopWords(x._s0):x._s0)});if((owPrefs[s.id]||{}).caption)s.brief.caption=owPrefs[s.id].caption}}
async function owLoadPrefs(){if(!/^https?:$/.test(location.protocol)){owApplyPrefs();return}try{owPrefs=(await (await fetch('/api/post-prefs',{cache:'no-store'})).json()).prefs||{};owApplyPrefs()}catch{}}
const owCamp=id=>(workflowData?.campaigns||[]).find(c=>c.id===id&&c.status!=='removed');
const owWords=(show,camp)=>{if(camp&&Array.isArray(camp.tiktokText))return camp.tiktokText;const b=show&&show.brief;if(!b||!textInApp(b))return null;return show.slides.map(x=>[x.t,x.s].filter(Boolean).join(' / '))};
const owSelfPost=(show,camp)=>camp?ownerPosts(camp):!!(show&&show.brief&&textInApp(show.brief));
function owNextRun(){const n=new Date(),t=new Date(n);t.setHours(18,0,0,0);return n<t?'today at 6 p.m.':'tomorrow at 6 p.m.'}
/* one plain sentence for where a post is */
function owStatus(p,show,camp){const c=camp,cs=c&&c.status;
  if(cs==='review')return['Waiting for you','Look through the slides, then approve, send back or remove it.','you'];
  if(cs==='rework')return['Sent back','You asked for changes'+(c.feedback?': “'+c.feedback+'”':'')+'. Claude and James are fixing it.','wait'];
  if(cs==='queued')return owSelfPost(show,c)?['Approved · you post this one','Post it in TikTok, type the words on each slide, then press “Mark as posted”.','you']:['Approved','ChatGPT posts it '+owNextRun()+'. You can undo until then.','wait'];
  if(cs==='publishing')return['Being posted','ChatGPT is uploading it right now.','wait'];
  if(cs==='scheduled'&&shopPost(c))return['Add the shop link','When TikTok notifies you: Add link → Products → '+((c.tiktok.products||[]).join(', ')||'the candle')+' → Post. Then press “Mark as posted”.','you'];
  if(cs==='scheduled')return['Scheduled','It is scheduled in Metricool and goes live soon.','wait'];
  if(cs==='uncertain')return['Check this one','It is not clear whether it posted. Look in Metricool before anything else.','you'];
  if(cs==='published')return['Posted',c.url?'Live on TikTok.':'Live.','done'];
  const st=p&&p.stages.find(s=>s.key==='slides');
  if(st&&st.state==='later')return['Hook test','Waits until the original has been live 3 days.','wait'];
  if(st&&st.by==='you')return['Ready for you','The slides are ready to make. Press the button to put it on your review list.','you'];
  if(st&&/scene|picture|image|photo/i.test(st.text||''))return['Pictures being made','ChatGPT makes the scene pictures on its next run ('+owNextRun()+').','wait'];
  if(st&&st.state==='unknown')return['Being made','Open the app with the launcher to see its exact state.','wait'];
  return['Being made',(st&&st.text)||'Being prepared.','wait']}
function owStepBar(p,camp){const ol=mk('ol','owSteps');let cur=p&&p.current?OW_STEP_OF[p.current]:5;if(camp&&camp.status==='published')cur=Math.max(cur,4);
  OW_STEPS.forEach((n,i)=>{const li=mk('li',i<cur?'done':i===cur?'now':'',n);if(i===cur)li.setAttribute('aria-current','step');ol.append(li)});ol.setAttribute('aria-label','Step '+(Math.min(cur,4)+1)+' of 5: '+OW_STEPS[Math.min(cur,4)]);return ol}
/* slides: real finished images once on your desk, otherwise drawn live from the brief */
function owSlides(show,camp,size){const strip=mk('div','owStrip'),w=size||150,h=Math.round(w*16/9);
  if(camp&&camp.images&&camp.images.length){camp.images.forEach((u,i)=>{const img=mk('img');img.src=u;img.alt='Slide '+(i+1);img.loading='lazy';img.width=w;img.height=h;strip.append(img)});return strip}
  if(!show)return strip;const draw=()=>{if(!strip.isConnected&&strip.dataset.drawn){window.removeEventListener('meiya-bg',draw);return}strip.dataset.drawn='1';strip.querySelectorAll('canvas').forEach((cv,i)=>renderSlide(cv.getContext('2d'),show.slides[i],w*2,h*2))};
  show.slides.forEach((s,i)=>{const cv=mk('canvas');cv.width=w*2;cv.height=h*2;cv.style.width=w+'px';cv.style.height=h+'px';cv.setAttribute('role','img');cv.setAttribute('aria-label','Slide '+(i+1)+': '+(s.t||''));strip.append(cv)});
  draw();window.addEventListener('meiya-bg',draw);return strip}
/* item 6: the post at its real TikTok size, one slide at a time */
function owPhone(show,camp){const words=owWords(show,camp)||[],n=camp&&camp.images&&camp.images.length?camp.images.length:show?show.slides.length:0;if(!n)return;let i=0;
  const back=mk('div','owModal'),phone=mk('div','owPhone'),screen=mk('div','owScreen'),cap=mk('p','owCap',(camp||show.brief||{}).caption||''),over=mk('div','owWordsOver'),dots=mk('div','owDots'),bar=mk('div','owPhoneBar'),prev=mk('button',null,'‹ Back'),next=mk('button','prim','Next ›'),close=mk('button',null,'Close');
  back.setAttribute('role','dialog');back.setAttribute('aria-modal','true');back.setAttribute('aria-label','Phone preview');
  const cv=mk('canvas');cv.width=1080;cv.height=1920;const img=mk('img');img.alt='';
  const show1=()=>{screen.replaceChildren();if(camp&&camp.images&&camp.images.length){img.src=camp.images[i];screen.append(img)}else{renderSlide(cv.getContext('2d'),show.slides[i],1080,1920);screen.append(cv)}
    over.textContent=words[i]||'';over.hidden=!words[i];screen.append(over,cap);[...dots.children].forEach((d,k)=>d.className=k===i?'on':'');prev.disabled=i===0;next.disabled=i===n-1};
  for(let k=0;k<n;k++)dots.append(mk('span'));
  const onBg=()=>{if(!back.isConnected){window.removeEventListener('meiya-bg',onBg);return}show1()};window.addEventListener('meiya-bg',onBg);
  const shut=()=>{back.remove();window.removeEventListener('keydown',key,true)};const key=e=>{if(['Escape','ArrowLeft','ArrowRight'].includes(e.key)){e.stopImmediatePropagation();e.preventDefault()}if(e.key==='Escape')shut();if(e.key==='ArrowRight'&&i<n-1){i++;show1()}if(e.key==='ArrowLeft'&&i>0){i--;show1()}};
  prev.onclick=()=>{i--;show1()};next.onclick=()=>{i++;show1()};close.onclick=shut;back.onclick=e=>{if(e.target===back)shut()};window.addEventListener('keydown',key,true);
  bar.append(prev,dots,next);phone.append(screen);const side=mk('div','owPhoneSide');side.append(mk('h3',null,'What followers will see'),mk('p','small',words.length?'The white words are a preview of what you type with TikTok’s text tool. They are not in the picture.':'Each slide at its real TikTok size.'),bar,close);
  back.append(phone,side);document.body.append(back);show1();next.focus()}
/* the big post card (item 4) */
function owCard(p,show,camp,variants,redraw){const card=mk('section','owCard'),[label,line,who]=owStatus(p,show,camp);card.dataset.post=p?p.id:camp.id;
  const head=mk('div','owHead'),title=(camp&&camp.title)||(show&&show.name)||(p&&p.title)||'';
  head.append(mk('span','owBadge '+who,label),mk('h3',null,'“'+title+'”'),mk('p','small',((camp&&camp.account)||(show&&show.brief.account)||'')+(show&&show.brief.products?' · No.'+show.brief.products.join(', No.'):'')));
  card.append(head,owStepBar(p,camp),mk('p','owLine',line));
  const strip=owSlides(show,camp);card.append(strip);
  if(show&&!camp&&!show.brief.variantOf&&(ACCOUNTS[show.brief.account]||{}).voice==='creator'){const app=show.brief.textMode==='app',sw=mk('div','owSwitch'),st=mk('span','small');
    const opt=(mode,label)=>{const b=mk('button',null,label);b.setAttribute('aria-pressed',String((mode==='app')===app));b.onclick=async()=>{if((mode==='app')===app)return;sw.querySelectorAll('button').forEach(x=>x.disabled=true);const err=await postAction('post-prefs',{id:show.id,textMode:mode});if(err){st.textContent=location.protocol==='file:'?'Open the app with the launcher to change this.':err;sw.querySelectorAll('button').forEach(x=>x.disabled=false);return}owPrefs[show.id]={...(owPrefs[show.id]||{}),textMode:mode};owApplyPrefs();redraw()};return b};
    sw.append(mk('span','owSwLabel','Words:'),opt('picture','On the picture · ChatGPT posts it'),opt('app','I’ll type them in TikTok'),st);card.append(sw);
    if(owShopLive()){const on=owShopOn(show),sh=mk('div','owSwitch'),st2=mk('span','small');const o2=(val,label)=>{const b=mk('button',null,label);b.setAttribute('aria-pressed',String(val===on));b.onclick=async()=>{if(val===on)return;sh.querySelectorAll('button').forEach(x=>x.disabled=true);const err=await postAction('post-prefs',{id:show.id,shop:val});if(err){st2.textContent=location.protocol==='file:'?'Open the app with the launcher to change this.':err;sh.querySelectorAll('button').forEach(x=>x.disabled=false);return}owPrefs[show.id]={...(owPrefs[show.id]||{}),shop:val};owApplyPrefs();redraw()};return b};
      sh.append(mk('span','owSwLabel','TikTok Shop:'),o2(true,'Product link · you tap Post in TikTok'),o2(false,'No link · ChatGPT posts it (link in bio)'),st2);card.append(sh)}}
  const words=owWords(show,camp);if(words){const box=mk('div','owWords'),ol=mk('ol'),cs=mk('span','small'),cp=mk('button',null,'Copy the words');words.forEach(t=>ol.append(mk('li',null,t)));cp.onclick=()=>copyText(words.join('\n'),cs,'Copied');box.append(mk('h4',null,'Words to type in TikTok'),ol,cp,cs);card.append(box)}
  const cap=(camp&&camp.caption)||(show&&show.brief.caption);if(cap){const capBox=mk('div','owCapBox'),cp=mk('p','owCaption',cap),cs=mk('p','small');cs.setAttribute('aria-live','polite');capBox.append(mk('h4',null,'Caption (posted with the hashtags)'),cp);
    const editable=!camp||['review','rework'].includes(camp.status);
    if(editable&&show){const eb=mk('button',null,'Edit caption');eb.onclick=()=>{const ta=mk('textarea');ta.value=cap;ta.setAttribute('aria-label','Caption');ta.rows=4;const sv=mk('button','prim','Save caption'),cn=mk('button',null,'Cancel'),row=mk('div','owActs');
        sv.onclick=async()=>{sv.disabled=true;cs.textContent='Checking…';try{const r=await fetch('/api/caption',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:show.id,caption:ta.value})}),d=await r.json().catch(()=>({error:'Unknown action'}));if(!r.ok)throw Error(friendlyError(d.error));owPrefs[show.id]={...(owPrefs[show.id]||{}),caption:d.caption};owApplyPrefs();if(typeof workflowRefresh==='function')await workflowRefresh();redraw()}catch(e){cs.textContent=location.protocol==='file:'?'Open the app with the launcher to edit captions.':e.message;sv.disabled=false}};
        cn.onclick=()=>redraw();row.append(sv,cn);capBox.replaceChildren(mk('h4',null,'Caption (posted with the hashtags)'),ta,row,cs);ta.focus()};capBox.append(eb)}
    const tk=camp&&camp.tiktok,ai=tk?tk.aiLabel:(show&&show.brief.aiDisclosure!==false),title=tk?tk.title:show&&String((show.slides[0]||{}).t||'').slice(0,90);
    const shopOn=camp?shopPost(camp):show&&owShopOn(show);capBox.append(mk('p','owTk','On TikTok: title “'+title+'” · caption and hashtags as above · auto music on · comments on · AI label '+(ai?'on':'off')+(shopOn?' · product link: you add it when TikTok notifies you':'')));card.append(capBox,cs)}
  const acts=mk('div','owActs'),note=mk('p','small');note.setAttribute('aria-live','polite');
  const btn=(txt,cls,fn)=>{const b=mk('button',cls,txt);b.onclick=async()=>{b.disabled=true;note.textContent='';const err=await fn(b);if(err){note.textContent=err;note.className='workflowNotice'}b.disabled=false;if(!err)redraw()};acts.append(b);return b};
  const cs=camp&&camp.status;
  if(show&&(show.slides.length)){const pv=mk('button',null,'See it on a phone');pv.onclick=()=>owPhone(show,camp);acts.append(pv)}else if(camp&&camp.images&&camp.images.length){const pv=mk('button',null,'See it on a phone');pv.onclick=()=>owPhone(null,camp);acts.append(pv)}
  if(!camp&&p&&p.stages.some(s=>s.key==='slides'&&s.by==='you'&&p.current==='slides'))btn('Make slides and send to my review','prim big',async()=>{const ok=await submitForReview(show,note);return ok?null:(note.textContent||'Could not make the slides.')});
  if(cs==='review'){btn('Approve','prim big',async()=>{if(!confirm('Approve “'+title+'”? '+(owSelfPost(show,camp)?'You then post it yourself in TikTok.':'ChatGPT posts it '+owNextRun()+'. You can undo until then.')))return'';return postAction('approve',{id:camp.id,revision:camp.revision})});
    btn('Send back','big',async()=>{const t=prompt('What should change?');if(!t||!t.trim())return'';return postAction('feedback',{id:camp.id,note:t.trim()})})}
  if(cs==='scheduled'&&shopPost(camp))btn('Mark as posted','prim big',async()=>{const url=prompt('Paste the TikTok link of the post (after you added the product link and posted):');if(!url)return'';return postAction('posted',{id:camp.id,url:url.trim()})});
  if(cs==='queued'&&owSelfPost(show,camp))btn('Mark as posted','prim big',async()=>{const url=prompt('Paste the TikTok link of the post you made:');if(!url)return'';return postAction('posted',{id:camp.id,url:url.trim()})});
  if(cs==='queued')btn('Undo approval','big',()=>postAction('withdraw',{id:camp.id}));
  if(['review','rework','queued'].includes(cs))btn('Remove','danger big',async()=>{if(!confirm('Remove “'+title+'”? It will never be posted.'))return'';return postAction('remove',{id:camp.id,note:'Removed from the desk'})});
  if(!camp&&show){const rm=mk('button','danger big','Remove');rm.onclick=async()=>{if(!confirm('Remove “'+title+'”'+(variants&&variants.length?' and its hook tests':'')+'? It will never be posted.'))return;rm.disabled=true;try{const r=await fetch('/api/briefs/remove',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:show.id,note:'Removed from the desk'})}),d=await r.json().catch(()=>({error:'Unknown action'}));if(!r.ok)throw Error(friendlyError(d.error));location.reload()}catch(e){rm.disabled=false;note.textContent=location.protocol==='file:'?'Start the app with the launcher to remove posts.':friendlyError(e.message)}};acts.append(rm)}
  if(cs==='published'&&camp.url){const a=mk('a','owLink','Open on TikTok');a.href=camp.url;a.target='_blank';a.rel='noopener';acts.append(a)}
  card.append(acts,note);
  /* hook tests sit inside their original (item 4) */
  if(variants&&variants.length){const d=mk('details','owVariants');d.append(mk('summary',null,variants.length+' hook test'+(variants.length>1?'s':'')+' (another first line, tried later)'));variants.forEach(v=>{const vc=owCamp(v.id),[vl,vline]=owStatus(agency&&agency.posts.find(x=>x.id===v.id),v,vc);d.append(mk('p',null,'Hook '+(v.brief.hookLetter||'B')+': “'+v.slides[0].t+'” · '+vl+(vc&&vc.status==='review'?'':' · '+vline)))});card.append(d)}
  if(show&&show.brief.thinking){const d=mk('details','owWhy'),t=show.brief.thinking;d.append(mk('summary',null,'Why this post'),mk('p',null,'For: '+t.audience),mk('p',null,'Why they stop: '+t.whyStop),mk('p',null,'Why they buy: '+t.whyBuy));card.append(d)}
  return card}
/* Posts tab: grouped by what they need, old drafts hidden (item 7) */
function owPostsView(){const root=mk('div','owPosts');const draw=()=>{root.replaceChildren();
    const a=agency,posts=a?a.posts:[],seen=new Set(),groups={you:[],ready:[],make:[],approved:[],posted:[]},hidden=[];
    const originals=SHOWS.filter(s=>!s.brief.variantOf);
    for(const show of originals){const p=posts.find(x=>x.id===show.id),camp=owCamp(show.id),vars=SHOWS.filter(v=>v.brief.variantOf===show.id);seen.add(show.id);vars.forEach(v=>seen.add(v.id));
      if(p&&p.lint&&!p.lint.pass&&!camp){hidden.push(show);continue}
      const cs=camp&&camp.status,[,,who]=owStatus(p,show,camp),g=cs==='published'?'posted':['queued','publishing','scheduled'].includes(cs)?'approved':cs==='review'||cs==='uncertain'?'you':who==='you'?'ready':'make';
      groups[g].push(()=>owCard(p,show,camp,vars,draw))}
    for(const c of (workflowData?.campaigns||[]).filter(c=>c.status!=='removed'&&!seen.has(c.id))){const p=posts.find(x=>x.id===c.id),g=c.status==='published'?'posted':['queued','publishing','scheduled'].includes(c.status)?'approved':c.status==='review'||c.status==='uncertain'?'you':'make';groups[g].push(()=>owCard(p,null,c,[],draw))}
    const sec=[['you','Waiting for you'],['ready','Ready to send to your review'],['approved','Approved'],['make','Being made'],['posted','Posted']];
    const chips=mk('div','owChips');sec.forEach(([k,n])=>{const b=mk('button',null,n+' · '+groups[k].length);b.disabled=!groups[k].length;b.onclick=()=>root.querySelector('[data-group="'+k+'"]')?.scrollIntoView({behavior:'smooth',block:'start'});chips.append(b)});root.append(chips);
    for(const [k,n] of sec){if(!groups[k].length)continue;const s=mk('section','owGroup');s.dataset.group=k;s.append(mk('h2',null,n+' ('+groups[k].length+')'));groups[k].forEach(f=>s.append(f()));root.append(s)}
    if(hidden.length){const d=mk('details','owHidden');d.append(mk('summary',null,hidden.length+' draft'+(hidden.length>1?'s':'')+' hidden: Claude is fixing '+(hidden.length>1?'them':'it')));hidden.forEach(s=>{const p=posts.find(x=>x.id===s.id);d.append(mk('p','small','“'+s.name+'”: '+(p&&p.lint.issues[0]||'')))});root.append(d)}
    if(!Object.values(groups).some(g=>g.length))root.append(mk('p','small','No posts yet. Claude writes the next ones.'));
    if(owFocus){const el2=root.querySelector('[data-post="'+owFocus+'"]');owFocus=null;if(el2)requestAnimationFrame(()=>el2.scrollIntoView({block:'start'}))}};
  draw();Promise.all([workflowRefresh().catch(()=>{}),refreshBriefs().catch(()=>{}),agencyRefresh(),owLoadPrefs()]).then(draw);return root}
/* Ideas for you (who × candle × moment) and the holiday planner, on the To do tab */
const owFmtDate=d=>d?new Date(d+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'}):'date to set';
function owIdeasBlock(a,redraw){const wrap=mk('div','owIdeasWrap'),plan=a.plan;if(!plan)return wrap;
  const pick=plan.toDecide.slice(0,4),chosen=plan.chosen;
  const sec=mk('section','owIdeas');sec.append(mk('h2',null,'Ideas for you'),mk('p','small','Pick the ones you like. Claude writes a post only for ideas you choose, and keeps your desk at 3 posts or fewer.'));
  if(!pick.length)sec.append(mk('p','small','No new ideas right now. More open up as each holiday gets closer.'));
  const grid=mk('div','owIdeaGrid');pick.forEach(i=>{const c=mk('div','owIdea'),st=mk('span','small');
    c.append(mk('span','owBadge',i.moment+' · '+owFmtDate(i.postBy||i.date)),mk('h3',null,'“'+i.hook+'”'),mk('p','small','For '+i.who+' · '+i.candleNames.join(', ')));
    const ol=mk('ol','owIdeaSlides');i.slides.forEach(t=>ol.append(mk('li',null,t)));c.append(ol);
    if(i.photos&&i.photos.length)c.append(mk('p','owNeed','Photo needed: '+i.photos.join(', ')));
    const acts=mk('div','owActs'),go=(action)=>async()=>{acts.querySelectorAll('button').forEach(b=>b.disabled=true);const err=await postAction('ideas',{id:i.id,action});if(err){st.textContent=location.protocol==='file:'?'Open the app with the launcher to choose ideas.':err;acts.querySelectorAll('button').forEach(b=>b.disabled=false);return}await agencyRefresh();redraw()};
    const mkb=mk('button','prim big','Make this'),sk=mk('button','big','Skip');mkb.onclick=go('make');sk.onclick=go('skip');acts.append(mkb,sk);c.append(acts,st);grid.append(c)});
  sec.append(grid);
  if(chosen.length){const d=mk('div','owChosen');d.append(mk('h3',null,'You chose ('+chosen.length+')'));chosen.forEach(i=>{const row=mk('p',null,'“'+i.hook+'” · '+i.moment+' · Claude writes it when there is room on your desk. '),u=mk('button',null,'Undo');u.onclick=async()=>{u.disabled=true;await postAction('ideas',{id:i.id,action:'undo'});await agencyRefresh();redraw()};row.append(u);d.append(row)});sec.append(d)}
  wrap.append(sec);
  /* holiday planner */
  const cal=mk('section','owCal');cal.append(mk('h2',null,'Coming up'));const ul=mk('ul','owCalList');
  plan.calendar.slice(0,8).forEach(m=>{const li=mk('li'),when=mk('div','owWhen');when.append(mk('b',null,owFmtDate(m.date)),mk('span',null,m.daysAway==null?'':m.daysAway===0?'today':m.daysAway===1?'tomorrow':'in '+m.daysAway+' days'));
    const body=mk('div');body.append(mk('h4',null,m.name),mk('p','small',m.needs||m.why));const tags=mk('p','owCalIdeas');m.ideas.forEach(i=>tags.append(mk('span','owTag '+i.status,'“'+i.hook+'” · '+({open:'pick now',chosen:'chosen',made:'on your desk',posted:'posted',skipped:'skipped',upcoming:'opens soon',past:'passed','needs-you':'needs your answer',blocked:'offer not live',later:'date to set'}[i.status]||i.status))));body.append(tags);li.append(when,body);ul.append(li)});
  cal.append(ul);wrap.append(cal);return wrap}
/* To do tab: a short checklist (item 2) */
function owTodoView(go){const root=mk('div','owTodo');const draw=()=>{root.replaceChildren();if(!agency){root.append(mk('p','small','Working out today’s list…'));return}const a=agency;
    const items=a.you.map(t=>{const show=t.post?owShow(t.post):null,title=t.title||(show&&show.name)||'';let text=t.text,label=t.action&&t.action.label,run=null;
      if(t.action&&t.action.type==='review'){text='Review “'+title+'”';label='Review';run=()=>{owFocus=t.post;go('posts')}}
      else if(t.action&&t.action.type==='submit'){text='Send “'+title+'” to your review';label='Make slides';run=async st=>{if(show)await submitForReview(show,st)}}
      else if(t.action&&t.action.type==='posted'){text='Post “'+title+'” in TikTok, then paste the link';label='Mark as posted';run=async st=>{const url=prompt('Paste the TikTok link of the post you made:');if(url){const err=await postAction('posted',{id:t.action.id,url:url.trim()});st.textContent=err||'Marked as posted.'}}}
      else if(t.stage==='publish'&&t.state==='blocked'){text=(title?'“'+title+'”: ':'')+t.text;label='Open it';run=()=>{owFocus=t.post;go('posts')}}
      else if(t.action){const old=t.action;run=async st=>{if(old.type==='open-desk'){const i=team.findIndex(x=>x.name===old.desk);if(i>=0)visit(i)}else if(old.type==='log-verified')st.textContent=logVerifiedPosts();else if(old.type==='bio'){copyText(old.link,st,'Copied. Paste it into TikTok → Edit profile → Website.');try{localStorage.setItem('meiya-bio-v1',JSON.stringify([...bioDone(),old.id]))}catch{}}}}
      return{text,label,run,more:t.blocks}});
    root.append(mk('h2',null,items.length?items.length+(items.length===1?' thing':' things')+' to do':'Nothing to do right now'));
    if(!agencyOnline)root.append(mk('p','owWarn','Preview only: open the app with the launcher to see your real list.'));
    {const lu=window.meiyaVersion&&window.meiyaVersion.lastUpdate;if(lu&&lu.status==='skipped')root.append(mk('p','owWarn','The app could not update itself when it started: '+lu.reason))}
    const ul=mk('ul','owList');items.forEach(it=>{const li=mk('li'),st=mk('span','small');li.append(mk('span','owBox'),mk('p',null,it.text));if(it.more)li.append(mk('p','small',it.more));if(it.run){const b=mk('button','prim big',it.label||'Open');b.onclick=async()=>{b.disabled=true;await it.run(st);await agencyRefresh();if(root.isConnected)draw()};li.append(b)}li.append(st);ul.append(li)});root.append(ul);
    if(!items.length)root.append(mk('p','small','Posts waiting for you, photos to check and anything to post yourself will show up here.'));
    root.append(owIdeasBlock(a,draw));
    /* what happens without you */
    const side=mk('section','owSoon'),wn=a.worker.length,cn=a.claude.length;side.append(mk('h3',null,'Happening without you'),mk('p',null,'ChatGPT: '+(wn?wn+' job'+(wn>1?'s':'')+' '+owNextRun()+' (posting, sales, pictures, drafts).':'nothing queued.')),mk('p',null,'Claude: '+(cn?cn+' thing'+(cn>1?'s':'')+' to write or fix.':'nothing open.')));
    const ws=mk('span','small'),w=mk('button',null,'Copy message for ChatGPT'),c=mk('button',null,'Copy message for Claude');w.onclick=()=>copyText(workerPrompt(a),ws,'Copied. Paste it into ChatGPT on this computer.');c.onclick=()=>copyText(claudePrompt(a),ws,'Copied. Paste it into a Claude chat with the repository.');const row=mk('div','owActs');row.append(w,c);side.append(row,ws);root.append(side)};
  draw();agencyRefresh().then(draw);const timer=setInterval(()=>{if(!root.isConnected){clearInterval(timer);return}agencyRefresh().then(draw)},15000);return root}
/* Results tab: a simple card per posted post (item 9) */
function owResultsView(go){const root=mk('div','owResults'),rows=loadPosts().filter(r=>r.views||r.url),week=Date.now()-7*864e5;
  const recent=rows.filter(r=>r.date&&new Date(r.date).getTime()>=week),pool=recent.length?recent:rows,best=pool.slice().sort((x,y)=>(y.orders||0)-(x.orders||0)||(y.saves||0)/(y.views||1)-(x.saves||0)/(x.views||1)||(y.views||0)-(x.views||0))[0];
  root.append(mk('h2',null,'How posts did'));if(!rows.length)root.append(mk('p','small','No numbers yet. ChatGPT reads views, likes and saves from Metricool 1–2 days after a post goes live.'));
  const card=(r,isBest)=>{const c=mk('section','owRes'+(isBest?' best':''));if(isBest)c.append(mk('span','owBadge done',recent.length?'Best post this week':'Best post so far'));c.append(mk('h3',null,r.hook||r.show||r.id),mk('p','small',(r.account||'')+(r.date?' · '+r.date:'')));
    const g=mk('div','owNums');[['Views',r.views],['Likes',r.likes],['Saves',r.saves],['Orders',r.orders]].forEach(([k,v])=>{const d=mk('div');d.append(mk('b',null,v==null?'–':Number(v).toLocaleString()),mk('span',null,k));g.append(d)});c.append(g);
    if(r.url){const a=mk('a','owLink','Open on TikTok');a.href=r.url;a.target='_blank';a.rel='noopener';c.append(a)}return c};
  if(best)root.append(card(best,true));rows.filter(r=>r!==best).sort((x,y)=>String(y.date||'').localeCompare(String(x.date||''))).forEach(r=>root.append(card(r,false)));
  const full=mk('button',null,'Open the full tracker (compare by hook, pillar, account…)');full.onclick=()=>root.replaceChildren(trackerView());root.append(full);return root}
/* How it works: the detailed views, out of the way */
function owHowView(){const root=mk('div','owHow'),segs=mk('div','segs'),host=mk('div');
  [['Full status board',todayView],['Agency map',agencyMapView],['Campaign records',campaignWorkflowView],['Old desk',deskView]].forEach(([n,v],k)=>{const b=mk('button',null,n);b.setAttribute('aria-pressed',String(k===0));b.onclick=()=>{[...segs.children].forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');host.replaceChildren(v())};segs.append(b)});
  root.append(mk('p','small','The detailed views: every post desk by desk, what each desk does, and the saved records.'),segs,host);host.append(todayView());return root}
ownerRight=function(){const root=mk('div','ownerRight owRoot'),tabs=mk('div','segs owTabs'),host=mk('div','host'),foot=mk('div','owFoot'),how=mk('button','owHowBtn','How it works');
  const go=k=>{owTab=k;[...tabs.children].forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.k===k)));how.setAttribute('aria-pressed',String(k==='how'));host.replaceChildren(k==='todo'?owTodoView(go):k==='posts'?owPostsView():k==='results'?owResultsView(go):owHowView());host.scrollTop=0};
  [['todo','To do'],['posts','Posts'],['results','Results']].forEach(([k,n])=>{const b=mk('button',null,n);b.dataset.k=k;b.onclick=()=>go(k);tabs.append(b)});
  how.onclick=()=>go('how');foot.append(how);root.append(tabs,host,foot);go(owTab==='how'?'todo':owTab);return root};
openDeskTab=function(name){const map={Desk:'posts',Today:'todo',Results:'results',Posts:'posts'},b=document.querySelector('.owTabs button[data-k="'+(map[name]||'todo')+'"]');if(b)b.click()};
/* the left panel: date, how many things to do, next posting time (item 8) */
const owPrevProfile=profile;profile=function(i){owPrevProfile(i);if(i!==OWNER)return;const lb=el('leftBody'),who=lb.querySelector('.who');lb.replaceChildren(who);el('leftTitle').textContent='Your desk';el('rightTitle').textContent='Meiya posts';const bd=who&&who.querySelector('.badge');if(bd)bd.textContent='OWNER';
  const box=mk('div','owLeft'),fill=()=>{box.replaceChildren();const a=agency,c=workflowData?.campaigns||[],n=a?a.you.length:0,q=workflowData?.quota;
    box.append(mk('p','owDate',new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})),mk('p','owBig',a?(n?n+(n===1?' thing':' things')+' to do':'Nothing to do'):'…'));
    const g=mk('div','owNums');[['Waiting for you',c.filter(x=>x.status==='review').length],['Approved',c.filter(x=>['queued','publishing','scheduled'].includes(x.status)).length],['Posted',c.filter(x=>x.status==='published').length]].forEach(([k,v])=>{const d=mk('div');d.append(mk('b',null,String(v)),mk('span',null,k));g.append(d)});box.append(g);
    box.append(mk('p',null,'Next ChatGPT run: '+owNextRun()),mk('p','small','Posts with words typed in TikTok are posted by you.'+(q&&q.remaining!=null?' Metricool posts left this month: '+q.remaining+' of '+q.limit+'.':'')))};
  fill();lb.append(box);Promise.all([workflowRefresh().catch(()=>{}),agencyRefresh()]).then(()=>{if(box.isConnected)fill()})};
/* AgentCity: the product; the city, owner and business come from src/data/workspace.json */
(()=>{const w=(window.MEIYA_DATA||{}).workspace||{};if(!w.city)return;const c=document.getElementById('cityName');if(c)c.textContent=String(w.city).toUpperCase();document.title=(w.product||'AgentCity')+' · '+w.city})();
