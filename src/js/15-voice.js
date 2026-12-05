'use strict';
/* ---------- Voice: speak instead of clicking or typing ----------
   Click the 🎤 button (or press V) and speak. With a text box selected, your words are typed into it.
   Otherwise they are a command: go places, open tabs, add a goal, connect the calendar.
   For safety, nothing is approved, posted, sent or deleted by voice: those stay clicks.
   Uses the browser's built-in speech recognition (Chrome and Edge). In Chrome the audio is turned into text by Google's
   speech service, in Edge by Microsoft's; AgentCity itself keeps no recordings. */
const VC_NUM={one:1,once:1,two:2,twice:2,three:3,thrice:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,fourteen:14,fifteen:15,twenty:20,'twenty one':21};
const VC_HELP=['“go to the city” · “open Meiya” · “my desk”','“Conviction Desk” · “this week” · “evidence” · “write next week”','“Personal HQ” · “calendar” · “goals” · “career” · “my resume” · “applications” · “outreach”','“add goal run three times a week” · “add goal finish my portfolio”','“connect my calendar” · “what can I say”','With a text box selected, I type what you say.'];
/* Turn what was heard into a command. Pure, so it can be tested. */
function vcParse(raw){const t=String(raw||'').toLowerCase().replace(/[.!?,]+$/g,'').replace(/\s+/g,' ').trim();if(!t)return{kind:'none'};
  const m=/^(?:add|new|set|create)(?: a)? goal(?: to)?[: ]+(.+)$/.exec(t);
  if(m){let text=m[1].trim(),perWeek=null;const w=/(?:,\s*|\s+)(\d+|[a-z]+(?: one)?)\s*(?:times?)?\s*(?:a|per|each|every)\s*week$/.exec(text)||/(?:,\s*|\s+)(once|twice|thrice)\s*(?:a|per|each|every)\s*week$/.exec(text);
    if(w){const n=/^\d+$/.test(w[1])?Number(w[1]):VC_NUM[w[1]];if(n){perWeek=n;text=text.slice(0,w.index).trim()}}else if(/(?:every ?day|daily)$/.test(text)){perWeek=7;text=text.replace(/\s*(?:every ?day|daily)$/,'').trim()}
    return text?{kind:'goal',text:text.charAt(0).toUpperCase()+text.slice(1),perWeek}:{kind:'none'}}
  if(/\b(approve|post it|publish|send|delete|remove|schedule)\b/.test(t)&&!/\bwhat can i say\b/.test(t))return{kind:'refuse'};
  if(/(what can i say|help|commands)/.test(t))return{kind:'help'};
  if(/connect.*calendar|calendar.*connect/.test(t))return{kind:'connect'};
  if(/\b(city|street|outside|map)\b/.test(t))return{kind:'go',to:'city'};
  if(/\b(my desk|your desk|owner desk)\b/.test(t))return{kind:'go',to:'desk'};
  if(/\b(caf[eé]|matcha)\b/.test(t))return{kind:'go',to:'cafe'};
  const tabs=[[/\b(resume|cv)\b/,'personal','career','resume'],[/\b(application|applications|apply|tailor|cover letter|job)\b/,'personal','career',/tailor|cover letter|job/.test(t)?'tailor':'apps'],[/\b(outreach|contacts?|recruiters?)\b/,'personal','career','outreach'],
    [/\bcareer\b/,'personal','career',null],[/\b(calendar|schedule|exams?|deadlines?|classes)\b/,'personal','calendar',null],[/\bgoals?\b/,'personal','goals',null],
    [/\b(this week|next week|week)\b/,'conviction','week',null],[/\b(evidence|backtests?|strateg(?:y|ies))\b/,'conviction','evidence',null],[/\b(write|batch|draft)\b/,'conviction','write',null],[/\bposts?\b/,/conviction/.test(t)?'conviction':(typeof scene!=='undefined'&&scene==='building'&&typeof bdKind!=='undefined'?bdKind:'conviction'),'posts',null]];
  if(/\bpersonal\b/.test(t)&&!tabs.slice(0,6).some(([re])=>re.test(t)))return{kind:'building',b:'personal',tab:null};
  if(/\bconviction\b/.test(t)&&!tabs.slice(6).some(([re])=>re.test(t)))return{kind:'building',b:'conviction',tab:null};
  for(const [re,b,tab,sub] of tabs)if(re.test(t))return{kind:'building',b:b==='personal'||b==='conviction'?b:'conviction',tab,sub};
  if(/\b(meiya|office|hq|headquarters|team|agency)\b/.test(t))return{kind:'go',to:'office'};
  if(/\b(back|go back)\b/.test(t))return{kind:'back'};
  return{kind:'unknown',heard:t}}
