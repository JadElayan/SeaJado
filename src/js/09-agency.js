'use strict';
/* ---------- THE AGENCY ENGINE ----------
   One pure function decides, from real files and saved records only, where every post is, what each desk has to do next,
   who is waiting on whom, and what the ChatGPT worker should do on its next run.
   The same code runs in the browser (office lines, desks, Today board) and in the local server (GET /api/agency, `worker-job tasks`).
   It never invents activity: a stage is "done" only when its file or record exists. */
const AGENCY_STAGES=[
  {key:'facts',agent:'liam',label:'Product facts'},
  {key:'research',agent:'kian',label:'Research'},
  {key:'brief',agent:'bilal',label:'Brief'},
  {key:'brand',agent:'stony',label:'Brand check'},
  {key:'slides',agent:'james',label:'Slides'},
  {key:'approval',agent:'owner',label:'Your approval'},
  {key:'publish',agent:'sam',label:'Posting'},
  {key:'results',agent:'marcus',label:'Results'}];
const AGENCY_EDGES=[
  ['liam','bilal','facts','Verified product facts'],
  ['kian','bilal','research','Cited research'],
  ['bilal','stony','brief','Brief for the brand check'],
  ['stony','james','brand','Brand-checked brief'],
  ['james','owner','slides','Finished slides for your review'],
  ['owner','sam','approval','Approved revision'],
  ['sam','marcus','publish','Published post'],
  ['marcus','bilal','results','Results for the next brief']];
