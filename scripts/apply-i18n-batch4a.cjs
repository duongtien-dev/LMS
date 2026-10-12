const fs=require('fs'),path=require('path');
function R(p){return path.join(__dirname,'..',p);}
function edit(f,fn){const p=R(f);let c=fs.readFileSync(p,'utf8');const n=fn(c);if(n!==c){fs.writeFileSync(p,n);console.log('OK '+f);}else console.log('SKIP '+f);}
edit('app/(dashboard)/(routes)/teacher/analytics/_components/overview-chart.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";','import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('export function OverviewChart({ data }: OverviewChartProps) {','export function OverviewChart({ data }: OverviewChartProps) {\n  const t = useTranslations("teacher.analytics_charts");');
  c=c.replace('label: "Enrollments"','label: t("enrollments")');
  c=c.replace('<CardTitle>Enrollments</CardTitle>','<CardTitle>{t("enrollments")}</CardTitle>');
  c=c.replace('Recent Enrollments in the top courses','{t("recent_enrollments")}');
  return c;
});
edit('app/(dashboard)/(routes)/teacher/analytics/_components/topbar.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace("import { usePathname } from 'next/navigation';","import { usePathname } from 'next/navigation';\nimport { useTranslations } from 'next-intl';");
  if(!c.includes('const t = useTranslations')) c=c.replace('export const Topbar = () => {','export const Topbar = () => {\n  const t = useTranslations("teacher.analytics_charts");');
  c=c.split('>Dashboard<').join('>{t("dashboard_tab")}<').split('>Courses<').join('>{t("courses_tab")}<');
  c=c.replace('<span className="sr-only">Toggle navigation menu</span>','<span className="sr-only">{t("toggle_nav")}</span>');
  return c;
});
console.log('done-batch4a');