function vcOpen(kind,tab,sub){if(tab)bdTab[kind]=tab;if(sub)bdCareerTab=sub;if(scene==='building'&&bdKind===kind)buildingView(kind);else enterBuilding(kind)}
async function vcRun(cmd){
  switch(cmd.kind){
   case 'help':say('You can say: '+VC_HELP.join(' · '));break;
   case 'refuse':say('For safety, approving, posting, sending and deleting stay clicks. I can take you there: say “posts” or “my desk”.');break;
   case 'go':if(cmd.to==='city'){scene='city';push();nav()}else if(cmd.to==='office')enterOffice();else if(cmd.to==='cafe')enterCafe();else if(cmd.to==='desk'){if(scene!=='office'){scene='office';push();nav()}visit(OWNER)}say('Going there.');break;
   case 'back':back();break;
   case 'building':vcOpen(cmd.b,cmd.tab,cmd.sub);say((cmd.b==='personal'?'Personal HQ':'Conviction Desk')+(cmd.tab?' · '+cmd.tab:''));break;
   case 'connect':vcOpen('personal','calendar');window.open('https://calendar.google.com/calendar/r/settings','_blank','noopener');say('Opened Google Calendar settings in a new tab: click your calendar, copy “Secret address in iCal format”, come back and press Paste.');break;
   case 'goal':try{await bdPost('/api/personal',{action:'goal-add',text:cmd.text,area:/run|gym|walk|sleep|water|eat|health|workout|lift/i.test(cmd.text)?'Health':/study|class|exam|read|homework/i.test(cmd.text)?'School':/apply|intern|resume|portfolio|network|job/i.test(cmd.text)?'Career':/save|budget|money|spend/i.test(cmd.text)?'Money':'Life',perWeek:cmd.perWeek||''});
     say('Goal added: '+cmd.text+(cmd.perWeek?' · '+cmd.perWeek+' times a week':''));if(scene==='building'&&bdKind==='personal')buildingView('personal')}catch(e){say('Could not add the goal: '+e.message)}break;
   case 'unknown':say('I heard “'+cmd.heard+'”. Say “what can I say” for the list.');break}}
(function voice(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition,tools=document.querySelector('.gamebar .tools');if(!tools)return;
  const btn=document.createElement('button');btn.id='voiceBtn';btn.type='button';btn.textContent='🎤 Voice';btn.setAttribute('aria-pressed','false');btn.title='Speak a command or dictate into the selected box (shortcut: V)';tools.prepend(btn);
  const bubble=document.createElement('div');bubble.id='voiceBubble';bubble.setAttribute('role','status');bubble.setAttribute('aria-live','polite');bubble.hidden=true;document.body.append(bubble);
  if(!SR){btn.onclick=()=>say('Voice needs Chrome or Edge. This browser has no speech recognition.');return}
  let rec=null,target=null,listening=false;
  const stop=()=>{listening=false;btn.setAttribute('aria-pressed','false');btn.textContent='🎤 Voice';setTimeout(()=>{if(!listening)bubble.hidden=true},1800)};
  const start=()=>{if(listening){rec&&rec.stop();return}const a=document.activeElement;target=a&&(a.tagName==='TEXTAREA'||(a.tagName==='INPUT'&&/^(text|search|url|)$/.test(a.type)))?a:null;
    rec=new SR();rec.lang=navigator.language||'en-US';rec.interimResults=true;rec.continuous=!!target;rec.maxAlternatives=1;let finalText='';
    rec.onresult=e=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal){finalText+=r[0].transcript;if(target){const add=r[0].transcript.trim(),v=target.value,sep=v&&!/\s$/.test(v)?' ':'';target.value=v+sep+add;target.dispatchEvent(new Event('input',{bubbles:true}));target.dispatchEvent(new Event('change',{bubbles:true}))}}else interim+=r[0].transcript}
      bubble.textContent=(target?'Typing: ':'Heard: ')+(finalText+interim).trim()};
    rec.onerror=e=>{bubble.textContent=e.error==='not-allowed'||e.error==='service-not-allowed'?'Microphone blocked. Click the lock icon in the address bar and allow the microphone.':e.error==='no-speech'?'I did not hear anything.':'Voice stopped: '+e.error;stop()};
    rec.onend=()=>{const t=finalText.trim();stop();if(!target&&t)vcRun(vcParse(t))};
    try{rec.start();listening=true;btn.setAttribute('aria-pressed','true');btn.textContent='● Listening…';bubble.hidden=false;bubble.textContent=target?'Speak: I’ll type into the selected box. Click 🎤 again to stop.':'Listening… say a command, or “what can I say”.'}catch(e){say('Voice could not start: '+e.message)}};
  btn.addEventListener('mousedown',e=>e.preventDefault());/* keep the text box selected */btn.onclick=start;
  document.addEventListener('keydown',e=>{if((e.key==='v'||e.key==='V')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const a=document.activeElement;if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.tagName==='SELECT'||a.isContentEditable))return;e.preventDefault();start()}});
})();
window.agentVoice={parse:vcParse};
