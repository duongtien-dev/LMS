"use client"

import { Course } from "@prisma/client"
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, EyeIcon, MoreHorizontal } from "lucide-react"
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

const TitleHeader = ({ column }: { column: any }) => {
  const t = useTranslations("teacher.announcements");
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

const ActionsCell = ({ row }: { row: any }) => {
  const t = useTranslations("teacher.announcements");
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
        <Link href={`/teacher/announcements/${id}`}>
          <DropdownMenuItem>
            <EyeIcon className="h-4 w-4 mr-2" />
            {t("make_announcement")}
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
    id: "actions",
    cell: ({ row }) => <ActionsCell row={row} />
  }
]
