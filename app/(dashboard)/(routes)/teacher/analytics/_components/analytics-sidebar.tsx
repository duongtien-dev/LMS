"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart,
  IndianRupee,
  Star,
  MessageSquare,
  TrendingUp,
  Users,
  BookOpen,
  Target,
  Eye,
  Clock,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

interface AnalyticsData {
  totalEarnings: number;
  monthlyEarnings: number;
  averageRating: number;
  totalReviews: number;
  totalEnrollments: number;
  monthlyEnrollments: number;
  completionRate: number;
  totalCourses: number;
  activeCourses: number;
  totalViews: number;
  avgTimeSpent: string;
}

export function AnalyticsSidebar() {
  const t = useTranslations("teacher.analytics_sidebar");
  const tDash = useTranslations("teacher.dashboard");
  const pathname = usePathname();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const menuItems = [
    {
      title: t("overview"),
      href: "/teacher/analytics",
      icon: BarChart,
      description: t("overview_desc"),
    },
    {
      title: t("earnings"),
      href: "/teacher/analytics/earnings",
      icon: IndianRupee,
      description: t("earnings_desc"),
    },
    {
      title: t("reviews"),
      href: "/teacher/analytics/reviews",
      icon: Star,
      description: t("reviews_desc"),
    },
    {
      title: t("courses"),
      href: "/teacher/analytics/courses",
      icon: BookOpen,
      description: t("courses_desc"),
    },
    {
      title: t("students"),
      href: "/teacher/analytics/students",
      icon: Users,
      description: t("students_desc"),
    },
    {
      title: t("performance"),
      href: "/teacher/analytics/performance",
      icon: TrendingUp,
      description: t("performance_desc"),
    },
  ];

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch("/api/teacher/analytics/summary");
        const result = await response.json();
        setData(result);
      } catch (error) {
        console.error("Failed to fetch analytics summary:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="w-80 bg-background border-r p-6 overflow-y-auto">
      {/* Quick Stats */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-4">{t("quick_stats")}</h2>
        <div className="space-y-3">
          <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-700 font-medium">
                    {t("total_earnings")}
                  </p>
                  <p className="text-xl font-bold text-green-800">
                    ₹
                    {isLoading
                      ? "..."
                      : data?.totalEarnings?.toLocaleString() || 0}
                  </p>
                </div>
                <IndianRupee className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-700 font-medium">
                    {t("average_rating")}
                  </p>
                  <div className="flex items-center gap-1">
                    <p className="text-xl font-bold text-blue-800">
                      {isLoading
                        ? "..."
                        : data?.averageRating?.toFixed(1) || "0.0"}
                    </p>
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                  </div>
                </div>
                <Star className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-700 font-medium">
                    {t("total_students")}
                  </p>
                  <p className="text-xl font-bold text-purple-800">
                    {isLoading
                      ? "..."
                      : data?.totalEnrollments?.toLocaleString() || 0}
                  </p>
                </div>
                <Users className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-orange-50 to-orange-100 border-orange-200">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-orange-700 font-medium">
                    {t("completion_rate")}
                  </p>
                  <p className="text-xl font-bold text-orange-800">
                    {isLoading ? "..." : `${data?.completionRate || 0}%`}
                  </p>
                </div>
                <Target className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Navigation Menu */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-4">{t("sections")}</h2>
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                pathname === item.href
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <item.icon className="h-4 w-4" />
              <div>
                <p>{item.title}</p>
                <p className="text-xs opacity-75">{item.description}</p>
              </div>
            </Link>
          ))}
        </nav>
      </div>

      {/* Monthly Summary */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-4">{t("this_month")}</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-2 bg-muted rounded">
            <div className="flex items-center gap-2">
              <IndianRupee className="h-4 w-4 text-green-600" />
              <span className="text-sm">{t("earnings")}</span>
            </div>
            <span className="text-sm font-semibold">
              ₹
              {isLoading ? "..." : data?.monthlyEarnings?.toLocaleString() || 0}
            </span>
          </div>

          <div className="flex items-center justify-between p-2 bg-muted rounded">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              <span className="text-sm">{t("new_students")}</span>
            </div>
            <span className="text-sm font-semibold">
              {isLoading ? "..." : data?.monthlyEnrollments || 0}
            </span>
          </div>

          <div className="flex items-center justify-between p-2 bg-muted rounded">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-purple-600" />
              <span className="text-sm">{t("reviews")}</span>
            </div>
            <span className="text-sm font-semibold">
              {isLoading ? "..." : data?.totalReviews || 0}
            </span>
          </div>

          <div className="flex items-center justify-between p-2 bg-muted rounded">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-orange-600" />
              <span className="text-sm">{t("total_views")}</span>
            </div>
            <span className="text-sm font-semibold">
              {isLoading ? "..." : data?.totalViews?.toLocaleString() || 0}
            </span>
          </div>

          <div className="flex items-center justify-between p-2 bg-muted rounded">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-600" />
              <span className="text-sm">{t("avg_time")}</span>
            </div>
            <span className="text-sm font-semibold">
              {isLoading ? "..." : data?.avgTimeSpent || "0 min"}
            </span>
          </div>
        </div>
      </div>

      {/* Course Status */}
      <div>
        <h2 className="text-lg font-semibold mb-4">{t("courses")}</h2>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{tDash("total_courses")}</span>
            <span className="font-semibold">
              {isLoading ? "..." : data?.totalCourses || 0}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t("active_courses")}</span>
            <span className="font-semibold text-green-600">
              {isLoading ? "..." : data?.activeCourses || 0}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
