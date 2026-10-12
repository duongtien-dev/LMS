const fs=require('fs'),path=require('path');
const R=(p)=>path.join(__dirname,'..',p);
function edit(file, fn){
  const f=R(file);
  let c=fs.readFileSync(f,'utf8');
  const n=fn(c);
  if(n&&n!==c){fs.writeFileSync(f,n);console.log('OK '+file);}else console.log('SKIP '+file);
}
edit('components/Navbar.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { LanguageToggle } from "@/components/language-toggle";','import { LanguageToggle } from "@/components/language-toggle";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('function NavBar({ userId }: NavBarProps) {','function NavBar({ userId }: NavBarProps) {\n  const t = useTranslations("common.landing");');
  c=c.replace(/>\s*Sign In\s*</,'>{t("sign_in")}<').replace('{userId ? "Sign Out" : "Sign Up"}','{userId ? t("sign_out") : t("sign_up")}');
  return c;
});
edit('app/page.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { Logo } from "@/components/logo";','import { Logo } from "@/components/logo";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('export default function HomePage() {','export default function HomePage() {\n  const t = useTranslations("common.landing");');
  c=c.replace('<p>Redirecting to dashboard...</p>','<p>{t("redirecting")}</p>');
  c=c.replace(/>\s*Sign In\s*</,'>{t("sign_in")}<').replace(/>\s*Sign Up\s*</,'>{t("sign_up")}<');
  c=c.replace(/Online\{" "\}/,'{t("hero_line1")}{" "}').replace(/Learning you can access/,'{t("hero_line2")}').replace(/anywhere easily!/,'{t("hero_line3")}');
  c=c.replace(/Discover a new way to communicate & connect with fast, easy &\s+unlimited free chat today!/,'{t("hero_desc")}');
  c=c.replace(/>\s*Get Started\s*</,'>{t("get_started")}<');
  return c;
});
edit('app/admin/courses/page.tsx',(c)=>{
  if(!c.includes('next-intl/server')) c=c.replace('import { AdminCourseActions } from "./_components/admin-course-actions";','import { getTranslations } from "next-intl/server";\nimport { AdminCourseActions } from "./_components/admin-course-actions";');
  c=c.replace('const AdminCoursesPage = async () => {','const AdminCoursesPage = async () => {\n  const t = await getTranslations("admin.courses_page");');
  c=c.replace('<CardTitle>Courses</CardTitle>','<CardTitle>{t("title")}</CardTitle>');
  c=c.replace('<TableHead>Title</TableHead>','<TableHead>{t("col_title")}</TableHead>').replace('<TableHead>Instructor</TableHead>','<TableHead>{t("col_instructor")}</TableHead>').replace('<TableHead>Published</TableHead>','<TableHead>{t("col_published")}</TableHead>').replace('<TableHead>Actions</TableHead>','<TableHead>{t("col_actions")}</TableHead>');
  c=c.replace('{course.isPublished ? "Yes" : "No"}','{course.isPublished ? t("yes") : t("no")}');
  return c;
});
edit('app/admin/users/page.tsx',(c)=>{
  if(!c.includes('next-intl/server')) c=c.replace('import { AdminUserActions } from "./_components/admin-user-actions";','import { getTranslations } from "next-intl/server";\nimport { AdminUserActions } from "./_components/admin-user-actions";');
  c=c.replace('const AdminUsersPage = async () => {','const AdminUsersPage = async () => {\n  const t = await getTranslations("admin.users_page");');
  c=c.replace('<CardTitle>Users</CardTitle>','<CardTitle>{t("title")}</CardTitle>');
  c=c.replace('<TableHead>Name</TableHead>','<TableHead>{t("col_name")}</TableHead>').replace('<TableHead>Email</TableHead>','<TableHead>{t("col_email")}</TableHead>').replace('<TableHead>Role</TableHead>','<TableHead>{t("col_role")}</TableHead>').replace('<TableHead>Type</TableHead>','<TableHead>{t("col_type")}</TableHead>').replace('<TableHead>Actions</TableHead>','<TableHead>{t("col_actions")}</TableHead>');
  return c;
});
console.log('done-batch2a');
