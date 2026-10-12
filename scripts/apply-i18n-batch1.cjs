const fs=require('fs'),path=require('path');
const R=(p)=>path.join(__dirname,'..',p);
function edit(file, fn){
  const f=R(file);
  if(!fs.existsSync(f)){console.log('MISS '+file);return;}
  let c=fs.readFileSync(f,'utf8');
  const n=fn(c);
  if(n&&n!==c){fs.writeFileSync(f,n);console.log('OK '+file);}else console.log('SKIP '+file);
}
function ensureUseT(c, ns){
  if(!c.includes('next-intl')) c=c.replace(/("use client";\n)/, `$1\nimport { useTranslations } from "next-intl";\n`);
  else if(!c.includes('useTranslations')) c=c.replace(/(from "next-intl"[^\n]*\n)/, `$1import { useTranslations } from "next-intl";\n`);
  if(!c.includes('useTranslations(')) c=c.replace(/(export const \w+ ?= ?\(.*?\) ?=> ?\{\n|const \w+ ?= ?\(.*?\) ?=> ?\{\n|function \w+\([^)]*\) ?\{\n)/, `$1  const t = useTranslations("${ns}");\n`);
  return c;
}
// 1. admin-course-actions finish
edit('app/admin/courses/_components/admin-course-actions.tsx', (c)=>{
  c=ensureUseT(c,'admin.course_actions');
  c=c.replace('toast.success("Course unpublished and teacher notified")','toast.success(t("unpublished_toast"))');
  c=c.replace('toast.error("Failed to update course")','toast.error(t("update_failed"))');
  c=c.replace('>Already unpublished<','>{t("already_unpublished")}<');
  c=c.replace('Hide & comment','{t("hide_comment")}');
  c=c.replace('<DialogTitle>Hide course & send feedback</DialogTitle>','<DialogTitle>{t("dialog_title")}</DialogTitle>');
  c=c.replace(/This will unpublish the course so students can no longer enroll\.\s+Add a short explanation for the instructor\./,'{t("dialog_desc")}');
  c=c.replace('placeholder="Explain why you are hiding this course (e.g. missing content, policy issue, incorrect information)..."','placeholder={t("comment_placeholder")}');
  c=c.replace('>Cancel<','>{t("cancel")}<').replace('>Confirm hide<','>{t("confirm_hide")}<');
  return c;
});
// 2. admin-user-actions
edit('app/admin/users/_components/admin-user-actions.tsx', (c)=>{
  c=ensureUseT(c,'admin.user_actions');
  c=c.replace('toast.success("Message sent")','toast.success(t("sent"))');
  c=c.replace('toast.error("Failed to send message")','toast.error(t("send_failed"))');
  c=c.replace('>Message<','>{t("message_btn")}<');
  c=c.replace('<DialogTitle>Message {userName}</DialogTitle>','<DialogTitle>{t("dialog_title", { name: userName })}</DialogTitle>');
  c=c.replace('<Label htmlFor="title">Title</Label>','<Label htmlFor="title">{t("label_title")}</Label>');
  c=c.replace('placeholder="Subject of your message"','placeholder={t("title_placeholder")}');
  c=c.replace('<Label htmlFor="body">Message</Label>','<Label htmlFor="body">{t("label_body")}</Label>');
  c=c.replace('placeholder="Write your message to this user"','placeholder={t("body_placeholder")}');
  c=c.replace('{loading ? "Sending..." : "Send"}','{loading ? t("sending") : t("send")}');
  return c;
});
// 3. theme-toggle
edit('components/theme-toggle.tsx', (c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { useTheme } from "next-themes";','import { useTheme } from "next-themes";\nimport { useTranslations } from "next-intl";');
  c=c.replace('export function ThemeToggle() {','export function ThemeToggle() {\n  const t = useTranslations("common.theme");');
  c=c.replace('<span className="sr-only">Toggle theme</span>','<span className="sr-only">{t("toggle")}</span>');
  c=c.replace(/>\s*Light\s*</,'>{t("light")}<').replace(/>\s*Dark\s*</,'>{t("dark")}<').replace(/>\s*System\s*</,'>{t("system")}<');
  return c;
});
// 4. error + not-found (client-safe: use common namespace, no async needed)
edit('app/error.tsx', (c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { useEffect } from "react";','import { useEffect } from "react";\nimport { useTranslations } from "next-intl";');
  c=c.replace(/export default function ErrorBoundary\(\{[\s\S]*?\}\: \{[\s\S]*?\}\) \{/, (m)=>m+'\n  const t = useTranslations("common.error_page");');
  c=c.replace('>Something went wrong<','>{t("title")}<');
  c=c.replace('We hit an unexpected error while rendering this page.','{t("desc")}');
  c=c.replace('>Try again<','>{t("retry")}<');
  return c;
});
edit('app/not-found.tsx', (c)=>{
  if(c.includes('useTranslations')) return c;
  c='"use client";\n\nimport { useTranslations } from "next-intl";\n'+c.replace('export default function NotFound() {','export default function NotFound() {\n  const t = useTranslations("common.not_found");');
  c=c.replace('>Page Not Found<','>{t("title")}<');
  c=c.replace('The page you are looking for does not exist or has been moved.','{t("desc")}');
  c=c.replace('>Go Home<','>{t("home")}<');
  return c;
});
console.log('done');
