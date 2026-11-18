// The launcher's self-update: it may only fast-forward a clean main, and must say why whenever it skips.
import {test} from 'node:test';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';import {mkdtemp,writeFile,readFile,mkdir} from 'node:fs/promises';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';
const tool=path.join(path.dirname(fileURLToPath(import.meta.url)),'..','tools','update.mjs');
const g=(cwd,...a)=>execFileSync('git',a,{cwd,encoding:'utf8',env:{...process.env,GIT_AUTHOR_NAME:'t',GIT_AUTHOR_EMAIL:'t@t',GIT_COMMITTER_NAME:'t',GIT_COMMITTER_EMAIL:'t@t'}}).trim();
async function setup(){const d=await mkdtemp(path.join(os.tmpdir(),'sfj-upd-')),origin=path.join(d,'origin.git'),up=path.join(d,'up'),pc=path.join(d,'pc');
 g(d,'init','--bare','-b','main',origin);g(d,'clone','-q',origin,up);await writeFile(path.join(up,'a.txt'),'1');g(up,'add','.');g(up,'commit','-qm','one');g(up,'push','-q','origin','main');
 g(d,'clone','-q',origin,pc);await mkdir(path.join(pc,'.runtime'));await writeFile(path.join(pc,'.runtime','workflow.json'),'{"private":true}');await writeFile(path.join(pc,'.gitignore'),'.runtime/\n');
 const push=async t=>{await writeFile(path.join(up,'a.txt'),t);g(up,'commit','-qam',t);g(up,'push','-q','origin','main')};return{d,pc,push}}
const run=pc=>execFileSync(process.execPath,[tool],{encoding:'utf8',env:{...process.env,SEAJADO_ROOT:pc,PORT:'1'}}).trim();
test('a clean main behind GitHub is fast-forwarded, and private records are untouched',async()=>{const {pc,push}=await setup();await push('2');
 assert.match(run(pc),/^Update: Updated from \w{7} to \w{7} \(1 new change/);assert.equal(await readFile(path.join(pc,'a.txt'),'utf8'),'2');assert.equal(await readFile(path.join(pc,'.runtime','workflow.json'),'utf8'),'{"private":true}');
 assert.match(run(pc),/^Version: Up to date/);});
test('local changes, another branch or diverged history: nothing changes and it says why',async()=>{
 let {pc,push}=await setup();await push('2');await writeFile(path.join(pc,'a.txt'),'mine');assert.match(run(pc),/local changes/);assert.equal(await readFile(path.join(pc,'a.txt'),'utf8'),'mine');
 ({pc,push}=await setup());await push('2');g(pc,'checkout','-qb','feature');assert.match(run(pc),/branch "feature"/);
 ({pc,push}=await setup());await push('2');await writeFile(path.join(pc,'b.txt'),'x');g(pc,'add','b.txt');g(pc,'-c','user.name=t','-c','user.email=t@t','commit','-qm','local');const head=g(pc,'rev-parse','HEAD');
 assert.match(run(pc),/commits that are not on GitHub/);assert.equal(g(pc,'rev-parse','HEAD'),head);});
test('not a git copy (ZIP download): skipped with a pointer to the README',async()=>{const d=await mkdtemp(path.join(os.tmpdir(),'sfj-zip-'));assert.match(run(d),/not a git copy/);});
