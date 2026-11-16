// Renders chosen illustrated posts (src/js/09-content.js) into 1080x1920 slide images and a short MP4 each,
// and writes a review-candidate JSON for the worker queue (node tools/worker-job.mjs import candidates/<id>.json).
// Needs: playwright, ffmpeg. Nothing is approved or published by this script.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {execFileSync}=require('child_process');
const root=path.resolve(__dirname,'..');const SECONDS=2.5;
const PICKS=[
 {show:'space-1',id:'room-decor-illustrated-v1',pillar:'Spaces',
  research:[{url:'https://www.krumzi.com/blog/how-to-make-tiktok-carousel-posts-a-complete-guide-2026',observed:'Vendor guide (directional, not verified): carousels earn more saves than video, the first slide matters most, keep text short and consistent.',decision:'Hook on slide 1, one idea per slide, five short slides, same style throughout.'},
            {url:'https://www.cinerads.com/blog/how-to-add-text-hooks-to-tiktok-product-slideshows',observed:'Vendor guide: one claim per hook, short text per slide.',decision:'Slide 1 states one idea in 8 words or fewer.'}],
  hypothesis:'An illustrated version of the owner\'s own room-decor format can hold attention and earn saves. The owner\'s @matchastudy56 room-decor slideshow showed 2,496 views, 202 likes, 50 saves (screenshot, not verified analytics). Untested for this version.',
  brief:'Owner\'s proven theme (small things that make a room feel like yours) rebuilt as original illustration: books, something green, a matcha ritual, a candle for the corner.'},
 {show:'scent-1',id:'tea-order-quiz-v1',pillar:'Scent / tea',
  research:[{url:'https://www.qogita.com/blog/7-fragrance-trends-of-2026/',observed:'Retailer blog (vendor, no method shown): matcha as a fragrance note up 173% in search interest; tea scents up 45% in social mentions.',decision:'Tea-led hook; the quiz asks for comments with the tea order.'},
            {url:'https://www.livingetc.com/us/features/tea-home-fragrance-trend',observed:'Editorial: tea is a rising home-fragrance theme; white tea and jasmine blends appear.',decision:'Map four tea orders to the four current scents, scent notes only, no ingredient claims.'}],
  hypothesis:'A tea-order quiz that asks for comments will earn more comments than a statement post. Untested.',
  brief:'Which Meiya matches your tea order? Four tea moments mapped to No.04, No.02, No.01, No.03. Each scent has its own colour world.'},
 {show:'care-1',id:'candle-tunnel-v1',pillar:'Candle care',
  research:[{url:'https://www.beautyindependent.com/otherlands-candle-care-content-sizzles-tiktok/',observed:'Trade press (reported): a candle-care tunneling-fix video from Otherland passed 6.6M views and the brand says site conversions rise when content goes viral. Figures not independently verified.',decision:'Educational diagram format: why a candle tunnels and four habits for an even burn, general advice only.'}],
  hypothesis:'Candle-care education earns saves and shares more than product-first posts. Untested for Meiya.',
  brief:'Problem-first hook, diagram of tunneled vs even melt pool, four numbered habits, never leave a flame unattended.'}
];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900}});await p.goto('file://'+path.join(root,'meiya-office.html'));await p.waitForTimeout(600);
 for(const pick of PICKS){const slides=await p.evaluate(async id=>{const s=SHOWS.find(x=>x.id===id);const cv=document.createElement('canvas');cv.width=1080;cv.height=1920;const g=cv.getContext('2d');const out=[];for(const sl of s.slides){renderSlide(g,sl,1080,1920);out.push(cv.toDataURL('image/png'))}return{slides:out,caption:s.caption,title:s.slides[0].t,name:s.name}},pick.show);
  const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'slides-'));slides.slides.forEach((d,i)=>fs.writeFileSync(path.join(tmp,`s${i+1}.png`),Buffer.from(d.split(',')[1],'base64')));
  const mp4=path.join(root,'media',pick.id+'.mp4');
  execFileSync('ffmpeg',['-v','error','-y','-framerate',String(1/SECONDS),'-i',path.join(tmp,'s%d.png'),'-vf','fps=30,format=yuv420p','-c:v','libx264','-crf','20','-movflags','+faststart',mp4]);
  const n=slides.slides.length,keys=[1,Math.ceil(n/2),n],images=[];
  for(const k of keys){const jpg=`${pick.id}-${k}.jpg`;execFileSync('ffmpeg',['-v','error','-y','-i',path.join(tmp,`s${k}.png`),'-q:v','3',path.join(root,'media',jpg)]);images.push('/media/'+jpg)}
  const cand={id:pick.id,revision:1,title:slides.title,account:'@matchastudy56',pillar:pick.pillar,style:'Original illustration · editorial type',media:['/media/'+pick.id+'.mp4'],images,caption:slides.caption.replace(/\n\n#/,'\n\n#'),research:pick.research,hypothesis:pick.hypothesis,
   measurement:'Record views, saves, comments, profile visits, website clicks (tagged link) and attributable orders where available. No conversion promise. Compare against the owner\'s own room-decor post and against the other two candidates.',
   checks:['No photographs and no AI-generated imagery: original flat illustrations drawn in code. No fake quote, discount, price, ingredient claim or health claim.','Only verified scent notes (No.04: Asian Plum, Green Tea, Vetiver; No.02: Jasmine, White Tea, Soft Sandalwood). Other scents are named only. Scent notes are not ingredients.','Website CTA only. TikTok Shop not used.',`${n}-slide video, ${(n*SECONDS).toFixed(1)} seconds, no audio (no music license claimed). Illustrations show mood, not the exact product jar.`],
   brief:pick.brief,provenance:'Original illustrations drawn in code with AI assistance (Claude). No camera photographs and no AI-generated photographic images. TikTok\'s AI label targets realistic AI imagery; the owner may still choose to enable it.',aiDisclosure:false};
  fs.writeFileSync(path.join(root,'candidates',pick.id+'.json'),JSON.stringify(cand,null,1));console.log(pick.id,n+' slides',(fs.statSync(mp4).size/1024).toFixed(0)+' KB mp4')}
 await b.close()})();
