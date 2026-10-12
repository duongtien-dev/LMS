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
let files=[];['app','components'].forEach(r=>walk(R(r),files));
let bad=0;
for(const f of files){
  const c=fs.readFileSync(f,'utf8');
  const usesT=/\bt\(["'`]/.test(c);
  const declares=/const t = useTranslations|const t = await getTranslations/.test(c);
  const imports=/from ["']next-intl/.test(c);
  const rel=path.relative(R('.'),f);
  if(usesT && !declares){ console.log('NO_DECLARE: '+rel); bad++; }
  if(declares && !imports){ console.log('NO_IMPORT: '+rel); bad++; }
}
console.log('CHECK_DONE issues='+bad+' files='+files.length);
