const fs=require('fs'),path=require('path');
function R(p){return path.join(__dirname,'..',p);}
function edit(f,fn){const p=R(f);let c=fs.readFileSync(p,'utf8');const n=fn(c);if(n!==c){fs.writeFileSync(p,n);console.log('OK '+f);}else console.log('SKIP '+f);}
edit('app/(dashboard)/(routes)/teacher/courses/[courseId]/certificates/_components/certificate-requirements.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { Save, CheckCircle, XCircle } from "lucide-react";','import { Save, CheckCircle, XCircle } from "lucide-react";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('}: CertificateRequirementsProps) => {','}: CertificateRequirementsProps) => {\n  const t = useTranslations("teacher.certificate_requirements");');
  c=c.replace('toast.success("Requirements updated successfully")','toast.success(t("updated"))');
  c=c.replace('toast.error("Something went wrong")','toast.error(t("failed"))');
  c=c.replace('>Course Content Summary<','>{t("summary_title")}<');
  c=c.replace('<p className="text-muted-foreground">Chapters</p>','<p className="text-muted-foreground">{t("chapters")}</p>');
  c=c.replace('<p className="text-muted-foreground">Quizzes</p>','<p className="text-muted-foreground">{t("quizzes")}</p>');
  c=c.replace('<p className="text-muted-foreground">Assignments</p>','<p className="text-muted-foreground">{t("assignments")}</p>');
  c=c.replace('<Label htmlFor="minPercentage">Minimum Percentage Required</Label>','<Label htmlFor="minPercentage">{t("min_label")}</Label>');
  c=c.replace('Students must achieve at least this percentage to earn a certificate','{t("min_desc")}');
  c=c.replace(/>\s*Save Requirements\s*</,'>{t("save")}<');
  return c;
});
edit('app/(dashboard)/(routes)/teacher/courses/[courseId]/chapters/[chapterId]/quizzes/[quizId]/_components/quiz-actions.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { useRouter } from "next/navigation";','import { useRouter } from "next/navigation";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('}: QuizActionsProps) => {','}: QuizActionsProps) => {\n  const t = useTranslations("teacher.quiz_actions");');
  c=c.replace('toast.success("Quiz unpublished")','toast.success(t("unpublished"))');
  c=c.replace('toast.success("Quiz published")','toast.success(t("published"))');
  c=c.replace('toast.success("Quiz deleted")','toast.success(t("deleted"))');
  c=c.replace(/toast\.error\("Something went wrong"\)/g,'toast.error(t("failed"))');
  c=c.replace('{isPublished ? "Unpublish" : "Publish"}','{isPublished ? t("unpublish") : t("publish")}');
  return c;
});
console.log('done-batch6a');
