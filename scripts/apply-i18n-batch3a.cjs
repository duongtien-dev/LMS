const fs=require('fs'),path=require('path');
function R(p){return path.join(__dirname,'..',p);}
function edit(f,fn){const p=R(f);let c=fs.readFileSync(p,'utf8');const n=fn(c);if(n!==c){fs.writeFileSync(p,n);console.log('OK '+f);}else console.log('SKIP '+f);}
edit('app/(courses)/courses/[courseId]/chapters/[chapterId]/_components/chapter-playlist.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('"use client";','"use client";\n\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('}: ChapterPlaylistProps) => {','}: ChapterPlaylistProps) => {\n  const t = useTranslations("course.sidebar");');
  c=c.replace('<CardTitle className="text-lg">Course Content</CardTitle>','<CardTitle className="text-lg">{t("course_content")}</CardTitle>');
  return c;
});
edit('app/(courses)/courses/[courseId]/chapters/[chapterId]/_components/chapter-video-player.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { useParams, useRouter } from "next/navigation";','import { useParams, useRouter } from "next/navigation";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('}: ChapterVideoPlayerProps) => {','}: ChapterVideoPlayerProps) => {\n  const t = useTranslations("course.video_player");');
  c=c.replace('toast.success("Progress updated")','toast.success(t("progress_updated"))');
  c=c.replace('data?.message || "Something went wrong"','data?.message || t("something_went_wrong")');
  c=c.replace('toast.error("Something went wrong")','toast.error(t("something_went_wrong"))');
  return c;
});
edit('app/(courses)/courses/[courseId]/chapters/[chapterId]/_components/course-enroll-button.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { Button } from "@/components/ui/button";','import { Button } from "@/components/ui/button";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('}: CourseEnrollButtonProps) => {','}: CourseEnrollButtonProps) => {\n  const t = useTranslations("course.video_player");');
  c=c.replace('toast.success("Successfully enrolled in the course!")','toast.success(t("enroll_success"))');
  c=c.replace(/toast\.error\("Something went wrong"\)/g,'toast.error(t("something_went_wrong"))');
  c=c.replace('Enroll in the course','{t("enroll_button")}');
  return c;
});
edit('app/(courses)/courses/[courseId]/chapters/[chapterId]/_components/interactive-video-wrapper.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { useConfettiStore } from "@/hooks/use-confetti-store";','import { useConfettiStore } from "@/hooks/use-confetti-store";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('}: InteractiveVideoWrapperProps) => {','}: InteractiveVideoWrapperProps) => {\n  const t = useTranslations("course.video_player");');
  c=c.replace('toast.success("Congratulations! You\'ve completed the course! 🎉")','toast.success(t("course_completed"))');
  c=c.replace('toast.success("Chapter completed! Moving to next lesson...")','toast.success(t("chapter_completed_next"))');
  c=c.replace('toast.error("Failed to update progress")','toast.error(t("progress_failed"))');
  return c;
});
console.log('done-batch3a');
