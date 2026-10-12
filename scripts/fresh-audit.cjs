const fs=require('fs'),path=require('path');
function R(p){return path.join(__dirname,'..',p);}
function walk(dir,out=[]){
  if(!fs.existsSync(dir)) return out;
  for(const e of fs.readdirSync(dir,{withFileTypes:true})){
    if(e.name==='node_modules'||e.name==='.next'||e.name==='.git') continue;
    const p=path.join(dir,e.name);
    if(e.isDirectory()) walk(p,out);
    else if(/\.(tsx?)$/.test(e.name)) out.push(p);
  }
  return out;
}
const roots=['app','components'].map(r=>R(r));
let files=[];roots.forEach(r=>walk(r,files));
const skip=/skeleton|loading\.tsx|layout\.tsx|\/ui\/|providers|globals|route\.ts|middleware|auth\.config|icon-badge|logo\.tsx|node_modules|\.next/;
const hard = /toast\.(success|error)\(\s*"[A-Z]/;
const list=files.filter(f=>!skip.test(f)).map(f=>({f,c:fs.readFileSync(f,'utf8')})).filter(o=>!o.c.includes('next-intl')&&hard.test(o.c)).map(o=>path.relative(R('.'),o.f));
console.log('FRESH_REMAIN:'+list.length);
list.slice(0,30).forEach((f,i)=>console.log(i+': '+f));
fs.writeFileSync(R('scripts/fresh-missing.txt'),list.join('\n'));
