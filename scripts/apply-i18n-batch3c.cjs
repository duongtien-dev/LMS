const fs=require('fs'),path=require('path');
function R(p){return path.join(__dirname,'..',p);}
function edit(f,fn){const p=R(f);let c=fs.readFileSync(p,'utf8');const n=fn(c);if(n!==c){fs.writeFileSync(p,n);console.log('OK '+f);}else console.log('SKIP '+f);}
edit('app/(courses)/courses/[courseId]/_components/course-hierarchy.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import Link from "next/link";','import Link from "next/link";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('}: CourseHierarchyProps) => {','}: CourseHierarchyProps) => {\n  const t = useTranslations("course.sidebar");');
  c=c.replace('<h3 className="font-semibold text-lg">Course Content</h3>','<h3 className="font-semibold text-lg">{t("course_content")}</h3>');
  c=c.replace('{content.chapters.length} chapters • Track your progress','{t("chapters_progress_desc", { count: content.chapters.length })}');
  c=c.replace(/>\s*Final Exam\s*</g,'>{t("final_exam")}<');
  c=c.replace(/>\s*Passed\s*</,'>{t("passed")}<');
  c=c.replace(/>\s*Certificate of Completion\s*</g,'>{t("certificate_title")}<');
  c=c.replace(/>\s*Earned\s*</,'>{t("certificate_earned")}<');
  c=c.replace('Complete all chapters and pass the final exam to earn your certificate','{t("certificate_unlock_hint")}');
  return c;
});
edit('app/(courses)/courses/[courseId]/_components/enhanced-course-sidebar.tsx',(c)=>{
  if(!c.includes('next-intl/server')) c=c.replace('import { EnhancedSidebarItem } from "./enhanced-sidebar-item";','import { getTranslations } from "next-intl/server";\nimport { EnhancedSidebarItem } from "./enhanced-sidebar-item";');
  if(!c.includes('getTranslations(')) c=c.replace('export const EnhancedCourseSidebar = async ({','export const EnhancedCourseSidebar = async ({');
  c=c.replace('const completionText = `(${progress.completedChapters}/${progress.totalChapters})`;','const t = await getTranslations("course.sidebar");\n  const completionText = `(${progress.completedChapters}/${progress.totalChapters})`;');
  c=c.replace('Overall Progress: {completedItems} of {totalItems} items','{t("completed_chapters", { completionText: `${completedItems}/${totalItems}` })}');
  return c;
});
edit('app/(courses)/courses/[courseId]/_components/enhanced-sidebar-item.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import Link from "next/link";','import Link from "next/link";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('}: EnhancedSidebarItemProps) => {','}: EnhancedSidebarItemProps) => {\n  const t = useTranslations("course.sidebar");');
  c=c.replace('if (diffDays < 0) return `${Math.abs(diffDays)}d overdue`;','if (diffDays < 0) return t("days_overdue", { days: Math.abs(diffDays) });');
  c=c.replace('if (diffDays === 0) return "Due today";','if (diffDays === 0) return t("due_today");');
  c=c.replace('if (diffDays === 1) return "Due tomorrow";','if (diffDays === 1) return t("due_tomorrow");');
  c=c.replace('return `${diffDays}d left`;','return t("days_left", { days: diffDays });');
  return c;
});
console.log('done-batch3c');
