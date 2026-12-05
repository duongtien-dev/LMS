"use client";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, MoreVertical, Star } from "lucide-react";

import { CourseProgress } from "@/components/courses/course-progress";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IoIosShareAlt } from "react-icons/io";
import { MdOutlineWatchLater } from "react-icons/md";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import axios from "axios";
import { cn } from "@/lib/utils";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { useTranslations } from "next-intl";

interface CourseCardProps {
  id: string;
  title: string;
  imageUrl: string;
  chaptersLength: number;
  progress: number | null;
  category: string;
  teacherId?: string;
  teacherName?: string;
  teacherImage?: string;
  averageRating?: number;
  totalRatings?: number;
  price?: number | null;
  isFree?: boolean;
}

export const CourseCard = ({
  id,
  title,
  imageUrl,
  chaptersLength,
  progress,
  category,
  teacherId,
  teacherName,
  teacherImage,
  averageRating,
  totalRatings,
  price,
  isFree,
}: CourseCardProps) => {
  const t = useTranslations("course.course_card");
  // const [isAddingToWatchLater, setIsAddingToWatchLater] = useState(false); // State to track API call status
  const [isInWatchLater, setIsInWatchLater] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const link = `${origin}/courses/${id}`;

  const handleCopy = () => {
    navigator.clipboard
      .writeText(link)
      .then(() => {})
      .catch((err) => {
        toast.error(t("copy_failed"));
      });
  };

  useEffect(() => {
    const checkIfInWatchLater = async () => {
      try {
        const response = await axios.get(`/api/user/watch-later/${id}`);
        setIsInWatchLater(response.data.inWatchLater);
      } catch (error) {
        console.error("Error checking Watch Later status:", error);
      }
    };

    const checkIfFavorite = async () => {
      try {
        const response = await axios.get(`/api/user/favorite/${id}`);
        setIsFavorite(response.data.isFavorite);
      } catch (error) {
        console.error("Error checking Favorite status:", error);
      }
    };

    checkIfInWatchLater();
    checkIfFavorite();
  }, [id]);

  const toggleWatchLater = async () => {
    //setIsAddingToWatchLater(true);
    try {
      // Toggle Watch Later status based on current state
      if (isInWatchLater) {
        // Remove from Watch Later
        await axios.delete(`/api/user/watch-later/${id}`);
        setIsInWatchLater(false);
        toast.success(t("removed_watch_later"));
      } else {
        // Add to Watch Later
        await axios.post(`/api/user/watch-later/${id}`);
        setIsInWatchLater(true);
        toast.success(t("added_watch_later"));
      }
    } catch (error: any) {
      if (error.response && error.response.status === 409) {
        toast.error(t("already_watch_later"));
      } else toast.error(t("toggle_watch_later_failed"));
    } finally {
      //setIsAddingToWatchLater(false); // Reset loading state
    }
  };

  const toggleFavorite = async () => {
    try {
      if (isFavorite) {
        await axios.delete(`/api/user/favorite/${id}`);
        setIsFavorite(false);
        toast.success(t("removed_favorites"));
      } else {
        await axios.post(`/api/user/favorite/${id}`);
        setIsFavorite(true);
        toast.success(t("added_favorites"));
      }
    } catch (error: any) {
      if (error.response && error.response.status === 409) {
        toast.error(t("already_favorites"));
      } else {
        toast.error(t("something_wrong"));
      }
    }
  };

  const isFreeCourse = Boolean(isFree) || !price || price <= 0;

  return (
    <div className="group flex flex-col h-full overflow-hidden rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 relative">
      {/* Thumbnail */}
      <div className="relative w-full aspect-video overflow-hidden bg-slate-100 dark:bg-slate-800">
        <Link href={`/courses/${id}`} className="block w-full h-full">
          <Image
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            alt={title}
            src={imageUrl}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        </Link>

        {progress === 100 && (
          <Badge className="absolute top-2.5 left-2.5 text-[11px] font-medium px-2.5 py-0.5 border-transparent bg-emerald-500/95 text-white hover:bg-emerald-600 shadow-sm">
            {t("completed")}
          </Badge>
        )}

        <div className="absolute top-2.5 right-2.5">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Course options"
                className="flex items-center justify-center w-7 h-7 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-sm text-white transition"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-40 py-1 bg-white dark:bg-slate-900 rounded-md shadow-lg">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={toggleWatchLater}
                  className={cn(
                    "cursor-pointer",
                    isInWatchLater &&
                      "text-custom-primary hover:text-input-border hover:bg-custom-primary/10",
                  )}
                >
                  <MdOutlineWatchLater className="mr-2" />
                  {isInWatchLater ? t("remove_it") : t("watch_later")}
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="text-xs">
                  <Dialog>
                    <DialogTrigger asChild>
                      <button className="flex text-sm items-center w-full px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-sm">
                        <IoIosShareAlt className="mr-2" />
                        {t("share")}
                      </button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[450px] py-7">
                      <DialogHeader>
                        <DialogTitle>{t("share_title")}</DialogTitle>
                        <DialogDescription>
                          {t("share_desc")}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="flex w-full items-center justify-between space-x-2">
                        <Input
                          value={link}
                          readOnly
                          className="border border-gray-300 rounded-md px-3 py-2 overflow-x-scroll whitespace-nowrap"
                        />
                        <Button type="button" onClick={handleCopy}>
                          {t("copy")}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-4">
        {/* Category & Favorite */}
        <div className="flex items-center justify-between gap-2">
          {category ? (
            <span className="inline-flex items-center text-[11px] font-medium text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 rounded-md truncate max-w-[80%]">
              {category}
            </span>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={toggleFavorite}
            aria-label="Toggle favorite"
            className="p-1 -mr-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
          >
            {isFavorite ? (
              <FaHeart className="text-custom-primary text-base" />
            ) : (
              <FaRegHeart className="text-slate-400 hover:text-custom-primary text-base transition-colors" />
            )}
          </button>
        </div>

        {/* Title */}
        <Link href={`/courses/${id}`} className="mt-2">
          <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors line-clamp-2 min-h-[2.625rem] leading-snug">
            {title}
          </h3>
        </Link>

        {/* Teacher Info */}
        {teacherName && teacherId && (
          <Link
            href={`/teacher/${teacherId}`}
            className="group/teacher inline-flex items-center gap-2 mt-2.5 w-fit max-w-full"
          >
            {teacherImage ? (
              <Image
                src={teacherImage}
                alt={teacherName}
                width={22}
                height={22}
                className="w-[22px] h-[22px] rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
              />
            ) : (
              <span className="w-[22px] h-[22px] rounded-full bg-slate-200 dark:bg-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                {teacherName.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="text-xs text-slate-600 dark:text-slate-400 group-hover/teacher:text-sky-600 dark:group-hover/teacher:underline truncate">
              {teacherName}
            </span>
          </Link>
        )}

        {/* Chapters & Rating */}
        <div className="flex items-center justify-between gap-2 mt-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
            <span>{t("chapters_count", { count: chaptersLength })}</span>
          </div>

          {averageRating !== undefined && averageRating > 0 && (
            <div className="flex items-center gap-1 shrink-0">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {averageRating.toFixed(1)}
              </span>
              {totalRatings !== undefined && totalRatings > 0 && (
                <span className="text-slate-400">({totalRatings})</span>
              )}
            </div>
          )}
        </div>

        {/* Progress bar (if enrolled) */}
        {progress !== null && (
          <div className="mt-3">
            <CourseProgress
              variant={progress === 100 ? "success" : "default"}
              size="sm"
              value={progress}
            />
          </div>
        )}

        {/* Footer: Price & Action */}
        <div className="mt-auto pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center">
            {isFreeCourse ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                {t("free")}
              </span>
            ) : (
              <span className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                {formatPrice(price!)}
              </span>
            )}
          </div>

          <Link
            href={progress !== null ? `/courses/${id}` : `/courses/${id}/overview`}
            className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:text-sky-800 dark:hover:text-sky-300 bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/50 dark:hover:bg-sky-900/60 px-2.5 py-1.5 rounded-md transition-colors whitespace-nowrap"
          >
            {progress !== null ? t("continue") : t("view_course_details")}
          </Link>
        </div>
      </div>
    </div>
  );
};
