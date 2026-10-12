const fs=require('fs'),path=require('path');
function R(p){return path.join(__dirname,'..',p);}
function edit(f,fn){const p=R(f);let c=fs.readFileSync(p,'utf8');const n=fn(c);if(n!==c){fs.writeFileSync(p,n);console.log('OK '+f);}else console.log('SKIP '+f);}
function withT(c, ns, anchor){
  if(!c.includes('next-intl')) c=c.replace('import { useRouter } from "next/navigation";','import { useRouter } from "next/navigation";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace(anchor, anchor+'\n  const t = useTranslations("'+ns+'");');
  return c;
}
edit('app/(dashboard)/(routes)/teacher/courses/[courseId]/chapters/[chapterId]/_components/chapter-actions.tsx',(c)=>{
  c=withT(c,'teacher.chapter_forms','}: ChapterActionsProps) => {');
  c=c.replace('toast.success("Chapter unpublished")','toast.success(t("unpublished"))');
  c=c.replace('toast.success("Chapter published")','toast.success(t("published"))');
  c=c.replace('toast.success("Chapter deleted")','toast.success(t("deleted"))');
  c=c.replace(/toast\.error\("Something went wrong"\)/g,'toast.error(t("failed"))');
  c=c.replace('{isPublished ? "Unpublish" : "Publish"}','{isPublished ? t("unpublish") : t("publish")}');
  return c;
});
edit('app/(dashboard)/(routes)/teacher/courses/[courseId]/chapters/[chapterId]/_components/chapter-title-form.tsx',(c)=>{
  c=withT(c,'teacher.chapter_forms','}: ChapterTitleFormProps) => {');
  c=c.replace('toast.success("Chapter updated")','toast.success(t("updated"))');
  c=c.replace('toast.error("Something went wrong")','toast.error(t("failed"))');
  c=c.replace('Chapter title','{t("title_label")}');
  c=c.replace('<>Cancel</>','<>{t("cancel")}</>');
  c=c.replace('Edit title','{t("title_edit")}');
  c=c.replace(/>\s*Save\s*</,'>{t("save")}<');
  return c;
});
edit('app/(dashboard)/(routes)/teacher/courses/[courseId]/chapters/[chapterId]/_components/chapter-description-form.tsx',(c)=>{
  c=withT(c,'teacher.chapter_forms','}: ChapterDescriptionFormProps) => {');
  c=c.replace('toast.success("Chapter updated")','toast.success(t("updated"))');
  c=c.replace('toast.error("Something went wrong")','toast.error(t("failed"))');
  c=c.replace('Chapter description','{t("desc_label")}');
  c=c.replace('<>Cancel</>','<>{t("cancel")}</>');
  c=c.replace('Edit description','{t("desc_edit")}');
  c=c.replace('{"No description"}','{t("desc_empty")}');
  c=c.replace(/>\s*Save\s*</,'>{t("save")}<');
  return c;
});
edit('app/(dashboard)/(routes)/teacher/courses/[courseId]/chapters/[chapterId]/quizzes/[quizId]/_components/quiz-title-form.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { useRouter } from "next/navigation";','import { useRouter } from "next/navigation";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('}: QuizTitleFormProps) => {','}: QuizTitleFormProps) => {\n  const t = useTranslations("teacher.quiz_forms");');
  c=c.replace('toast.success("Quiz title updated")','toast.success(t("title_updated"))');
  c=c.replace('toast.error("Failed to update quiz title")','toast.error(t("title_failed"))');
  c=c.replace('Quiz title','{t("title_label")}');
  c=c.replace('<>Cancel</>','<>{t("cancel")}</>');
  c=c.replace('Edit title','{t("edit")}');
  c=c.replace(/>\s*Save\s*</,'>{t("save")}<');
  return c;
});
edit('app/(dashboard)/(routes)/teacher/courses/[courseId]/chapters/[chapterId]/quizzes/[quizId]/_components/quiz-timeline-form.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { useRouter } from "next/navigation";','import { useRouter } from "next/navigation";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('}: QuizTimelineFormProps) => {','}: QuizTimelineFormProps) => {\n  const t = useTranslations("teacher.quiz_forms");');
  c=c.replace('toast.success("Quiz timeline updated")','toast.success(t("title_updated"))');
  c=c.replace('toast.error("Failed to update quiz timeline")','toast.error(t("title_failed"))');
  c=c.replace('Quiz timeline','{t("title_label")}');
  c=c.replace('<>Cancel</>','<>{t("cancel")}</>');
  c=c.replace(/>\s*Save\s*</,'>{t("save")}<');
  return c;
});
console.log('done-batch6b');
