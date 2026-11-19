// Safe self-update, run by the launchers before the app starts (and usable by hand: node tools/update.mjs).
// It only ever FAST-FORWARDS a CLEAN checkout of `main` to origin/main. In every other case it changes nothing
// and says why in plain words. It never touches .runtime/ (git-ignored private records) and never blocks startup.
import {execFileSync} from 'node:child_process';import path from 'node:path';import {fileURLToPath} from 'node:url';import {existsSync} from 'node:fs';
const root=process.env.SEAJADO_ROOT?path.resolve(process.env.SEAJADO_ROOT):path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const port=Number(process.env.PORT||4175);
const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:30000,env:{...process.env,GIT_TERMINAL_PROMPT:'0'}}).trim();  /* never hang waiting for a password */
export async function update({checkRunning=true}={}){let rescued='';
 if(!existsSync(path.join(root,'.git')))return{status:'skipped',reason:'This folder is not a git copy (for example a ZIP download), so it cannot update itself. See README.md, "Updating".'};
 try{git('--version')}catch{return{status:'skipped',reason:'Git is not installed, so the app cannot check for updates.'}}
 if(checkRunning){try{const r=await fetch('http://127.0.0.1:'+port+'/api/version',{signal:AbortSignal.timeout(1200)});if(r.ok)return{status:'skipped',reason:'The app is already running. Close its window, then start it again to update.'}}catch{}}
 const branch=git('rev-parse','--abbrev-ref','HEAD');if(branch!=='main')return{status:'skipped',reason:'This copy is on branch "'+branch+'", not main. Switch to main to get updates (git checkout main).'};
 {let dirty=git('status','--porcelain','--untracked-files=no').split('\n').filter(Boolean).map(l=>l.replace(/^\s*\S+\s+/,''));
  /* photos added the old way edited the tracked photo list: move them to the private list first, then the copy is clean */
  dirty=git('status','--porcelain','--untracked-files=no').split('\n').filter(Boolean).map(l=>l.replace(/^\s*\S+\s+/,''));
  if(dirty.some(f=>f==='docs/brand/asset-manifest.json')){try{const {rescue}=await import('./rescue-photos.mjs');const r=await rescue({root});if(r.moved.length)rescued='Moved '+r.moved.length+' of your photos into your private photo list. '}catch(e){return{status:'skipped',reason:'Your new photos could not be moved aside safely ('+String(e.message).slice(0,120)+'), so nothing was changed. Run: node tools/rescue-photos.mjs'}}}}
 /* what is left may be only line-ending noise (a file stored with Windows CRLF): not a real change, safe to replace */
 const left=git('status','--porcelain','--untracked-files=no').split('\n').filter(Boolean).map(l=>l.replace(/^\s*\S+\s+/,'')),eolOnly=left.length>0&&left.every(f=>{try{git('diff','--quiet','--ignore-cr-at-eol','--',f);return true}catch{return false}});
 if(left.length&&!eolOnly)return{status:'skipped',reason:'This copy has local changes to project files. Updating could overwrite them, so nothing was changed. Ask Claude or Codex to save them on a branch first.'};
 const before=git('rev-parse','HEAD');
 try{git('fetch','--quiet','origin','main')}catch(e){const err=String(e.stderr||e.message||'');
   /* the repository is private: a computer that never signed in to GitHub cannot fetch, and this background check cannot show a sign-in window */
   if(/authentication|could not read username|terminal prompts disabled|repository not found|403|401|permission denied|credential/i.test(err))return{status:'skipped',reason:'GitHub needs you to sign in once on this computer. Close the app, open PowerShell in the project folder and run: git pull  (a GitHub sign-in window opens; sign in with the account that owns SeaJado). Then start the app again. Running the version you have ('+before.slice(0,7)+').',commit:before,needsSignIn:true};
   return{status:'skipped',reason:'Could not reach GitHub (no internet, or GitHub is down). Running the version you have ('+before.slice(0,7)+'). It tries again next time you start the app.',commit:before}}
 const remote=git('rev-parse','origin/main');if(remote===before)return{status:'current',reason:rescued+'Up to date ('+before.slice(0,7)+').',commit:before};
 let ancestor=true;try{git('merge-base','--is-ancestor','HEAD','origin/main')}catch{ancestor=false}
 if(!ancestor)return{status:'skipped',reason:'This copy has commits that are not on GitHub, so it cannot be fast-forwarded. Nothing was changed; ask Claude or Codex to sort it out.',commit:before};
 try{if(eolOnly)git('reset','--hard','--quiet','origin/main');else git('merge','--ff-only','--quiet','origin/main')}catch(e){return{status:'skipped',reason:'The update could not be applied cleanly, so nothing was changed. '+String(e.stderr||e.message).split('\n')[0].slice(0,160),commit:before}}
 const after=git('rev-parse','HEAD'),n=git('rev-list','--count',before+'..'+after);
 return{status:'updated',reason:rescued+'Updated from '+before.slice(0,7)+' to '+after.slice(0,7)+' ('+n+' new '+(n==='1'?'change':'changes')+' from GitHub).',commit:after,from:before}}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 let r;try{r=await update();console.log((r.status==='updated'?'Update: ':r.status==='current'?'Version: ':'Update skipped: ')+r.reason)}
 catch(e){r={status:'skipped',reason:String(e.message).slice(0,200)};console.log('Update skipped: '+r.reason)}
 /* remembered so the app can show it (the black window is easy to miss) */
 try{const {writeFileSync,mkdirSync}=await import('node:fs');const rt=process.env.SEAJADO_RUNTIME?path.resolve(process.env.SEAJADO_RUNTIME):path.join(root,'.runtime');mkdirSync(rt,{recursive:true});writeFileSync(path.join(rt,'last-update.json'),JSON.stringify({at:new Date().toISOString(),status:r.status,reason:r.reason}))}catch{}
 process.exit(0)}
