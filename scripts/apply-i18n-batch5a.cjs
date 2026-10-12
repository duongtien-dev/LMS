const fs=require('fs'),path=require('path');
function R(p){return path.join(__dirname,'..',p);}
function edit(f,fn){const p=R(f);let c=fs.readFileSync(p,'utf8');const n=fn(c);if(n!==c){fs.writeFileSync(p,n);console.log('OK '+f);}else console.log('SKIP '+f);}
edit('app/(dashboard)/(routes)/teacher/courses/[courseId]/analytics/_components/peak-times-chart.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { Clock } from "lucide-react";','import { Clock } from "lucide-react";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('export const PeakTimesChart = ({ peakTimes }: PeakTimesChartProps) => {','export const PeakTimesChart = ({ peakTimes }: PeakTimesChartProps) => {\n  const t = useTranslations("teacher.analytics_charts");');
  c=c.replace('Peak Learning Times','{t("peak_title")}');
  c=c.replace('When students are most active','{t("peak_desc")}');
  c=c.replace('{peakHour && ` • Peak: ${formatHour(peakHour.hour)}`}','{peakHour && ` • ${t("peak_label")}: ${formatHour(peakHour.hour)}`}');
  c=c.replace('name="Active Students"','name={t("active_students")}');
  c=c.replace('<p>No activity data available yet</p>','<p>{t("no_activity")}</p>');
  return c;
});
edit('app/(dashboard)/(routes)/teacher/courses/[courseId]/analytics/_components/revenue-chart.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { IndianRupee, TrendingUp } from "lucide-react";','import { IndianRupee, TrendingUp } from "lucide-react";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('}: RevenueChartProps) => {','}: RevenueChartProps) => {\n  const t = useTranslations("teacher.analytics_charts");');
  c=c.replace('Revenue & Enrollments','{t("revenue_title")}');
  c=c.replace('<span>Total Revenue:','<span>{t("total_revenue")}:');
  c=c.replace('<span>Total Enrollments:','<span>{t("total_enrollments")}:');
  c=c.replace('name="Enrollments"','name={t("enrollments")}');
  c=c.replace('name="Revenue (₹)"','name={t("revenue") + " (₹)"}');
  c=c.replace('<p>No revenue data available yet</p>','<p>{t("no_revenue")}</p>');
  return c;
});
edit('app/(dashboard)/(routes)/teacher/courses/[courseId]/assignments/_components/assignment-status-summary.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import {','import { useTranslations } from "next-intl";\nimport {');
  if(!c.includes('const t = useTranslations')) c=c.replace('}: AssignmentStatusSummaryProps) => {','}: AssignmentStatusSummaryProps) => {\n  const t = useTranslations("teacher.assignment_status");');
  c=c.replace('>Total<','>{t("total")}<').replace('All assignments','{t("all_assignments")}');
  c=c.replace('>Pending Review<','>{t("pending_review")}<').replace('Awaiting verification','{t("awaiting_verification")}');
  c=c.replace('>Verified<','>{t("verified")}<').replace('Visible to students','{t("visible_students")}');
  c=c.replace('>Rejected<','>{t("rejected")}<').replace('Hidden from students','{t("hidden_students")}');
  c=c.replace(/You have \{pendingCount\} assignment\{pendingCount !== 1 \? 's' : ''\} awaiting verification\.[\s\S]*?Students cannot see these assignments until you verify them\./,'{t("pending_alert", { count: pendingCount })}');
  return c;
});
console.log('done-batch5a');
