const fs=require('fs'),path=require('path');
function R(p){return path.join(__dirname,'..',p);}
function edit(f,fn){const p=R(f);let c=fs.readFileSync(p,'utf8');const n=fn(c);if(n!==c){fs.writeFileSync(p,n);console.log('OK '+f);}else console.log('SKIP '+f);}
edit('app/(courses)/courses/[courseId]/chapters/[chapterId]/_components/video-player.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { toast } from "react-hot-toast";','import { toast } from "react-hot-toast";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('}: VideoPlayerProps) => {','}: VideoPlayerProps) => {\n  const t = useTranslations("course.video_player");');
  c=c.replace('toast.success("Progress updated")','toast.success(t("progress_updated"))');
  c=c.replace('toast.error("Something went wrong")','toast.error(t("something_went_wrong"))');
  c=c.replace('<p className="text-lg font-semibold">Quiz Available!</p>','<p className="text-lg font-semibold">{t("quiz_available")}</p>');
  c=c.replace('Test your knowledge on this topic','{t("quiz_hint")}');
  c=c.replace(/>\s*Take Quiz\s*</,'>{t("take_quiz")}<').replace(/>\s*Skip Quiz\s*</,'>{t("skip_quiz")}<');
  c=c.replace('You can take the quiz later from the Quizzes tab','{t("skip_hint")}');
  c=c.replace('<p className="text-sm">This chapter is locked</p>','<p className="text-sm">{t("chapter_locked")}</p>');
  return c;
});
edit('app/(courses)/courses/[courseId]/live/[liveSessionId]/_components/student-live-viewer-wrapper.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { Loader2 } from "lucide-react";','import { Loader2 } from "lucide-react";\nimport { useTranslations } from "next-intl";');
  c=c.replace(/<p className="text-white text-lg">Loading stream\.\.\.<\/p>/,'<LiveLoadingText />');
  if(!c.includes('LiveLoadingText')) c=c.replace('const StudentLiveViewerWrapper = (','const LiveLoadingText = () => {\n  const t = useTranslations("course.video_player");\n  return <p className="text-white text-lg">{t("loading_stream")}</p>;\n};\n\nconst StudentLiveViewerWrapper = (');
  return c;
});
edit('app/(courses)/courses/[courseId]/_components/collapsible-chapter-item.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { cn } from "@/lib/utils";','import { cn } from "@/lib/utils";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('}: CollapsibleChapterItemProps) => {','}: CollapsibleChapterItemProps) => {\n  const t = useTranslations("course.video_player");');
  c=c.replace('`${assignment.title} (Draft)`','`${assignment.title} (${t("draft")})`');
  c=c.replace('Due {new Date(assignment.dueDate).toLocaleDateString()}','{t("due")} {new Date(assignment.dueDate).toLocaleDateString()}');
  return c;
});
console.log('done-batch3b');
