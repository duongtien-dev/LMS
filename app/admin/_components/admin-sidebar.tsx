"use client";

import {
  LayoutDashboard,
  Users,
  BookOpen,
  Settings,
  BarChart2,
  Wallet,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Logo } from "@/components/logo";
import { UserButton } from "@/app/(dashboard)/_components/user-button";
import { SidebarItem } from "@/app/(dashboard)/_components/sidebar-item";

export const AdminSidebar = () => {
  const t = useTranslations("admin.sidebar");
  const adminRoutes = [
    {
      icon: LayoutDashboard,
      label: t("overview"),
      href: "/admin",
    },
    {
      icon: Users,
      label: t("users"),
      href: "/admin/users",
    },
    {
      icon: BookOpen,
      label: t("courses"),
      href: "/admin/courses",
    },
    {
      icon: BarChart2,
      label: t("analytics"),
      href: "/admin/analytics",
    },
    {
      icon: Wallet,
      label: t("payouts"),
      href: "/admin/payouts",
    },
    {
      icon: Settings,
      label: t("settings"),
      href: "/admin/settings",
    },
  ];

  return (
    <div className="h-full border-r flex flex-col overflow-y-auto bg-white shadow-sm">
      <div className="p-6 pt-8">
        <Logo />
      </div>
      <div className="flex flex-col w-full flex-grow">
        {adminRoutes.map((route) => (
          <SidebarItem
            key={route.href}
            icon={route.icon}
            label={route.label}
            href={route.href}
          />
        ))}
      </div>
      <div className="p-4">
        <UserButton />
      </div>
    </div>
  );
};
