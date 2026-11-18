// Safe self-update, run by the launchers before the app starts (and usable by hand: node tools/update.mjs).
// It only ever FAST-FORWARDS a CLEAN checkout of `main` to origin/main. In every other case it changes nothing
// and says why in plain words. It never touches .runtime/ (git-ignored private records) and never blocks startup.
import {execFileSync} from 'node:child_process';import path from 'node:path';import {fileURLToPath} from 'node:url';import {existsSync} from 'node:fs';
const root=process.env.SEAJADO_ROOT?path.resolve(process.env.SEAJADO_ROOT):path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const port=Number(process.env.PORT||4175);
const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:30000}).trim();
export async function update({checkRunning=true}={}){
 if(!existsSync(path.join(root,'.git')))return{status:'skipped',reason:'This folder is not a git copy (for example a ZIP download), so it cannot update itself. See README.md, "Updating".'};
 try{git('--version')}catch{return{status:'skipped',reason:'Git is not installed, so the app cannot check for updates.'}}
 if(checkRunning){try{const r=await fetch('http://127.0.0.1:'+port+'/api/version',{signal:AbortSignal.timeout(1200)});if(r.ok)return{status:'skipped',reason:'The app is already running. Close its window, then start it again to update.'}}catch{}}
 const branch=git('rev-parse','--abbrev-ref','HEAD');if(branch!=='main')return{status:'skipped',reason:'This copy is on branch "'+branch+'", not main. Switch to main to get updates (git checkout main).'};
 if(git('status','--porcelain','--untracked-files=no'))return{status:'skipped',reason:'This copy has local changes to project files. Updating could overwrite them, so nothing was changed. Ask Claude or Codex to save them on a branch first.'};
 const before=git('rev-parse','HEAD');
 try{git('fetch','--quiet','origin','main')}catch{return{status:'skipped',reason:'Could not reach GitHub (offline, or not signed in). Starting the version you have ('+before.slice(0,7)+').',commit:before}}
 const remote=git('rev-parse','origin/main');if(remote===before)return{status:'current',reason:'Up to date ('+before.slice(0,7)+').',commit:before};
 let ancestor=true;try{git('merge-base','--is-ancestor','HEAD','origin/main')}catch{ancestor=false}
 if(!ancestor)return{status:'skipped',reason:'This copy has commits that are not on GitHub, so it cannot be fast-forwarded. Nothing was changed; ask Claude or Codex to sort it out.',commit:before};
 try{git('merge','--ff-only','--quiet','origin/main')}catch(e){return{status:'skipped',reason:'The update could not be applied cleanly, so nothing was changed. '+String(e.stderr||e.message).split('\n')[0].slice(0,160),commit:before}}
 const after=git('rev-parse','HEAD'),n=git('rev-list','--count',before+'..'+after);
 return{status:'updated',reason:'Updated from '+before.slice(0,7)+' to '+after.slice(0,7)+' ('+n+' new '+(n==='1'?'change':'changes')+' from GitHub).',commit:after,from:before}}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const r=await update();console.log((r.status==='updated'?'Update: ':r.status==='current'?'Version: ':'Update skipped: ')+r.reason)}
 catch(e){console.log('Update skipped: '+String(e.message).slice(0,200))}
 process.exit(0)}
