const fs=require('fs'),path=require('path');
const R=(p)=>path.join(__dirname,'..',p);
function edit(file, fn){
  const f=R(file);
  let c=fs.readFileSync(f,'utf8');
  const n=fn(c);
  if(n&&n!==c){fs.writeFileSync(f,n);console.log('OK '+file);}else console.log('SKIP '+file);
}
edit('app/admin/courses/_components/admin-course-actions.tsx', (c)=>{
  if(!c.includes('const t = useTranslations')) c=c.replace('}: AdminCourseActionsProps) => {', '}: AdminCourseActionsProps) => {\n  const t = useTranslations("admin.course_actions");');
  c=c.replace(/>\s*Cancel\s*</,'>{t("cancel")}<').replace(/>\s*Confirm hide\s*</,'>{t("confirm_hide")}<');
  return c;
});
edit('app/admin/users/_components/admin-user-actions.tsx', (c)=>{
  if(!c.includes('const t = useTranslations')) c=c.replace('}: AdminUserActionsProps) => {', '}: AdminUserActionsProps) => {\n  const t = useTranslations("admin.user_actions");');
  return c;
});
edit('app/error.tsx', (c)=> c.replace(/>\s*Try again\s*</,'>{t("retry")}<'));
edit('app/not-found.tsx', (c)=> c.replace(/>\s*Go Home\s*</,'>{t("home")}<'));
console.log('done-fix');
