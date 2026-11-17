// Photo intake: the owner drops product photos on Stony's desk. The original is kept byte-for-byte,
// a 9:16 crop made in the browser is saved for slides, and both are recorded in the asset manifest.
import {readFile,writeFile,rename,mkdir} from 'node:fs/promises';import path from 'node:path';import {createHash} from 'node:crypto';
const PNG=Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]);
const kind=b=>b.subarray(0,8).equals(PNG)?'png':b[0]===0xff&&b[1]===0xd8&&b[2]===0xff?'jpg':null;
function size(b,k){if(k==='png')return{width:b.readUInt32BE(16),height:b.readUInt32BE(20)};let i=2;while(i<b.length-9){if(b[i]!==0xff){i++;continue}const m=b[i+1],len=b.readUInt16BE(i+2);if(m>=0xc0&&m<=0xcf&&![0xc4,0xc8,0xcc].includes(m))return{height:b.readUInt16BE(i+5),width:b.readUInt16BE(i+7)};i+=2+len}return null}
const atomic=async(f,data)=>{await mkdir(path.dirname(f),{recursive:true});await writeFile(f+'.tmp',data);await rename(f+'.tmp',f)};
const slugify=s=>String(s||'photo').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'photo';
export async function intakePhoto(root,mediaDir,b,today=new Date().toISOString().slice(0,10)){
 const dataOf=(u,what)=>{const m=/^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/.exec(String(u||''));if(!m)throw Error(what+' must be a PNG or JPEG');return Buffer.from(m[2],'base64')};
 const orig=dataOf(b.original,'The photo'),crop=dataOf(b.crop,'The crop'),ok=kind(orig);if(!ok)throw Error('The photo is not a PNG or JPEG file');if(orig.length>30e6)throw Error('The photo is over 30 MB');
 if(kind(crop)!=='jpg')throw Error('The crop must be a JPEG');const cs=size(crop,'jpg');if(!cs||Math.abs(cs.width/cs.height-9/16)>.01||cs.width<720)throw Error('The crop must be 9:16 and at least 720 pixels wide');
 const scent=b.scent===null||b.scent===undefined||b.scent===''?null:String(b.scent);if(scent!==null&&!/^0[1-4]$|^group$/.test(scent))throw Error('Scent must be 01-04, group, or empty');
 const mf=path.join(root,'docs/brand/asset-manifest.json'),df=path.join(root,'docs/brand/derivatives.json'),manifest=JSON.parse(await readFile(mf,'utf8'));let derivs=[];try{derivs=JSON.parse(await readFile(df,'utf8'))}catch{}
 const sha=createHash('sha256').update(orig).digest('hex'),dup=manifest.find(a=>a.sha256===sha);if(dup)throw Error('This exact photo is already catalogued as asset '+dup.id+'.');
 const id=Math.max(0,...manifest.map(a=>a.id))+1,slug=slugify(b.note),dims=size(orig,ok)||{width:null,height:null};
 const file='assets/product-shoot/'+today+'/'+String(id).padStart(2,'0')+'-'+slug+'.'+ok,cropName='photo-'+id+'-'+slug+'.jpg';
 await atomic(path.join(root,file),orig);await atomic(path.join(mediaDir,cropName),crop);
 const entry={id,file,description:String(b.note||'').slice(0,300)||'Added through the app; description pending Stony’s review',width:dims.width,height:dims.height,provenance:'Owner-supplied through the app on '+today+'; camera provenance asserted by the owner, not independently authenticated',use:'Product photograph for slides after Stony’s review',exactDuplicateOf:null,sha256:sha,scent,crop:'media/'+cropName,needsReview:true,addedVia:'app'};
 manifest.push(entry);await atomic(mf,JSON.stringify(manifest,null,1));
 derivs.push({file:'media/'+cropName,sourceAssetId:id,source:file,cropBox:b.cropBox||null,output:[cs.width,cs.height],brightness:1,bytes:crop.length,sha256:createHash('sha256').update(crop).digest('hex')});await atomic(df,JSON.stringify(derivs,null,1));
 return entry;}
