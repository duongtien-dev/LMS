const fs=require('fs'),path=require('path');
const R=(p)=>path.join(__dirname,'..',p);
function edit(file, fn){
  const f=R(file);
  let c=fs.readFileSync(f,'utf8');
  const n=fn(c);
  if(n&&n!==c){fs.writeFileSync(f,n);console.log('OK '+file);}else console.log('SKIP '+file);
}
edit('app/admin/_components/admin-global-announcement-form.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { Button } from "@/components/ui/button";','import { Button } from "@/components/ui/button";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('export const AdminGlobalAnnouncementForm = () => {','export const AdminGlobalAnnouncementForm = () => {\n  const t = useTranslations("admin.dashboard.announcement");');
  c=c.replace('toast.success("Global announcement updated")','toast.success(t("updated"))');
  c=c.replace('toast.error("Failed to save announcement")','toast.error(t("save_failed"))');
  c=c.replace('"Are you sure you want to remove the announcement?"','t("confirm_remove")');
  c=c.replace('toast.success("Announcement removed")','toast.success(t("removed"))');
  c=c.replace('toast.error("Failed to remove announcement")','toast.error(t("remove_failed"))');
  c=c.replace('<CardTitle>Global Announcement</CardTitle>','<CardTitle>{t("title")}</CardTitle>');
  c=c.replace('<Label htmlFor="ga-title">Title</Label>','<Label htmlFor="ga-title">{t("label_title")}</Label>');
  c=c.replace('placeholder="Platform-wide announcement title"','placeholder={t("title_placeholder")}');
  c=c.replace('<Label htmlFor="ga-content">Content</Label>','<Label htmlFor="ga-content">{t("label_content")}</Label>');
  c=c.replace('placeholder="Message shown on all dashboards"','placeholder={t("content_placeholder")}');
  c=c.replace('{loading ? "Saving..." : "Save announcement"}','{loading ? t("saving") : t("save")}');
  c=c.replace('{deleting ? "Removing..." : "Remove announcement"}','{deleting ? t("removing") : t("remove")}');
  return c;
});
edit('app/admin/_components/admin-dashboard-charts.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { Label } from "@/components/ui/label";','import { Label } from "@/components/ui/label";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('}: AdminDashboardChartsProps) => {','}: AdminDashboardChartsProps) => {\n  const t = useTranslations("admin.dashboard.charts");');
  c=c.replace('<CardTitle>Courses by Category</CardTitle>','<CardTitle>{t("courses_by_category")}</CardTitle>');
  c=c.replace('Distribution of courses across categories','{t("courses_by_category_desc")}');
  c=c.replace('<CardTitle>Student Enrollment by Category</CardTitle>','<CardTitle>{t("students_by_category")}</CardTitle>');
  c=c.replace('Unique students enrolled per category','{t("students_by_category_desc")}');
  c=c.split('>Filter Category<').join('>{t("filter_category")}<');
  c=c.replace('placeholder="All Categories"','placeholder={t("all_categories")}');
  c=c.split('>All Categories<').join('>{t("all_categories")}<');
  c=c.split('No data available').join('{t("no_data")}');
  return c;
});
console.log('done-batch2c');