const AGENCY_NAMES={liam:'Liam',kian:'Kian',bilal:'Bilal',stony:'Stony',james:'James',owner:'You',sam:'Sam',marcus:'Marcus',augustine:'Augustine',kaylee:'Kaylee'};
const AGENCY_LOCKED=['queued','publishing','scheduled','published','uncertain'];
/* From docs/brand/asset-manifest.json: shots that are (near-)copies of another. Two of them in one post look like a repeated frame. */
const AGENCY_DUPLICATES={11:10,15:14,18:17,19:14,26:25,27:24};
const AGENCY_BANNED_ASSETS={6:'stylised pour image (not a product fact)',7:'TikTok screenshot',8:'TikTok screenshot'};
const AGENCY_CLAIMS=[
  [/\d+\s?%\s?off|discount|on sale\b|\bsale\b(?! ?price)|coupon|promo code/i,'a discount'],[/palestine|gaza/i,'a donation recipient'],[/molly tea/i,'a third-party scent comparison'],
  [/\bheal|anxiety|stress relief|sleep better|therap|non-?toxic|clean[- ]burning|chemical[- ]free/i,'a health or safety claim'],
  [/best[- ]sell|sold out|#1\b|award/i,'a popularity claim'],[/\breviews?\b|customers? (say|love)|5[- ]star/i,'a customer review'],
  [/hand[- ]?poured|handmade|hand[- ]made|small[- ]batch/i,'a manufacturing claim']];

/* Phrases that read as filler. A post that leans on them says nothing specific about this candle. */
const AGENCY_SLOP=/elevate your|cozy vibes|vibes\b|perfect for (any|every)|indulge|transform your|self[- ]care|treat yourself|must[- ]have|game[- ]?changer|level up|obsessed|you need this|trust me|luxur(y|ious)|unforgettable|experience the|sanctuary|ambiance|aesthetic af|run don.?t walk/i;  /* "link in bio" is the owner's chosen call to action until TikTok Shop exists */
/* Hook tests: a brief may carry hookVariants (other slide-1 lines). Each becomes its own post with its own id and tagged link,
   identical except slide 1, so Marcus can compare like with like. A variant waits until the original has been live 3 days. */
const HOOK_LETTERS='BCD';
function expandBriefs(list){const out=[];for(const b of list||[]){out.push(b);(b.hookVariants||[]).slice(0,3).forEach((h,k)=>{const v=JSON.parse(JSON.stringify(b));delete v.hookVariants;
  v.id=b.id+'-h'+HOOK_LETTERS[k].toLowerCase();v.variantOf=b.id;v.hookLetter=HOOK_LETTERS[k];v.title=b.title+' · hook '+HOOK_LETTERS[k];v.day=(b.day||0)+3*(k+1);v.slides[0].t=h;
  v.hypothesis='Hook test: same post as '+b.id+' except slide 1 (“'+h+'”). '+(b.hypothesis||'');out.push(v)})}return out}
/* Reply drafts get the same claim and filler checks as posts, plus reply-specific limits. */
function replyCheck(text,products){const issues=[],t=String(text||'');
  if(!t.trim())issues.push('Empty reply.');if(t.length>150)issues.push('Over 150 characters; keep replies short.');
  if(/https?:\/\//i.test(t))issues.push('No links in replies (TikTok may hide them); point to the bio instead.');
  const s=AGENCY_SLOP.exec(t);if(s)issues.push('Filler phrase “'+s[0]+'”.');
  for(const [re,what] of AGENCY_CLAIMS){const m=re.exec(t);if(m)issues.push('Mentions '+what+' (“'+m[0]+'”).')}
  const off=(products&&products.offers)||{},allowed=new Set(((products&&products.products)||[]).map(p=>Number(p.price)));if(off.freeShipping&&off.freeShipping.live)allowed.add(off.freeShipping.threshold);if(off.bundle&&off.bundle.live)allowed.add(off.bundle.price);
  for(const m of t.matchAll(/\$\s?(\d+(?:\.\d{1,2})?)/g))if(!allowed.has(Number(m[1])))issues.push('Price “'+m[0]+'” is not current.');
  if(/donat|charit|\bprofits?\b/i.test(t)&&!/10% of profits/i.test(t))issues.push('Donation wording must be “10% of profits”.');
  return{pass:!issues.length,issues}}
/* ---------- ACCOUNTS AND FORMATS (docs/CONTENT_PLAYBOOK.md) ----------
   Two accounts with two jobs. Research basis: brand accounts that win stay quiet and recognisable (Le Labo's restrained voice and
   iconic codes); sales on TikTok come from creator-style posts that do not look like ads (Salt & Stone's small-creator posts,
   Vitruvi's "POV" and Sunday-reset hooks, Pura's creators comparing scents to familiar things). Scent cannot be shown, so every
   format sells a moment, a comparison or the label art, never "buy our candle". */
const ACCOUNTS={
  '@meiyacandlestudio':{voice:'brand',label:'Brand catalogue',frames:[3,5],about:'Quiet, editorial: the real product, one scent per post, label art as the signature.'},
  '@matchastudy56':{voice:'creator',label:'Creator slideshows',frames:[2,8],about:'Simple, like a person’s post: real photos with a few plain words in TikTok’s own font, ending with “link in bio”.'}};
/* Creator slides are clean pictures: their words are typed in the TikTok app (owner decision 2026-11-18), so TikTok indexes them
   and they look native. A clean picture cannot carry that text through Metricool, so the owner posts these and marks them posted. */
/* Creator posts carry their words on the picture in TikTok's own font (TikTok Sans), so the worker can post them. A post set to
   textMode 'app' is left clean instead: the owner types the words in TikTok and posts it by hand. */
const textInApp=brief=>!!(brief&&ACCOUNTS[brief.account]&&ACCOUNTS[brief.account].voice==='creator'&&brief.textMode==='app');
const ownerPosts=c=>!!(c&&c.textInApp===true);
/* TikTok Shop: a post with a product link is scheduled by the worker with auto-publish off; TikTok notifies the owner, who adds the
   product link (Add link → Products) and posts. The API cannot attach product links. Its last words say "tap the link below". */
const shopPost=c=>!!(c&&c.tiktok&&c.tiktok.publishMode==='notify');
const shopWords=t=>String(t||'').replace(/link in bio/gi,'tap the link below');  /* this saved post is posted by the owner */
const SAVE_PROMPT=/\bsave (this|it)\b|keep this|bookmark/i,LINK_CTA=/link in bio|link below|meiyacandlestudio\.com/i,PERSONAL=/\b(you|your|you're|you'll|i|i'm|my|me|pov)\b/i;
const FORMATS={
  'scent-scene':{account:'@meiyacandlestudio',name:'Scent as a scene',structure:'Hero photo with the store’s scene line → the candle name → the exact fragrance notes → a quiet close to the website.',why:'Scent is invisible on screen; a named moment (Margiela-style) and exact notes do the work.',needsNotes:true},
  'label-art':{account:'@meiyacandlestudio',name:'The label is the art',structure:'The jar or label close-up → what the artwork shows → which scent it belongs to → close.',why:'A recognisable visual code (Le Labo’s labels) is what makes a quiet brand account memorable.'},
  'product-card':{account:'@meiyacandlestudio',name:'Product card',structure:'Clean studio shot with the candle name and price → label close-up with the exact notes → a quiet close to the website.',why:'Boy Smells-style: the product, its price and where to buy it, nothing else. Simple posts that let a good photo sell.',needsNotes:true,needsPrice:true},
  'room-list':{account:'@matchastudy56',name:'Things that make my space feel like…',structure:'Personal hook on slide 1 (no brand name) → 3–6 numbered items, the candle is one of them and not the first → a save prompt last.',why:'Curated lists are the strongest slideshow format for saves; our own best post (2,505 views) was a room-decor list.',numbered:true},
  'pov-moment':{account:'@matchastudy56',name:'POV: a small moment',structure:'“pov: …” hook on slide 1 → 3–5 beats of the moment, the candle appears naturally mid-way → a save prompt last.',why:'POV and routine hooks (Vitruvi’s “POV…”, Sunday reset) read as native creator content, not ads.'},
  'scent-compare':{account:'@matchastudy56',name:'If you like ___, you’ll like this',structure:'“if you like green tea” → “you’ll probably like this candle” on the candle photo → “link in bio”. Plain words, nothing clever.',why:'Creators sell scent by comparing it to familiar things (Pura). Only comparisons the owner confirmed (products.json “comparisons”).'},
  'gift-for':{account:'@matchastudy56',name:'A gift for someone who loves ___',structure:'“gift idea for your friend who loves matcha” → the candle → “link in bio”. 3–5 slides, holiday season.',why:'Holiday shoppers search for gifts by the person, not the product; a candle that matches their drink is an easy, specific gift.'}};
/* Stony's checklist. Automatic rules taken from docs/brand/BRAND_GUIDE_V1.md. Passing it is not a human sign-off. */
function brandLint(brief,products,decisions){
  const issues=[],notes=[],slides=Array.isArray(brief.slides)?brief.slides:[],prods=(products&&products.products)||[];
  const text=[brief.title,brief.caption,...slides.map(s=>[s.k,s.t,s.s].filter(Boolean).join(' '))].filter(Boolean).join(' \n ');
  if(brief.kind!=='photo'){issues.push('Old AI-picture concept. The brand guide asks for real product photographs first; rewrite it as a photo brief.');return{pass:false,issues,notes}}
  const acc=ACCOUNTS[brief.account],fmt=FORMATS[brief.format];
  if(!acc)issues.push('Unknown account '+brief.account+'. Use '+Object.keys(ACCOUNTS).join(' or ')+'.');
  if(!fmt)issues.push('Choose a format from the playbook: '+Object.keys(FORMATS).join(', ')+'.');else if(acc&&fmt.account!==brief.account)issues.push('Format “'+fmt.name+'” belongs on '+fmt.account+', not '+brief.account+'.');
  if(acc){const [lo,hi]=acc.frames;if(slides.length<lo||slides.length>hi)issues.push(acc.label+' posts use '+lo+' to '+hi+' frames (this has '+slides.length+').')}
  slides.forEach(s=>{
    if(s.layout==='scene')issues.push('Slide '+s.n+' is an AI-generated scene picture. Owner rule (2026-11-18): AI is only for close-up product photos of our candles; use a real photo instead.');
    if(s.layout==='scene'){const sc=String(s.scene||'');if(sc.trim().length<40)issues.push('Slide '+s.n+' is a scene but its scene description is too short (40+ characters: what is in the picture, light, mood).');
      if(/\b(candles?|jars?|meiya|labels?)\b/i.test(sc.replace(/\bno (candles?|jars?|products?|labels?|text|logos?)\b/gi,'')))issues.push('Slide '+s.n+' scene asks for the candle. Scenes never show the product; the real candle comes from checked photos.');
      if(s.ai!==true)issues.push('Slide '+s.n+' is a generated scene, so mark it ai: true.')}
    else if(s.layout!=='note'&&!/^photo-\d+-[a-z0-9-]+\.jpg$/.test(s.photo||''))issues.push('Slide '+s.n+' has no staged product photograph.');
    if(AGENCY_BANNED_ASSETS[s.asset])issues.push('Slide '+s.n+' uses asset '+s.asset+': '+AGENCY_BANNED_ASSETS[s.asset]+'.');
    const words=String(s.t||'').trim().split(/\s+/).filter(Boolean).length;
    const maxW=acc&&acc.voice==='creator'?8:12;if(words>maxW)issues.push('Slide '+s.n+' has '+words+' words. Keep it plain and short ('+maxW+' words or fewer).');
    if(s.s&&String(s.s).length>90)issues.push('Slide '+s.n+' has a long second line.');
    const m=/([A-Z][A-Za-z ]+(?: · [A-Z][A-Za-z ]+){2,})/.exec(String(s.t||''));
    if(m){const got=m[1].split(' · ').map(x=>x.trim().toLowerCase()).join('|'),ok=prods.some(p=>(brief.products||[]).includes(p.no)&&p.notes.map(x=>x.toLowerCase()).join('|')===got);
      if(!ok)issues.push('Slide '+s.n+' fragrance notes do not match the verified catalog for this candle.');else notes.push('Slide '+s.n+' fragrance notes match the live product page.')}});
  /* worth posting: a real hook, something specific, no filler, a test that can be measured */
  const hook=String((slides[0]||{}).t||'').trim(),hw=hook.split(/\s+/).filter(Boolean).length;
  if(!hook)issues.push('Slide 1 has no line. The first frame needs one short, specific line.');else if(hw>10)issues.push('The slide 1 line has '+hw+' words. Keep the hook to 10 words or fewer.');
  const slop=AGENCY_SLOP.exec(text);if(slop)issues.push('Filler phrase “'+slop[0]+'”. Say something specific to this candle instead.');
  const photos=slides.filter(s=>s.photo).map(s=>s.photo);if(new Set(photos).size!==photos.length)issues.push('The same photograph is used on two slides. Every frame needs its own picture.');
  const shots=slides.filter(s=>s.photo).map(s=>AGENCY_DUPLICATES[s.asset]||s.asset);if(new Set(shots).size!==shots.length)issues.push('Two slides use near-identical shots (asset manifest). Viewers see a repeated frame; pick a different angle.');
  const named=prods.filter(p=>(brief.products||[]).includes(p.no));if(named.length&&!named.some(p=>text.toLowerCase().includes(p.name.toLowerCase())||p.name.split(' & ').every(w=>text.toLowerCase().includes(w.toLowerCase()))))issues.push('The post never names the candle it shows.');
  const cap=String(brief.caption||''),tags=(cap.match(/#[A-Za-z0-9_]+/g)||[]).length;
  if(cap.length<40)issues.push('The caption is too short to say what this is.');if(cap.length>400)issues.push('The caption is over 400 characters. Cut it.');
  const [tlo,thi]=acc&&acc.voice==='creator'?[1,3]:[3,5];if(tags<tlo||tags>thi)issues.push('Use '+tlo+' to '+thi+' hashtags (this has '+tags+').');
  if(!/meiyacandlestudio\.com/i.test(cap))issues.push('The caption does not give the website.');
  if(acc&&acc.voice==='brand'&&!slides.some(s=>s.cta))issues.push('No frame points to the website.');
  if(acc&&acc.voice==='creator'){
    if(!PERSONAL.test(hook))issues.push('Slide 1 should sound like a person (you, my, I, pov), not a brand.');
    const named=prods.filter(p=>(brief.products||[]).includes(p.no));if(/meiya/i.test(hook)||named.some(p=>hook.toLowerCase().includes(p.name.toLowerCase())))issues.push('Slide 1 names the brand or candle, which reads as an ad. Lead with the moment; bring the candle in later.');
    const last=slides[slides.length-1]||{},lt=[last.t,last.s].join(' ');if(!LINK_CTA.test(lt)&&!SAVE_PROMPT.test(lt))issues.push('The last slide should say where to buy (“link in bio · meiyacandlestudio.com”).');
    if(!slides.some(s=>s.photo&&s.layout!=='note'&&s.layout!=='scene'))issues.push('At least one slide needs a real photo of the candle.')
    if(slides.some(s=>s.layout==='note'))issues.push('Creator slides are pictures; their words are typed in TikTok. Use a photo or scene instead of a text-only note slide.')}
  const slideText=slides.map(s=>[s.k,s.t,s.s].filter(Boolean).join(' ')).join(' ');
  if(fmt&&fmt.needsPrice&&!prods.some(p=>(brief.products||[]).includes(p.no)&&slideText.includes('$'+p.price)))issues.push('“'+fmt.name+'” shows the current price on a slide ($'+((prods.find(p=>(brief.products||[]).includes(p.no))||{}).price||'?')+').');
  if(fmt&&fmt.needsNotes&&!slides.some(s=>/·/.test(String(s.t||''))))issues.push('“'+fmt.name+'” needs a slide with the exact fragrance notes (Note · Note · Note).');
  if(fmt&&fmt.numbered){const items=slides.filter(s=>/^\s*\d+[.)]/.test(String(s.t||'')));if(items.length<3)issues.push('“'+fmt.name+'” needs at least 3 numbered items.');const firstItem=items[0];if(firstItem&&prods.some(p=>(brief.products||[]).includes(p.no)&&(String(firstItem.t)+' '+String(firstItem.s||'')).toLowerCase().includes(p.name.toLowerCase())))issues.push('The candle is item 1; make it one of the later items so the list feels genuine.')}
  if(String(brief.hypothesis||'').length<30)issues.push('No test idea. Say what this post is trying to learn.');
  /* the thinking behind the post: written down, so a weak idea is visible before anything is made */
  const th=brief.thinking||{};
  for(const [k,q] of [['audience','Who exactly is this for?'],['insight','What true thing about them does it use?'],['whyStop','Why would they stop scrolling on slide 1?'],['whyBuy','Why would they want to buy after the last slide?']])if(String(th[k]||'').trim().length<40)issues.push('Thinking missing: '+q+' (thinking.'+k+', at least 40 characters).');
  if(String(brief.measurement||'').length<30)issues.push('No measurement plan. Say which numbers decide whether it worked.');
  if(!(brief.research||[]).length||!(brief.research||[]).every(r=>/^https:\/\//.test(r.url||'')&&r.observed&&r.decision))issues.push('Every research source needs a link, what was seen and what was decided from it.');
  /* comparisons the owner confirmed for this candle (e.g. No.02 smells like Molly Tea) are allowed for that candle only */
  const okCompare=named.length&&named.every(p=>(p.comparisons||[]).some(c=>/molly tea/i.test(c)));
  for(const [re,what] of AGENCY_CLAIMS){if(okCompare&&what==='a third-party scent comparison')continue;const m=re.exec(text);if(m)issues.push('Mentions '+what+' (“'+m[0]+'”). Not verified, so it cannot be used yet.')}
  /* offers and prices: only what the owner confirmed and the store shows */
  const off=(products&&products.offers)||{},allowed=new Set(prods.map(p=>Number(p.price)));if(off.freeShipping&&off.freeShipping.live)allowed.add(off.freeShipping.threshold);if(off.bundle&&off.bundle.live)allowed.add(off.bundle.price);
  for(const m of text.matchAll(/\$\s?(\d+(?:\.\d{1,2})?)/g))if(!allowed.has(Number(m[1])))issues.push('Mentions the price “'+m[0]+'”, which is not a current price or confirmed offer.');
  if(/link below|tiktok shop/i.test(text)&&!(off.tiktokShop&&off.tiktokShop.live))issues.push('Points to a TikTok Shop link, but TikTok Shop is not confirmed live.');
  if(/free shipping/i.test(text)&&!(off.freeShipping&&off.freeShipping.live))issues.push('Mentions free shipping, which is not confirmed.');
  if(/\bbundle\b/i.test(text)&&!(off.bundle&&off.bundle.live))issues.push('Mentions a bundle, which is not confirmed.');
  if(/donat|charit|give back|\bprofits?\b/i.test(text)){const d=off.donation;
    if(!(d&&d.live))issues.push('Mentions the donation, which is not confirmed.');
    else if(/of (every |each |all )?(sales?|purchases?|orders?)\b/i.test(text)||!/10% of profits/i.test(text))issues.push('Donation wording must be exactly “10% of profits” (owner confirmed profits, not sales).')}
  for(const no of brief.products||[]){if(!prods.some(p=>p.no===no))issues.push('Candle No.'+no+' is not in the verified catalog.')}
  if(!(brief.products||[]).length)issues.push('The brief does not say which candle it shows.');
  const usesAI=slides.some(s=>s.ai===true);
  if(usesAI&&brief.aiDisclosure!==true)issues.push('This post uses AI-generated photos (slides marked ai), so it must carry the TikTok AI label (aiDisclosure: true).');
  if(!usesAI&&brief.aiDisclosure!==false)issues.push('This post uses only real photographs, so mark it aiDisclosure: false.');
  if(usesAI&&!/AI-generated/i.test(String(brief.provenance||'')))issues.push('The provenance must say which images are AI-generated.');
  if(!brief.facts||!brief.facts.checkedOn)issues.push('Liam has not recorded when the product facts were checked.');
  (brief.hookVariants||[]).forEach((h,k)=>{const w=String(h).trim().split(/\s+/).filter(Boolean).length;if(w>10)issues.push('Hook '+HOOK_LETTERS[k]+' has '+w+' words (10 or fewer).');if(AGENCY_SLOP.test(h))issues.push('Hook '+HOOK_LETTERS[k]+' uses filler.');if(String(h).trim().toLowerCase()===hook.toLowerCase())issues.push('Hook '+HOOK_LETTERS[k]+' is the same as slide 1.');for(const [re,what] of AGENCY_CLAIMS)if(!(okCompare&&what==='a third-party scent comparison')&&re.test(h))issues.push('Hook '+HOOK_LETTERS[k]+' mentions '+what+'.')});
  slides.forEach(s=>{if(s.layout&&!['full','detail','note','scene'].includes(s.layout))issues.push('Slide '+s.n+' has an unknown layout.');if(s.zoom!==undefined&&!(s.zoom>=1&&s.zoom<=3))issues.push('Slide '+s.n+' zoom must be between 1 and 3.');if(s.focus&&!(Array.isArray(s.focus)&&s.focus.length===2&&s.focus.every(v=>v>=0&&v<=1)))issues.push('Slide '+s.n+' focus must be two numbers between 0 and 1.')});
  if(!issues.length)notes.push('Real photographs only, '+slides.length+' frames, no unverified claims.');
  return{pass:!issues.length,issues,notes}}

/* ---------- MODEL ROUTING ----------
   Which model each job should run on, so usage limits go where judgment matters.
   Rules (owner-approved 2026-11-17):
   1. Anything customers or followers will see: Sonnet 5.5 or better, never Haiku.
   2. Anything that decides (what to post, which photo, is a result good, something went wrong): Opus 5.5.
   3. What code already does (the gate, sales credit, checklists) gets no model.
   4. Fable 5.2 only for big redesigns of the app itself. */
const MODEL_TIERS={
  none:     {rank:0,claude:'No model (code or you)',chatgpt:'No model (code or you)',effort:null},
  lookup:   {rank:1,claude:'Claude Haiku 5.5',chatgpt:'ChatGPT default model (a mini model is fine)',effort:'low'},
  checklist:{rank:2,claude:'Claude Haiku 5.5',chatgpt:'ChatGPT default model',effort:'low'},
  write:    {rank:3,claude:'Claude Sonnet 5.5',chatgpt:'ChatGPT default model',effort:'medium'},
  decide:   {rank:4,claude:'Claude Opus 5.5',chatgpt:'ChatGPT’s strongest reasoning model',effort:'high'},
  build:    {rank:5,claude:'Claude Opus 5.5 (Fable 5.2 for big redesigns)',chatgpt:'ChatGPT’s strongest reasoning model',effort:'high'}};
const tierMax=(...k)=>k.filter(Boolean).reduce((a,b)=>MODEL_TIERS[b].rank>MODEL_TIERS[a].rank?b:a,'none');
/* The model each desk normally needs (shown as "Best model for this job" on every desk). */
const AGENCY_DESK_MODELS={
  bilal:['decide','Deciding what to post next from the results is where a better model pays off most.'],
  kian:['decide','Research quality decides post quality. Sonnet is fine for a quick fact lookup.'],
  stony:['decide','Checking the right candle and a correct label in photos needs visual judgment. The rule checks are code.'],
  james:['write','Hooks and captions are short public writing: Sonnet. Brief planning goes to Bilal on Opus. The slides themselves are code.'],
  marcus:['write','Code does the maths; a model only summarises what changed. “What next” goes to Bilal on Opus.'],
  sam:['write','Followers see what is posted, so at least the writing tier. The app checks the exact approved version. The first upload, or anything that goes wrong, gets the strongest model.'],
  liam:['lookup','Copying prices and notes from Shopify. Fast and cheap is right.'],
  augustine:['write','Customers read it, so it must sound warm and natural: Sonnet or better, never Haiku.'],
  kaylee:['write','Each note mentions something specific from the creator’s content: Sonnet.'],
  owner:['none','You decide. For a big call, ask Opus (or Fable) for a second opinion.']};
function deskModel(key){const [tier,why]=AGENCY_DESK_MODELS[key]||['write',''],t=MODEL_TIERS[tier];return{tier,claude:t.claude,chatgpt:t.chatgpt,effort:t.effort,why}}
/* Classify one job, then apply the floors. Returns the model fields added to every task. */
function routeModel(t,ctx){let kind='checklist',audience='internal',why='';const id=t.id||'';
  if(t.by==='you'){kind='none';why='Your decision.'}
  else if(t.by==='claude'){kind='decide';why='Writing or fixing a brief decides what gets posted.'}
  else if(t.stage==='publish'){if(!ctx.everPosted){kind='decide';why='First real upload: nothing has been posted through Metricool yet, so use the strongest model and watch every step.'}else{kind='checklist';why='Uploading an approved post is a checklist.'}audience='public'}
  else if(id==='stony:photos'){kind='decide';why='Visual judgment on the candle and its label.'}
  else if(id.startsWith('james:studio-')){kind='decide';why='Generating product photos where the label must be exactly right.'}
  else if(id==='kian:audience'){kind='write';why='Grouping real comments into the questions customers ask; no decisions.'}
  else if(id==='kaylee:replies'){kind='write';audience='public';why='Followers read the replies.'}
  else if(id==='augustine:thanks'){kind='write';audience='public';why='Customers read these drafts.'}
  else if(id==='liam:recheck'||t.stage==='facts'){kind='lookup';why='Copying facts from Shopify.'}
  else if(id==='marcus:sales'||id==='marcus:report'){kind='checklist';why='Reading totals and running the report script; code does the maths.'}
  else if(t.stage==='slides'){kind='decide';why='Generated pictures must keep the real label: needs careful checking.'}
  if(t.state==='blocked'){kind=tierMax(kind,'decide');why+=' Something is blocked, so use the strongest model to work out why.'}
  /* floors: rules 1 and 2 */
  if(audience==='public'&&kind!=='none')kind=tierMax(kind,'write');
  const m=MODEL_TIERS[kind];return{model:{tier:kind,claude:m.claude,chatgpt:m.chatgpt,effort:m.effort,audience,why:why.trim()}}}
/* ---------- HOLIDAY PLANNER AND IDEA CARDS ----------
   moments.json lists the dates that matter and the post ideas for each. An idea is open from `opens` (or leadDays before the date)
   until the date. The owner taps Make this or Skip; Claude writes a brief only for chosen ideas (brief.ideaId), and only while fewer
   than 3 posts wait on the desk. Gift moments also get one generated idea per person in moments.who (who × candle × moment). */
function holidayPlan(moments,products,decisions,ideaState,briefs,campaigns,now){
  const M=moments||{},lead=M.leadDays||12,day=d=>new Date(d+'T00:00:00Z'),iso=d=>d.toISOString().slice(0,10),today=iso(now),
    names=Object.fromEntries(((products||{}).products||[]).map(p=>[p.no,p.name])),state=(ideaState&&ideaState.ideas)||{},
    dec=Object.fromEntries((((decisions||{}).decisions)||[]).map(d=>[d.id,d])),offers=(products||{}).offers||{};
  const moments2=(M.moments||[]).map(m=>{let date=m.date,needs=null;if(!date&&m.decision){const d=dec[m.decision];date=d&&d.date||null;if(!date)needs=d?d.question:'Needs your answer first.'}
    const opens=m.opens||(date?iso(new Date(day(date)-lead*864e5)):null);return{...m,date,opens,needs}});
  const byId=Object.fromEntries(moments2.map(m=>[m.id,m]));
  const ideas=[...(M.ideas||[])];
  for(const g of M.giftMoments||[])for(const w of M.who||[])ideas.push({id:'gift-'+w.id+'-'+g,moment:g,who:w.label,candles:[w.candle],hook:'gift idea for '+w.label,generated:true,
    slides:['your real photo: '+w.photo,'No.'+w.candle+' '+(names[w.candle]||'')+': “link in bio”'],photos:[w.photo]});
  const out=ideas.map(i=>{const m=byId[i.moment]||{},b=(briefs||[]).find(x=>x.ideaId===i.id),c=b&&(campaigns||[]).find(x=>x.id===b.id),st=state[i.id];
    const offerOk=!i.offer||(offers[i.offer]&&offers[i.offer].live);
    const status=c&&c.status==='published'?'posted':b?'made':st&&st.action==='make'?'chosen':st&&st.action==='skip'?'skipped':!offerOk?'blocked':m.needs?'needs-you':!m.date?'later':today>m.date?'past':today<m.opens?'upcoming':'open';
    return{...i,candleNames:(i.candles||[]).map(n=>'No.'+n+' '+(names[n]||'')),moment:m.name||i.moment,momentId:i.moment,date:m.date||null,opens:m.opens||null,postBy:m.postBy||m.date||null,why:m.why||'',needs:m.needs||null,status,briefId:b?b.id:null}});
  const daysTo=d=>d?Math.round((day(d)-day(today))/864e5):null;
  const calendar=moments2.filter(m=>!m.date||m.date>=today).sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')).map(m=>({id:m.id,name:m.name,date:m.date,daysAway:daysTo(m.date),why:m.why,needs:m.needs,ideas:out.filter(i=>i.momentId===m.id).map(i=>({id:i.id,hook:i.hook,status:i.status}))}));
  const toDecide=out.filter(i=>i.status==='open').sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.generated?1:0)-(b.generated?1:0));
  return{calendar,ideas:out,toDecide,chosen:out.filter(i=>i.status==='chosen')}}
function agencyState(input){
  const briefs=input.briefs||[],files=input.files||null,campaigns=(input.campaigns||[]).filter(c=>c.status!=='removed'),jobs=input.imageJobs||[],branding=input.branding||{},tools=input.tools||{},products=input.products||{},
    decisions=((input.decisions||{}).decisions||[]).filter(d=>d.status==='open'),tracked=input.tracked||null,now=input.now?new Date(input.now):new Date();
  const days=d=>d?Math.floor((now-new Date(d+'T00:00:00Z'))/864e5):null;
  const posts=[],tasks=[];
  const stageOf=(key,state,text,by)=>({key,agent:AGENCY_STAGES.find(s=>s.key===key).agent,label:AGENCY_STAGES.find(s=>s.key===key).label,state,text,by:by||null});
  const fromCampaign=(c,st)=>{ /* stages 6-8 from the saved campaign record */
    if(!c){st.push(stageOf('approval','waiting','Not on your desk yet.'),stageOf('publish','waiting',''),stageOf('results','waiting',''));return}
    if(c.status==='review')st.push(stageOf('approval','active','Waiting for you to approve or send back (revision '+c.revision+').','you'));
    else if(c.status==='rework')st.push(stageOf('approval','done','You sent it back.'));
    else st.push(stageOf('approval','done','You approved revision '+c.revision+'.'));
    if(c.status==='queued'&&ownerPosts(c))st.push(stageOf('publish','active','Approved. Post it yourself in TikTok: add the photos, type each slide’s words with TikTok’s text tool, paste the caption, then press “Mark as posted” with the TikTok link.','you'));
    else if(c.status==='queued'&&c.account&&!(tools.connectedAccounts||['@matchastudy56']).includes(c.account))st.push(stageOf('publish','blocked','Metricool is not connected to '+c.account+' yet, so the worker cannot post it. Connect that account in Metricool, or post it yourself with the post package.','you'));
    else if(c.status==='queued')st.push(stageOf('publish','active','You approved it in the app, which authorizes publishing this exact version. Waiting for the ChatGPT worker to send it to Metricool.','worker'));
    else if(c.status==='publishing')st.push(stageOf('publish','active','The worker has claimed it. No confirmation yet.','worker'));
    else if(c.status==='scheduled'&&shopPost(c))st.push(stageOf('publish','active','Scheduled with the shop link step. When TikTok notifies you, tap Add link → Products → '+((c.tiktok.products||[]).join(', ')||'the candle')+', then Post. Then press Mark as posted with the link.','you'));
    else if(c.status==='scheduled')st.push(stageOf('publish','active','Scheduled in Metricool. Not published until a TikTok link is recorded.','worker'));
    else if(c.status==='uncertain')st.push(stageOf('publish','blocked','The result is unknown. Check Metricool before anything is retried.','you'));
    else if(c.status==='published')st.push(stageOf('publish','done','Published'+(c.url?': '+c.url:'')+'.'));
    else st.push(stageOf('publish','waiting',''));
    if(c.status==='published'){const has=tracked?tracked.includes(c.url)||tracked.includes(c.id):null;
      st.push(has===true?stageOf('results','done','Logged in the tracker.'):stageOf('results','active',has===null?'Read the numbers from Metricool 24-48 hours after posting.':'Published but not in the tracker yet.','worker'))}
    else st.push(stageOf('results','waiting',''))};

  for(const b of briefs){
    const c=campaigns.find(x=>x.id===b.id),f=files?files[b.id]:null,lint=brandLint(b,products,input.decisions),st=[],photo=b.kind==='photo';
    const age=days(b.facts&&b.facts.checkedOn);
    st.push(b.facts&&b.facts.checkedOn?stageOf('facts','done','Checked against the store on '+b.facts.checkedOn+'.'):stageOf('facts','active','Check name, notes and status on the live product page.','worker'));
    st.push((b.research||[]).length?stageOf('research','done',b.research.length+' cited sources.'):stageOf('research','active','Needs at least one cited source.','claude'));
    st.push(b.caption&&(b.slides||[]).length?stageOf('brief','done',b.slides.length+' frames and a caption.'):stageOf('brief','active','Write the frames and caption.','claude'));
    st.push(lint.pass?stageOf('brand','done','Passes Stony’s checklist. Your approval is still the human check.'):stageOf('brand','blocked',lint.issues[0],'claude'));
    const parent=b.variantOf?campaigns.find(x=>x.id===b.variantOf):null,parentLive=parent&&parent.status==='published'&&parent.publishedAt&&(now-new Date(parent.publishedAt))>=3*864e5;
    if(b.variantOf&&!c&&!parentLive)st.push(stageOf('slides','later','Hook '+b.hookLetter+' waits until the original has been published for 3 days, so only one thing changes at a time.'));
    else if(c&&c.status!=='rework')st.push(stageOf('slides','done','Slides sent to your desk.'));
    else if(c&&c.status==='rework')st.push(stageOf('slides','active','You asked for changes: “'+String(c.feedback||'').slice(0,140)+'”. Edit the brief, then send a new revision.','claude'));
    else if(!files)st.push(stageOf('slides','unknown','Open the app through the local server to see which files exist.'));
    else if(!f)st.push(stageOf('slides','unknown','The server does not list this brief yet.'));
    else if(photo){
      const missingIdx=f.bg.map((v,i)=>v?null:i).filter(i=>i!==null),missingScenes=missingIdx.filter(i=>(b.slides[i]||{}).layout==='scene');
      if(missingIdx.length&&missingScenes.length===missingIdx.length){const j=[...jobs].reverse().find(x=>x.briefId===b.id);st.push(branding.generationReady===true?stageOf('slides','active','Waiting for ChatGPT to make '+missingScenes.length+' scene '+(missingScenes.length===1?'picture':'pictures')+' (slides '+missingScenes.map(i=>i+1).join(', ')+'; never the candle).'+(j?' Image request: '+j.state+'.':'')+' Worker: node tools/worker-job.mjs images, then image-claim, save media/'+b.id+'-bg-<slide>.png, then image-complete.','worker'):stageOf('slides','blocked','Scene pictures are needed but image generation is off.','you'))}
      else if(missingIdx.length)st.push(stageOf('slides','blocked','A staged photograph is missing from media/.','claude'));
      else st.push(stageOf('slides','active',f.finals.every(Boolean)?'Slides are built. Send them to your review.':'Photographs are ready. One click builds the slides and sends them to your review.','you'))}
    else{const j=[...jobs].reverse().find(x=>x.briefId===b.id);
      if(f.bg.every(Boolean))st.push(stageOf('slides','active','Pictures exist. Check every label, then build the slides.','you'));
      else st.push(stageOf('slides',branding.generationReady===true?'active':'blocked',branding.generationReady===true?(j?'Image request '+j.state+'.':'Waiting for an image request.'):'Picture generation is on hold (brand guide v1).','worker'))}
    fromCampaign(c&&c.status==='rework'?null:c,st);
    /* everything after the first unfinished stage is simply "not reached" */
    let hit=false;for(const s of st){if(hit&&s.state!=='done')s.state='waiting';if(!hit&&s.state!=='done')hit=true}
    const cur=st.find(s=>s.state!=='done')||null;
    posts.push({id:b.id,title:b.title,kind:photo?'photo':'concept',day:b.day||0,products:b.products||[],lint,stages:st,current:cur?cur.key:null,holder:cur?cur.agent:null,state:cur?cur.state:'done',campaignStatus:c?c.status:null,revision:c?c.revision:null,facts:age})}
  for(const c of campaigns){if(briefs.some(b=>b.id===c.id))continue; /* saved campaigns whose brief is archived or was imported directly */
    const st=['facts','research','brief','brand','slides'].map(k=>stageOf(k,'done','Imported with the finished campaign.'));
    if(c.status==='rework'){st[4]=stageOf('slides','active','You asked for changes: “'+String(c.feedback||'').slice(0,140)+'”.','worker');st.push(stageOf('approval','waiting',''),stageOf('publish','waiting',''),stageOf('results','waiting',''))}else fromCampaign(c,st);
    let hit=false;for(const s of st){if(hit&&s.state!=='done')s.state='waiting';if(!hit&&s.state!=='done')hit=true}
    const cur=st.find(s=>s.state!=='done')||null;
    posts.push({id:c.id,title:c.title,kind:'imported',day:0,products:[],lint:null,stages:st,current:cur?cur.key:null,holder:cur?cur.agent:null,state:cur?cur.state:'done',campaignStatus:c.status,revision:c.revision,facts:null})}
  posts.sort((a,b)=>a.day-b.day||a.id.localeCompare(b.id));

  /* ---- tasks: one per post at its current stage, plus standing duties ---- */
  const add=t=>tasks.push(t);
  for(const p of posts){const s=p.stages.find(x=>x.key===p.current);if(!s||s.state==='unknown'||s.state==='later')continue;
    const t={id:p.id+':'+s.key,agent:s.agent,by:s.by||'worker',post:p.id,title:p.title,stage:s.key,state:s.state,text:s.text};
    if(s.key==='slides'&&s.by==='you')t.action={type:'submit',id:p.id,label:'Build slides and send to my review'};
    if(s.key==='approval')t.action={type:'review',id:p.id,label:'Open and review'};
    if(s.key==='publish'&&p.campaignStatus==='scheduled'&&s.by==='you')t.action={type:'posted',id:p.id,label:'Mark as posted'};
    if(s.key==='publish'&&p.campaignStatus==='queued'){if(s.by==='you')t.action={type:'posted',id:p.id,label:'Mark as posted'};else t.command='node tools/worker-job.mjs claim '+p.id+' '+p.revision}
    if(s.key==='publish'&&p.campaignStatus==='uncertain')t.action={type:'review',id:p.id,label:'Open the record'};
    add(t)}
  const catalogAge=days(products.checkedOn);
  if(catalogAge===null||catalogAge>14)add({id:'liam:recheck',agent:'liam',by:'worker',state:'active',text:catalogAge===null?'No verified catalog is saved. Read the live Shopify products and update src/data/products.json.':'The catalog was last checked '+catalogAge+' days ago. Recheck Shopify and update src/data/products.json.'});
  const sales=input.sales||null,salesAge=sales&&sales.checkedOn?days(sales.checkedOn):null;
  if(salesAge===null||salesAge>=7)add({id:'marcus:sales',agent:'marcus',by:'worker',stage:'results',state:'active',text:(salesAge===null?'No Shopify sales have been read yet.':'Shopify sales were last read '+salesAge+' days ago.')+' Read the last 14 days from Shopify (totals only, no customer details): sessions, orders and revenue grouped by utm_campaign, plus TikTok-referred sessions, orders and revenue per day. Also read each post\'s views, likes, comments, shares and saves from Metricool. Save it as JSON and run: node tools/worker-job.mjs sales <file>. Format: docs/AGENCY.md (Sales by post). Unknown numbers stay null.',command:'node tools/worker-job.mjs sales <file.json>'});
  /* new photos: Stony reviews them, then Claude writes posts for scents that now have enough unused shots */
  const assets=input.assets||[],fresh=assets.filter(x=>x.needsReview);
  const freshAI=fresh.filter(x=>x.aiGenerated),freshReal=fresh.filter(x=>!x.aiGenerated);
  if(freshAI.length)add({id:'stony:label-check',agent:'stony',by:'you',stage:'brand',state:'active',text:freshAI.length+' AI-generated '+(freshAI.length===1?'photo needs':'photos need')+' your label check before any post can use '+(freshAI.length===1?'it':'them')+' (assets '+freshAI.map(x=>x.id).join(', ')+'). Compare each label with the real candle: name, number, notes, small print.',action:{type:'open-desk',desk:'Stony',label:'Check labels on Stony’s desk'}});
  const goodShots=no=>assets.filter(x=>x.scent===no&&!x.needsReview&&!x.rejected&&x.crop&&!x.exactDuplicateOf).length;
  if(branding.generationReady===true)for(const no of ['01','02','03','04']){const have=goodShots(no),pending=fresh.filter(x=>x.scent===no&&x.aiGenerated).length;if(have>=3||pending)continue;
    const p=(products.products||[]).find(x=>x.no===no)||{},refs=assets.filter(x=>x.scent===no&&!x.rejected).map(x=>x.id);
    add({id:'james:studio-'+no,agent:'james',by:'worker',stage:'slides',state:'active',text:'No.'+no+' '+(p.name||'')+' has '+have+' usable '+(have===1?'photo':'photos')+'. Generate 3 studio shots in the style of assets 29 and 30 (warm grey studio, soft light, one candle, generous space): a centred hero, a label close-up, and one at an angle. Attach the real label as reference'+(refs.length?' (assets '+refs.join(', ')+' in docs/brand/asset-manifest.json)':'')+' and reproduce it exactly; if any word is wrong, regenerate. Save each as a 1080×1920 JPEG and run: node tools/worker-job.mjs photo <file> '+no+' "<one-line description>". The owner checks every label before use.',command:'node tools/worker-job.mjs photo <file.jpg> '+no+' "<description>"'})}
  if(freshReal.length)add({id:'stony:photos',agent:'stony',by:'worker',stage:'brand',state:'active',text:freshReal.length+' new '+(freshReal.length===1?'photo needs':'photos need')+' Stony’s review (assets '+freshReal.map(x=>x.id).join(', ')+'). Look at each one: which candle it shows (01–04), and whether the label is sharp and correct. Then run, for each: node tools/worker-job.mjs review-photo <id> ok "<one-line description>" <01-04>  (or: review-photo <id> reject "<why>"). Do not edit docs/brand/asset-manifest.json; owner photos live in the private list.'});
  const used=new Set(briefs.flatMap(b=>(b.slides||[]).map(s=>s.asset)));
  const deskNow=posts.filter(p=>p.campaignStatus!=='published'&&p.state!=='later').length;
  for(const no of ['01','02','03','04']){const free=assets.filter(x=>!x.needsReview&&!x.rejected&&!x.notOurProduct&&x.scent===no&&x.crop&&!used.has(x.id)&&!x.exactDuplicateOf);
    if(free.length>=3){const name=((products.products||[]).find(p=>p.no===no)||{}).name||('No.'+no);add({id:'claude:photos-'+no,agent:'bilal',by:'claude',state:deskNow<3?'active':'later',text:(deskNow<3?'':'Waits until fewer than 3 posts are on the desk (owner: 2–3 at a time). ')+free.length+' reviewed, unused photos of No.'+no+' '+name+' are ready (assets '+free.map(x=>x.id).join(', ')+'). Write a 3-4 frame photo brief for them.'})}}
  /* the bio link: TikTok captions cannot link, so the newest live post's tagged link goes in the bio (turns estimates into exact sales) */
  const live=campaigns.filter(c=>['scheduled','published'].includes(c.status)).sort((a,b)=>String(b.publishedAt||b.claimedAt||'').localeCompare(String(a.publishedAt||a.claimedAt||'')))[0];
  if(live&&!(input.bioSet||[]).includes(live.id)){const link='https://meiyacandlestudio.com/?utm_source=tiktok&utm_medium=organic&utm_campaign='+live.id+'&utm_content='+String(live.account||'@matchastudy56').replace('@','');
    add({id:'sam:bio',agent:'sam',by:'you',post:live.id,title:live.title,state:'active',text:'Put this post’s tagged link in your TikTok bio (Edit profile → Website), so sales from it are counted exactly: '+link,action:{type:'bio',id:live.id,link,label:'Copy link and mark as done'}})}
  /* Augustine: thank-you drafts for new orders, written into Gmail Drafts by the worker. Only a count is recorded here. */
  const em=input.emails||null,emAge=em&&em.date?days(em.date):null;
  if(emAge===null||emAge>=1)add({id:'augustine:thanks',agent:'augustine',by:'worker',state:'active',text:'Read new Shopify orders '+(em&&em.date?'since '+em.date:'from the last 7 days')+'. For each order, create a Gmail draft (never send) from docs/email-drafts.md “Augustine 1”, with the customer’s first name and scent filled in. Then record only the count: node tools/worker-job.mjs emails <count>. Customer details stay in Shopify and Gmail.',command:'node tools/worker-job.mjs emails <count>'});
  /* weekly report: the bridge to Claude, which cannot see this computer */
  const rep=input.lastReport||null,repAge=rep?days(rep):null;
  if(sales&&(repAge===null||repAge>=7||(sales.checkedOn&&rep<sales.checkedOn)))add({id:'marcus:report',agent:'marcus',by:'worker',stage:'results',state:'active',text:'Write the weekly report for Claude: node tools/weekly-report.mjs, then commit reports/ on branch chatgpt/reports and push it.',command:'node tools/weekly-report.mjs'});
  /* ---- ideas taken from other AI marketing teams, kept only where they help sell candles ---- */
  /* Audience listener (Kian): the questions customers actually ask in comments, counted. Feeds the next briefs. */
  const aud=input.audience||null,audAge=aud&&aud.checkedOn?days(aud.checkedOn):null;
  if(audAge===null||audAge>=7)add({id:'kian:audience',agent:'kian',by:'worker',stage:'research',state:'active',text:'Read the comments on our TikTok posts from the last 30 days (Metricool or TikTok). Group them into the questions people actually ask, with a count for each (text only, no usernames). Save as JSON and run: node tools/worker-job.mjs audience <file>. Format: docs/AGENCY.md (Audience listener).',command:'node tools/worker-job.mjs audience <file.json>'});
  /* Comment replier (Kaylee): reply drafts in the brand voice; you paste them into TikTok. */
  const rep2=input.replies||null,pendingReplies=((rep2&&rep2.drafts)||[]).filter(d=>d.status==='pending'),repAge2=rep2&&rep2.lastRun?days(rep2.lastRun):null;
  if(campaigns.some(c=>c.status==='published')||(tools.posts||[]).length){if(repAge2===null||repAge2>=1)add({id:'kaylee:replies',agent:'kaylee',by:'worker',state:'active',text:'Read new comments on our TikTok posts since '+(rep2&&rep2.lastRun?rep2.lastRun:'the last 7 days')+' and draft a short reply for each one worth answering, in the voice of docs/reply-guide.md. Never post them. Save as JSON and run: node tools/worker-job.mjs replies <file>. Comment text only, no usernames.',command:'node tools/worker-job.mjs replies <file.json>'})}
  if(pendingReplies.length)add({id:'kaylee:post-replies',agent:'kaylee',by:'you',state:'active',text:pendingReplies.length+' reply '+(pendingReplies.length===1?'draft is':'drafts are')+' ready. Open Kaylee’s desk, copy each one into TikTok, and mark it done (or skip it).',action:{type:'open-desk',desk:'Kaylee',label:'Open Kaylee’s desk'}});
  /* Loop feeder (Bilal): when a post clearly wins, the next briefs build on it. */
  const res=(input.results||[]).filter(r=>r.views>=1000&&/^https:\/\/(www\.)?tiktok\.com\//.test(r.url||'')),score=r=>(r.orders||0)*1000/r.views*10+(r.saves||0)*1000/r.views,winner0=res.length>=2?[...res].sort((a,b)=>score(b)-score(a))[0]:null,winner=winner0&&score(winner0)>0?winner0:null;  /* only a verified post with real saves or orders is a winner */
  if(winner&&!briefs.some(b=>b.basedOn===winner.post))add({id:'bilal:loop',agent:'bilal',by:'claude',state:deskNow<3?'active':'later',text:(deskNow<3?'':'Waits until fewer than 3 posts are on the desk. ')+'“'+(winner.title||winner.post)+'” is the best post so far ('+Math.round((winner.saves||0)*1000/winner.views)+' saves and '+(Math.round((winner.orders||0)*100)/100)+' orders on '+winner.views.toLocaleString('en-US')+' views). Write 2 follow-up briefs that keep what worked (same kind of hook, pillar or candle) and change one thing each. Set "basedOn": "'+winner.post+'" in each.'});
  if(aud&&(aud.questions||[]).length&&!briefs.some(b=>(b.answers||[]).length))add({id:'bilal:questions',agent:'bilal',by:'claude',state:'active',text:'Customers keep asking: '+aud.questions.slice(0,3).map(q=>'“'+q.q+'” ('+q.count+')').join(', ')+'. Write a brief that answers the top question with real product facts, and list it in "answers".'});
  const verified=(tools.posts||[]);
  if(tracked){const missing=verified.filter(v=>!tracked.includes(v.url)).length;if(missing)add({id:'marcus:log',agent:'marcus',by:'you',state:'active',text:missing+' verified TikTok '+(missing===1?'post is':'posts are')+' not in the tracker yet.',action:{type:'log-verified',label:'Add them to the tracker'}})}
  const inFlight=posts.filter(p=>p.campaignStatus!=='published'&&p.state!=='later').length;
  const plan=holidayPlan(input.moments,products,input.decisions,input.ideaState,briefs,campaigns,now);
  plan.chosen.forEach((i,k)=>add({id:'idea:'+i.id,agent:'bilal',by:'claude',state:inFlight+k<3?'active':'later',title:i.hook,
    text:(inFlight+k<3?'':'Waits until fewer than 3 posts are on the desk. ')+'The owner chose this idea: “'+i.hook+'” for '+i.moment+(i.postBy?' (post by '+i.postBy+')':'')+'. Candle: '+i.candleNames.join(', ')+'. Slides: '+i.slides.join(' → ')+'. Real photos only'+(i.photos.length?'; photos needed: '+i.photos.join(', '):'')+'. Set "ideaId": "'+i.id+'" in the brief. Keep it to 2–3 slides.'}));
  if(inFlight<3&&!plan.chosen.length)add({id:'bilal:next',agent:'bilal',by:'claude',state:'active',text:'Only '+inFlight+' unpublished '+(inFlight===1?'post is':'posts are')+' in the pipeline. Write the next brief from Marcus’s results and Stony’s photo list.'});
  for(const d of decisions)add({id:'decision:'+d.id,agent:'owner',by:'you',state:'active',text:d.question,blocks:d.blocks,askedBy:d.askedBy});

  /* ---- handoffs: the lines in the office ---- */
  const idx=k=>AGENCY_STAGES.findIndex(s=>s.key===k);
  const handoffs=AGENCY_EDGES.map(([from,to,stage,what])=>{
    let passed=[],waiting=[],blocked=[];
    if(stage==='results'){if(verified.length)passed=verified.map(v=>v.url);if(sales)passed.push('sales:'+sales.checkedOn)}
    for(const p of posts){const i=idx(stage),s=p.stages[i],nxt=p.stages.find(x=>x.agent===to&&idx(x.key)>i);
      if(!s)continue;
      if(s.state==='done'){passed.push(p.id);if(nxt&&p.current===nxt.key&&nxt.state!=='later'){(nxt.state==='blocked'?blocked:waiting).push(p.id)}}}
    const state=blocked.length?'blocked':waiting.length?'pending':passed.length?'done':'idle';
    const label=what+': '+(state==='idle'?'nothing handed over yet':passed.length+' handed over'+(waiting.length?', '+waiting.length+' waiting on '+AGENCY_NAMES[to]:'')+(blocked.length?', '+blocked.length+' blocked at '+AGENCY_NAMES[to]:''));
    return{from,to,stage,what,state,passed:passed.length,waiting:waiting.length,blocked:blocked.length,label}});

  /* ---- each desk: what it holds now ---- */
  const agents={};
  for(const key of Object.keys(AGENCY_NAMES)){const mine=tasks.filter(t=>t.agent===key),blocked=mine.filter(t=>t.state==='blocked'),active=mine.filter(t=>t.state==='active');
    const inbox=handoffs.filter(h=>h.to===key),outbox=handoffs.filter(h=>h.from===key);
    let status=blocked.length?'blocked':active.length?(active.some(t=>t.by==='you')?'needs-you':'working'):'clear',now,next;
    if(key==='augustine'&&!mine.length){status='clear';now=em?'Drafted '+em.drafted+' thank-you '+(em.drafted===1?'email':'emails')+' in your Gmail on '+em.date+'. You send them.':'Ready to draft thank-you emails in your Gmail. Nothing is sent without you.';next='Checks new orders on each worker run.'}
    else if(key==='kaylee'){status='not-connected';now='Creator notes are drafts (docs/email-drafts.md). Name a few creators to Claude or ChatGPT and they will be drafted in your Gmail for you to send.';next='No outreach is sent automatically.'}
    else if(mine.length){const t=blocked[0]||active[0]||mine[0];now=(t.title?'“'+t.title+'”: ':'')+t.text;next=mine.length>1?(mine.length-1)+' more in the queue.':'Nothing else queued.'}
    else{const done=posts.filter(p=>p.stages.some(s=>s.agent===key&&s.state==='done')).length;now=done?'Nothing waiting. '+done+' '+(done===1?'post has':'posts have')+' passed this desk.':'Nothing waiting.';next=key==='stony'&&branding.generationReady!==true?'AI picture generation stays on hold; real photographs do not need it.':'Waits for the next handoff.'}
    agents[key]={key,name:AGENCY_NAMES[key],status,now,next,tasks:mine,inbox,outbox}}

  /* ---- morning page: what worked, what is waiting, what happens today ---- */
  const hour=Number(new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',hour12:false}).format(now))%24;
  const morning={greeting:hour<12?'Good morning.':hour<18?'Good afternoon.':'Good evening.',worked:winner?{post:winner.post,title:winner.title||winner.post,views:winner.views,saves:winner.saves||0,orders:winner.orders||0,revenue:winner.revenue||0}:null,
    workedNote:winner?null:res.length?'Only one post has 1,000+ views so far, so nothing can be compared yet.':'No post has 1,000 views with results logged yet, so nothing is called a winner.',
    topQuestions:aud?(aud.questions||[]).slice(0,3):[],repliesWaiting:pendingReplies.length};
  /* ---- agency map: the jobs from other AI marketing teams that help a candle shop, and their honest status ---- */
  const ON='live',DRAFT='drafts',LATER='not connected yet';
  const departments=[
    {name:'Research',jobs:[['Trend scout','Kian',ON,'Cited research in research/ and each brief'],['Audience listener','Kian',aud?ON:'waiting for first run','Customer questions from comments, counted'],['Competitor watch','Kian',ON,'Official competitor pages, cited']]},
    {name:'Content',jobs:[['Post writer','Bilal + Claude',ON,'Photo briefs with hook tests'],['Carousel builder','James',ON,'Slides from your real photos'],['Brand check','Stony',ON,'Automatic gate: no slop, no unverified claims'],['Approval desk','You',ON,'Nothing posts without you']]},
    {name:'Publish',jobs:[['TikTok poster','Sam',ON,'Metricool via the ChatGPT worker (first upload not yet confirmed)'],['Scheduler','Sam',ON,'One post a day, 20 a month'],['Reels and Shorts poster','Sam',LATER,'Same video could go to Instagram and YouTube once those accounts are connected in Metricool']]},
    {name:'Community',jobs:[['Comment replier','Kaylee',DRAFT,'Reply drafts; you paste them into TikTok'],['Creator outreach','Kaylee',DRAFT,'Gmail drafts; you send'],['Customer thank-yous','Augustine',DRAFT,'Gmail drafts after each order; you send']]},
    {name:'The loop',jobs:[['Post analyst','Marcus',ON,'Tracker with verdicts per hook, pillar and photo'],['Revenue tracker','Marcus',sales?ON:'waiting for first run','Shopify orders per post, exact and estimated'],['Weekly report','Marcus',ON,'reports/ for Claude'],['Loop feeder','Bilal',ON,'Winners become next week’s briefs'],['Morning page','You',ON,'This page']]}];
  const scrapped=[['Voiceover (ElevenLabs)','Paid API; photo slideshows do not need a voice'],['Lead scorer, call booker, CRM sync, payment links','A candle shop sells through its store, not sales calls'],['DM agent, FAQ builder, review asker, lead catcher','Too little volume yet; the comment replier and thank-you emails cover it'],['X poster, newsletter','No X audience; newsletters belong in Shopify Email, not here']];
  /* ---- every job gets the model it should run on ---- */
  const ctx={everPosted:campaigns.some(c=>['scheduled','published'].includes(c.status))};
  for(const t of tasks)Object.assign(t,routeModel(t,ctx));
  for(const [k,a] of Object.entries(agents))a.model=deskModel(k);
  /* ---- what the ChatGPT worker should do on its next run, in order ---- */
  const order={publish:0,results:1,facts:2,slides:3,brand:4};
  const worker=tasks.filter(t=>t.by==='worker').sort((a,b)=>(order[a.stage]??9)-(order[b.stage]??9));
  const you=tasks.filter(t=>t.by==='you'),claude=tasks.filter(t=>t.by==='claude');
  const summary={waitingOnYou:you.length,worker:worker.length,claude:claude.length,blocked:tasks.filter(t=>t.state==='blocked').length,posts:posts.length,
    headline:you.length?you.length+' '+(you.length===1?'thing needs':'things need')+' you':worker.length?'Nothing needs you. The worker has '+worker.length+' '+(worker.length===1?'job':'jobs')+' for its next run.':'Nothing is waiting.'};
  /* one run uses one model: the highest tier any of its jobs needs */
  const runTier=list=>{const k=tierMax(...list.map(t=>t.model.tier));const m=MODEL_TIERS[k];return{tier:k,claude:m.claude,chatgpt:m.chatgpt,effort:m.effort}};
  const models={worker:worker.length?runTier(worker):null,claude:claude.length?runTier(claude):null,rules:['Customers or followers will see it: Sonnet 5.5 or better, never Haiku.','It decides (what to post, which photo, is a result good, something went wrong): Opus 5.5.','Code already does it: no model.','Fable 5.2 only for big redesigns of the app.']};
  return{generatedAt:now.toISOString(),filesKnown:!!files,stages:AGENCY_STAGES,posts,tasks,plan,handoffs,agents,you,worker,claude,summary,models,
    morning,departments,scrapped,audience:aud?{checkedOn:aud.checkedOn,questions:aud.questions||[]}:null,repliesPending:pendingReplies.length,report:rep,emails:em,hold:{generationReady:branding.generationReady===true,reason:branding.reason||''},sales:sales?{checkedOn:sales.checkedOn,age:salesAge,period:sales.period}:null,catalog:{checkedOn:products.checkedOn||null,age:catalogAge}}}

/* The message to paste into ChatGPT for an interactive run. Built from the same task list the scheduled worker reads. */
function workerPrompt(a){
  const L=['You are the shared San Fran Jado worker for Meiya Candle Studio. Work in the local project folder with the server running.',
    'First run: node tools/worker-job.mjs tasks   (it prints this same list from the live server; trust it over this message if they differ).','',
    ...(a.models&&a.models.worker?['Run this on: '+a.models.worker.chatgpt+(a.models.worker.tier==='decide'?' (at least one job needs judgment: '+a.worker.filter(t=>t.model.tier==='decide').map(t=>t.id).join(', ')+')':'')+'.','']:[]),
    'Jobs for this run, in order:'];
  if(!a.worker.length)L.push('  (none) Nothing is queued for you. Report that and stop.');
  a.worker.forEach((t,i)=>L.push('  '+(i+1)+'. ['+AGENCY_NAMES[t.agent]+'] '+(t.title?'“'+t.title+'”: ':'')+t.text+(t.command?'  Command: '+t.command:'')+'  Model: '+t.model.chatgpt+'.'));
  L.push('','Rules: never approve a post yourself. A post the owner approved in the app (queued) is authorized to publish at that exact revision: no separate OWNER APPROVED line is needed. Never publish anything that is not queued, never retry an uncertain result, never invent a number. Spending, price changes, new accounts and sending emails or messages still need OWNER APPROVED.',
    'Posts made from the owner’s real photographs need no AI label. Posts with AI pictures need disclosures.aiGenerated: true on the receipt.',
    'If a job cannot be done, say exactly why and leave it as it is. Finish by listing what you did with IDs and links.');
  return L.join('\n')}

if(typeof module==='object'&&module.exports)module.exports={shopPost,shopWords,holidayPlan,ACCOUNTS,FORMATS,ownerPosts,textInApp,agencyState,brandLint,replyCheck,workerPrompt,expandBriefs,routeModel,deskModel,MODEL_TIERS,AGENCY_DESK_MODELS,AGENCY_STAGES,AGENCY_EDGES,AGENCY_NAMES};

/* ---------- SALES BY POST (Marcus) ----------
   The worker reads Shopify once a week and imports totals only (no customer data):
   exact   = sessions/orders/revenue whose utm_campaign is the post id (the tagged link was used);
   estimate= orders Shopify credits to TikTok as referrer, on the day of a post or the next day, split evenly between posts live then.
   Exact and estimated numbers are never added together silently. */
const SALES_WINDOW_DAYS=2;
function attributeSales(sales,posts){
  const out={},empty=()=>({exact:{sessions:null,orders:null,revenue:null},estimate:{orders:0,revenue:0,sessions:0},days:[]});
  const list=(posts||[]).filter(p=>p&&p.key&&/^\d{4}-\d{2}-\d{2}/.test(p.date||''));list.forEach(p=>out[p.key]=empty());
  if(!sales)return{posts:out,unattributed:{orders:0,revenue:0,sessions:0},period:null};
  for(const r of sales.byCampaign||[]){const o=out[r.campaign]||(out[r.campaign]=empty());o.exact={sessions:r.sessions??null,orders:r.orders??null,revenue:r.revenue??null}}
  const dayN=d=>Math.floor(Date.parse(d.slice(0,10)+'T00:00:00Z')/864e5),un={orders:0,revenue:0,sessions:0};
  for(const d of sales.tiktokDaily||[]){const n=dayN(d.date),live=list.filter(p=>{const s=dayN(p.date);return n>=s&&n<s+SALES_WINDOW_DAYS});
    for(const k of ['orders','revenue','sessions']){const v=+d[k]||0;if(!v)continue;if(!live.length){un[k]+=v;continue}live.forEach(p=>{out[p.key].estimate[k]+=v/live.length})}
    live.forEach(p=>out[p.key].days.push(d.date))}
  for(const o of Object.values(out))for(const k of ['orders','revenue','sessions'])o.estimate[k]=Math.round(o.estimate[k]*100)/100;
  for(const k of Object.keys(un))un[k]=Math.round(un[k]*100)/100;
  return{posts:out,unattributed:un,period:sales.period||null,checkedOn:sales.checkedOn||null,method:sales.method||''}}
if(typeof module==='object'&&module.exports)module.exports.attributeSales=attributeSales;
