// Node equivalent of bundle.py for Windows systems without a working Python runtime.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const drafts={art:read('streams-art-scent-gifting.md'),styling:read('streams-styling-studio.md'),research:read('research/2026-11-16-competitor-research.md'),playbook:read('research/playbook-v1.md')};
fs.writeFileSync(path.join(root,'src/data/drafts.js'),'window.MEIYA_DRAFTS='+JSON.stringify(drafts).replaceAll('</','<\\/')+';\n');
const briefDir=path.join(root,'briefs'),briefs=fs.existsSync(briefDir)?fs.readdirSync(briefDir).filter(f=>f.endsWith('.json')).sort().map(f=>JSON.parse(fs.readFileSync(path.join(briefDir,f),'utf8'))):[];const dataFile=n=>{try{return JSON.parse(read('src/data/'+n))}catch{return {}}},shared={products:dataFile('products.json'),branding:dataFile('branding.json'),tools:dataFile('tool-status.json'),decisions:dataFile('decisions.json')};
fs.writeFileSync(path.join(root,'src/data/briefs.js'),'window.MEIYA_BRIEFS='+JSON.stringify(briefs).replaceAll('</','<\\/')+';\nwindow.MEIYA_DATA='+JSON.stringify(shared).replaceAll('</','<\\/')+';\n');
fs.writeFileSync(path.join(root,'src/data/photo.js'),"window.MEIYA_PHOTO='data:image/jpeg;base64,"+fs.readFileSync(path.join(root,'src/assets/product.jpg')).toString('base64')+"';\n");
const tags=['data/photo.js','data/drafts.js','data/briefs.js',...fs.readdirSync(path.join(root,'src/js')).filter(f=>f.endsWith('.js')).sort().map(f=>'js/'+f)].map(f=>`<script src="${f}"></script>\n`).join('');
const index=read('src/index.html').replace(/(<script src="[^"]+"><\/script>\r?\n)+/,tags);fs.writeFileSync(path.join(root,'src/index.html'),index);
const html=index.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,p)=>'<style>\n'+read('src/'+p)+'</style>').replace(/<script src="([^"]+)"><\/script>/g,(_,p)=>'<script>\n'+read('src/'+p).replaceAll('</script','<\\/script')+'</script>');fs.writeFileSync(path.join(root,'meiya-office.html'),html);console.log('Bundled '+html.length+' characters');
