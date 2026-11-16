import path from 'node:path';
/* Returns the absolute file to serve, or null. Pure function so it can be tested with Windows path rules too.
   Rejects backslashes, dot segments, dotfiles (.runtime, .git) and anything outside src/, media/ or the bundled preview. */
export function safeStaticPath(root,pathname,lib=path){let name;try{name=decodeURIComponent(pathname);}catch{return null;}
 if(name.includes('\\')||name.includes('\0'))return null;
 if(!/^\/(src\/|media\/|meiya-office\.html$)/.test(name))return null;
 if(name.split('/').some(x=>x==='..'||x==='.'||x.startsWith('.')))return null;
 const file=lib.resolve(root,'.'+name),rel=lib.relative(root,file);
 if(!rel||rel.startsWith('..')||lib.isAbsolute(rel))return null;
 const parts=rel.split(lib.sep);if(parts.some(x=>x.startsWith('.')))return null;
 if(!(parts[0]==='src'||parts[0]==='media'||rel==='meiya-office.html'))return null;
 return file;}
