const fs = require('fs');
const path = require('path');
function walk(dir, out=[]) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, {withFileTypes:true})) {
    if (e.name==='node_modules'||e.name==='.next'||e.name==='.git') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx?)$/.test(e.name)) out.push(p);
  }
  return out;
}
const roots = ['app','components','hooks','actions','lib'].map(r=>path.join(__dirname,'..',r));
let files=[];
roots.forEach(r=>walk(r,files));
const noIntl = files.filter(f=>!fs.readFileSync(f,'utf8').includes('next-intl'));
const withText = [];
const hardRe = />([^<>{}]{3,})<|toast\.(success|error)\(\s*[\"'][^\"']+[\"']|placeholder\s*=\s*[\"'][^\"']+[\"']|\"[A-Z][A-Za-z0-9 ,!?.'\-]{3,}\"|>[A-ZÀ-Ỹa-zà-ỹ][^<]{2,}</;
noIntl.forEach(f=>{
  const c = fs.readFileSync(f,'utf8');
  // skip pure logic files
  if (/route\.ts$|\.d\.ts$|schema|utils|validators|constants/.test(f)) return;
  const m = c.match(hardRe);
  if (m) withText.push({file: path.relative(path.join(__dirname,'..'),f), sample: m[0].slice(0,120).replace(/\n/g,' ')});
});
console.log('TOTAL_FILES:'+files.length);
console.log('NO_INTL:'+noIntl.length);
console.log('NEED_I18N:'+withText.length);
withText.slice(0,200).forEach(o=>console.log(o.file+' || '+o.sample));
fs.writeFileSync(path.join(__dirname,'missing-i18n.json'), JSON.stringify(withText,null,2));
