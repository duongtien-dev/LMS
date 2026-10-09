"use client"

import { Course } from "@prisma/client"
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal, Pencil } from "lucide-react"
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const TitleHeader = ({ column }: { column: any }) => {
  const t = useTranslations("teacher.courses_list");
  return (
    <Button
      variant="ghost"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
    >
      {t("title_col")}
      <ArrowUpDown className="ml-2 h-4 w-4" />
    </Button>
  );
};

const PublishedHeader = ({ column }: { column: any }) => {
  const t = useTranslations("teacher.courses_list");
  return (
    <Button
      variant="ghost"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
    >
      {t("published_col")}
      <ArrowUpDown className="ml-2 h-4 w-4" />
    </Button>
  );
};

const PublishedCell = ({ row }: { row: any }) => {
  const t = useTranslations("teacher.courses_list");
  const isPublished = row.getValue("isPublished") || false;

  return (
    <Badge className={cn(
      "bg-slate-500",
      isPublished && "bg-sky-700"
    )}>
      {isPublished ? t("published") : t("draft")}
    </Badge>
  );
};

const ActionsCell = ({ row }: { row: any }) => {
  const t = useTranslations("teacher.courses_list");
  const { id } = row.original;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-4 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <Link href={`/teacher/courses/${id}`}>
          <DropdownMenuItem>
            <Pencil className="h-4 w-4 mr-2" />
            {t("edit")}
          </DropdownMenuItem>
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const columns: ColumnDef<Course>[] = [
  {
    accessorKey: "title",
    header: ({ column }) => <TitleHeader column={column} />,
  },
  {
    accessorKey: "isPublished",
    header: ({ column }) => <PublishedHeader column={column} />,
    cell: ({ row }) => <PublishedCell row={row} />
  },
  {
    id: "actions",
    cell: ({ row }) => <ActionsCell row={row} />
  }
]
