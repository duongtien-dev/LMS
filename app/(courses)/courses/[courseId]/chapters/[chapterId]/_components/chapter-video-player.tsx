"use client";

import axios from "axios";
import toast from "react-hot-toast";
import { useCallback, useEffect, useRef } from "react";
import { VideoPlayerWithNotes } from "@/components/video/video-player-with-notes";
import { useParams, useRouter } from "next/navigation";
import { useCompletionCriteria } from "@/components/learning/completion-criteria-context";
import { useTranslations } from "next-intl";

interface ChapterVideoPlayerProps {
  url: string;
  title: string;
  completeOnEnd: boolean;
  onChapterComplete?: () => void;
}

export const ChapterVideoPlayer = ({
  url,
  title,
  completeOnEnd,
  onChapterComplete,
}: ChapterVideoPlayerProps) => {
  const t = useTranslations("course.video_player");
  const params = useParams() as { courseId: string; chapterId: string };
  const router = useRouter();
  const hasAutoCompletedRef = useRef(false);
  const startTimeRef = useRef(Date.now());
  const { setVideoProgress, setVideoCompleted } = useCompletionCriteria();

  // Track video analytics before marking progress
  const trackVideoCompletion = useCallback(
    async (completed: boolean) => {
      try {
        const watchTime = Math.floor((Date.now() - startTimeRef.current) / 1000);
        await axios.post(
          `/api/courses/${params.courseId}/chapters/${params.chapterId}/track-video`,
          {
            watchTime: Math.max(watchTime, 1),
            completed,
          },
        );
      } catch (error) {
        console.error("Failed to track video:", error);
      }
    },
    [params.courseId, params.chapterId],
  );

  const handleVideoEnded = useCallback(async () => {
    if (!completeOnEnd) {
      return;
    }

    try {
      // First, track video completion in VideoAnalytics
      await trackVideoCompletion(true);

      // Update the completion criteria context
      setVideoCompleted(true);

      // Then, mark chapter as complete (server will validate)
      await axios.put(
        `/api/courses/${params.courseId}/chapters/${params.chapterId}/progress`,
        {
          isCompleted: true,
        },
      );

      if (onChapterComplete) {
        onChapterComplete();
      }

      toast.success(t("progress_updated"));
      router.refresh();
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data;
        const message =
          typeof data === "string"
            ? data
            : data?.message || t("something_went_wrong");
        toast.error(message);
      } else {
        toast.error(t("something_went_wrong"));
      }
    }
  }, [
    completeOnEnd,
    onChapterComplete,
    params.courseId,
    params.chapterId,
    router,
    trackVideoCompletion,
    setVideoCompleted,
    t,
  ]);

  const handleVideoProgress = (progress: number) => {
    // Update the completion criteria context with video progress
    setVideoProgress(progress);
  };

  // For YouTube/Vimeo/Dailymotion URLs rendered via iframes, we don't get
  // reliable progress/ended events. As a fallback, attempt to mark complete
  // after 30 seconds (the server will still validate that the user has
  // actually met the completion criteria).
  useEffect(() => {
    if (!completeOnEnd || hasAutoCompletedRef.current) return;

    const lowerUrl = url.toLowerCase();
    const isEmbedUrl =
      lowerUrl.includes("youtube.com") ||
      lowerUrl.includes("youtu.be") ||
      lowerUrl.includes("vimeo.com") ||
      lowerUrl.includes("dailymotion.com") ||
      lowerUrl.includes("dai.ly");

    if (!isEmbedUrl) return;

    const timer = setTimeout(() => {
      if (!hasAutoCompletedRef.current) {
        hasAutoCompletedRef.current = true;
        handleVideoEnded();
      }
    }, 30000); // 30 seconds for embed videos

    return () => clearTimeout(timer);
  }, [completeOnEnd, url, handleVideoEnded]);

  return (
    <VideoPlayerWithNotes
      url={url}
      title={title}
      courseId={params.courseId}
      chapterId={params.chapterId}
      onEnded={handleVideoEnded}
      onProgress={handleVideoProgress}
      className="mb-4"
    />
  );
};
