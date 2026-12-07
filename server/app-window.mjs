// Where to open AgentCity as its own app window (no tabs or address bar, tower icon in the taskbar):
// Microsoft Edge (every Windows 10/11 PC has it) or Chrome on Windows; Chrome or Edge on a Mac.
// Returns null to use a normal browser tab instead (Linux, nothing found, or SEAJADO_BROWSER=tab).
import {existsSync} from 'node:fs';import path from 'node:path';
export function appBrowser({platform=process.platform,env=process.env,exists=existsSync,join=platform==='win32'?path.win32.join:path.join}={}){
 if(env.SEAJADO_BROWSER==='tab')return null;
 const flags=u=>['--app='+u,'--window-size=1440,900'];
 if(platform==='win32'){const dirs=[env['ProgramFiles(x86)'],env.ProgramFiles,env.LOCALAPPDATA].filter(Boolean);
  for(const rel of ['Microsoft\\Edge\\Application\\msedge.exe','Google\\Chrome\\Application\\chrome.exe'])for(const d of dirs){const f=join(d,rel);if(exists(f))return{cmd:f,args:flags}}}
 if(platform==='darwin')for(const app of ['Google Chrome','Microsoft Edge'])if(exists('/Applications/'+app+'.app'))return{cmd:'open',args:u=>['-na',app,'--args',...flags(u)]};
 return null}
