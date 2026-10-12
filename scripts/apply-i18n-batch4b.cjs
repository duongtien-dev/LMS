const fs=require('fs'),path=require('path');
function R(p){return path.join(__dirname,'..',p);}
function edit(f,fn){const p=R(f);let c=fs.readFileSync(p,'utf8');const n=fn(c);if(n!==c){fs.writeFileSync(p,n);console.log('OK '+f);}else console.log('SKIP '+f);}
edit('app/(dashboard)/(routes)/teacher/courses/[courseId]/analytics/_components/device-stats.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { Monitor } from "lucide-react";','import { Monitor } from "lucide-react";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('export const DeviceStats = ({ deviceStats }: DeviceStatsProps) => {','export const DeviceStats = ({ deviceStats }: DeviceStatsProps) => {\n  const t = useTranslations("teacher.analytics_charts");');
  c=c.replace('{ name: "Desktop"','{ name: t("desktop")').replace('{ name: "Mobile"','{ name: t("mobile")').replace('{ name: "Tablet"','{ name: t("tablet")');
  c=c.replace('Device Statistics','{t("device_title")}').replace('How students access your course','{t("device_desc")}');
  c=c.replace('<p className="text-sm text-muted-foreground">Desktop</p>','<p className="text-sm text-muted-foreground">{t("desktop")}</p>');
  c=c.replace('<p className="text-sm text-muted-foreground">Mobile</p>','<p className="text-sm text-muted-foreground">{t("mobile")}</p>');
  c=c.replace('<p className="text-sm text-muted-foreground">Tablet</p>','<p className="text-sm text-muted-foreground">{t("tablet")}</p>');
  c=c.replace('<p>No device data available yet</p>','<p>{t("no_device")}</p>');
  return c;
});
edit('app/(dashboard)/(routes)/teacher/courses/[courseId]/analytics/_components/engagement-metrics.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { Clock } from "lucide-react";','import { Clock } from "lucide-react";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('}: EngagementMetricsProps) => {', '}: EngagementMetricsProps) => {\n  const t = useTranslations("teacher.analytics_charts");');
  c=c.replace('Engagement Metrics','{t("engagement_title")}');
  c=c.replace('<p className="text-sm font-medium">Total Watch Time</p>','<p className="text-sm font-medium">{t("watch_time")}</p>');
  c=c.replace('<p className="text-sm font-medium">Average Progress</p>','<p className="text-sm font-medium">{t("avg_progress")}</p>');
  c=c.replace('<p className="text-sm font-medium">Video Completion Rate</p>','<p className="text-sm font-medium">{t("completion_rate")}</p>');
  return c;
});
edit('app/(dashboard)/(routes)/teacher/courses/[courseId]/analytics/_components/analytics-charts.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { TrendingDown } from "lucide-react";','import { TrendingDown } from "lucide-react";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('export const AnalyticsCharts = ({ dropOffPoints }: AnalyticsChartsProps) => {','export const AnalyticsCharts = ({ dropOffPoints }: AnalyticsChartsProps) => {\n  const t = useTranslations("teacher.analytics_charts");');
  c=c.replace('Video Drop-off Points','{t("dropoff_title")}');
  c=c.replace('Where students stop watching videos','{t("dropoff_desc")}');
  c=c.replace('name="Drop-offs"','name={t("dropoffs")}');
  c=c.replace('<p>No drop-off data available yet</p>','<p>{t("no_dropoff")}</p>');
  return c;
});
console.log('done-batch4b');
