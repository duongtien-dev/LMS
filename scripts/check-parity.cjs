const fs=require('fs'),path=require('path');
const base=path.join(__dirname,'..','locales');
function flatten(o,p='',out=new Set()){
  for(const k of Object.keys(o)){
    const key=p?p+'.'+k:k;
    if(o[k] && typeof o[k]==='object' && !Array.isArray(o[k])) flatten(o[k],key,out);
    else out.add(key);
  }
  return out;
}
const ns=['common','course','auth','dashboard','teacher','settings','admin'];
let issues=0;
for(const n of ns){
  const enP=path.join(base,'en',n+'.json'), viP=path.join(base,'vi',n+'.json');
  if(!fs.existsSync(enP)||!fs.existsSync(viP)){ console.log('MISSING FILE: '+n); issues++; continue; }
  let en,vi;
  try{ en=JSON.parse(fs.readFileSync(enP,'utf8')); }catch(e){ console.log('INVALID JSON en/'+n+': '+e.message); issues++; continue; }
  try{ vi=JSON.parse(fs.readFileSync(viP,'utf8')); }catch(e){ console.log('INVALID JSON vi/'+n+': '+e.message); issues++; continue; }
  const fe=flatten(en), fv=flatten(vi);
  const missVi=[...fe].filter(k=>!fv.has(k));
  const missEn=[...fv].filter(k=>!fe.has(k));
  if(missVi.length){ console.log('['+n+'] missing in VI ('+missVi.length+'): '+missVi.slice(0,15).join(', ')); issues++; }
  if(missEn.length){ console.log('['+n+'] missing in EN ('+missEn.length+'): '+missEn.slice(0,15).join(', ')); issues++; }
}
console.log('PARITY_DONE issues='+issues);
