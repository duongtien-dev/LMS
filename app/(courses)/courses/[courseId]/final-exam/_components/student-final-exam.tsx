"use client";

import { useState, useEffect, useCallback } from "react";
import { FinalExam, FinalExamQuestion, FinalExamAttempt } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Award, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

type FinalExamWithQuestions = FinalExam & {
  questions: FinalExamQuestion[];
};

interface StudentFinalExamProps {
  courseId: string;
  finalExam: FinalExamWithQuestions;
  existingAttempt: FinalExamAttempt | null;
  allChaptersCompleted: boolean;
  isInstructor: boolean;
}

export const StudentFinalExam = ({
  courseId,
  finalExam,
  existingAttempt,
  allChaptersCompleted,
  isInstructor,
}: StudentFinalExamProps) => {
  const t = useTranslations("course.final_exam");
  const router = useRouter();
  const [isStarting, setIsStarting] = useState(false);
  const [examState, setExamState] = useState<
    "not-started" | "in-progress" | "completed"
  >(existingAttempt ? "completed" : "not-started");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitExam = useCallback(async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await axios.post(
        `/api/courses/${courseId}/final-exams/${finalExam.id}/submit`,
        {
          answers,
        }
      );

      toast.success(t("submit_success_toast"));
      setExamState("completed");

      // After final exam, take student to certificate page
      router.push(`/courses/${courseId}/certificate`);
      router.refresh();
    } catch (error) {
      toast.error(t("submit_failed_toast"));
      setIsSubmitting(false);
    }
  }, [courseId, finalExam.id, answers, router, t, isSubmitting]);

  // Initialize timer when exam starts
  useEffect(() => {
    if (
      examState === "in-progress" &&
      finalExam.timeLimit &&
      timeLeft === null
    ) {
      setTimeLeft(finalExam.timeLimit * 60); // Convert minutes to seconds
    }
  }, [examState, finalExam.timeLimit, timeLeft]);

  // Timer countdown
  useEffect(() => {
    if (examState === "in-progress" && timeLeft && timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      // Time's up, auto-submit
      handleSubmitExam();
    }
  }, [timeLeft, examState, handleSubmitExam]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleStartExam = async () => {
    setIsStarting(true);
    try {
      // You could add an API call here to log the start time
      setExamState("in-progress");
      toast.success(t("exam_started_toast"));
    } catch (error) {
      toast.error(t("start_failed_toast"));
    } finally {
      setIsStarting(false);
    }
  };

  const handleAnswerSelect = (questionId: string, answerIndex: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answerIndex,
    }));
  };

  // If user hasn't completed all chapters
  if (!allChaptersCompleted && !isInstructor) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6">
        <AlertCircle className="h-16 w-16 text-yellow-500 mb-4" />
        <h1 className="text-2xl font-bold mb-4">{t("complete_chapters_title")}</h1>
        <p className="text-gray-600 text-center max-w-md mb-6">
          {t("complete_chapters_desc")}
        </p>
        <Button onClick={() => router.push(`/courses/${courseId}`)}>
          {t("back_to_course")}
        </Button>
      </div>
    );
  }

  // Show existing attempt results
  if (existingAttempt) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6">
        <div className="text-center max-w-md">
          {existingAttempt.passed ? (
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          ) : (
            <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          )}
          <h1 className="text-2xl font-bold mb-4">
            {existingAttempt.passed ? t("congratulations") : t("exam_completed")}
          </h1>
          <div className="space-y-2 mb-6">
            <div className="flex justify-between">
              <span>{t("score")}</span>
              <Badge
                variant={existingAttempt.passed ? "default" : "destructive"}
              >
                {existingAttempt.score}%
              </Badge>
            </div>
            <div className="flex justify-between">
              <span>{t("passing_score")}</span>
              <span>{finalExam.passingScore}%</span>
            </div>
            <div className="flex justify-between">
              <span>{t("grade")}</span>
              <span className="font-medium">{existingAttempt.grade}</span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={() => router.push(`/courses/${courseId}`)}>
              {t("back_to_course")}
            </Button>
            {!existingAttempt.passed && (
              <Button
                variant="outline"
                onClick={() =>
                  router.push(`/courses/${courseId}/final-exam?retake=1`)
                }
              >
                {t("retake_exam")}
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Exam not started - show info and start button
  if (examState === "not-started") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Award className="h-6 w-6" />
              {finalExam.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {finalExam.description && (
              <p className="text-gray-600 text-center">
                {finalExam.description}
              </p>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {finalExam.questions.length}
                </div>
                <div className="text-sm text-gray-600">{t("questions_stat")}</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {finalExam.passingScore}%
                </div>
                <div className="text-sm text-gray-600">{t("passing_score_stat")}</div>
              </div>
            </div>

            {finalExam.timeLimit && (
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <div className="flex items-center justify-center gap-2 text-yellow-700">
                  <Clock className="h-5 w-5" />
                  <span className="font-medium">
                    {t("time_limit", { count: finalExam.timeLimit })}
                  </span>
                </div>
              </div>
            )}

            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">{t("instructions_title")}</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• {t("rule_1")}</li>
                <li>• {t("rule_2")}</li>
                <li>
                  • {t("rule_3")}
                </li>
                {finalExam.timeLimit && (
                  <li>• {t("rule_4")}</li>
                )}
                <li>• {t("rule_5")}</li>
              </ul>
            </div>

            <Button
              onClick={handleStartExam}
              disabled={isStarting}
              className="w-full"
              size="lg"
            >
              {isStarting ? t("starting") : t("start_exam_btn")}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Exam in progress
  if (examState === "in-progress") {
    if (!finalExam.questions || finalExam.questions.length === 0) {
      return (
        <div className="p-6 text-center text-muted-foreground">
          No questions available in this exam.
        </div>
      );
    }
    const currentQuestion = finalExam.questions[currentQuestionIndex];
    const progress =
      ((currentQuestionIndex + 1) / finalExam.questions.length) * 100;

    return (
      <div className="min-h-screen p-6">
        {/* Header with timer and progress */}
        <div className="sticky top-[80px] bg-white dark:bg-slate-900 border rounded-lg p-4 z-20 mb-6 shadow-sm">
          <div className="max-w-4xl mx-auto flex justify-between items-center">
            <div>
              <span className="text-sm text-gray-600">
                {t("question_progress", { current: currentQuestionIndex + 1, total: finalExam.questions.length })}
              </span>
              <div className="w-64 bg-gray-200 rounded-full h-2 mt-1">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
            {timeLeft !== null && (
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                <span className="font-mono text-lg">
                  {formatTime(timeLeft)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Question content */}
        <div className="max-w-4xl mx-auto pb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{currentQuestion.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <label
                    key={index}
                    className="flex items-start gap-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <input
                      type="radio"
                      name={currentQuestion.id}
                      value={index}
                      checked={answers[currentQuestion.id] === index}
                      onChange={() =>
                        handleAnswerSelect(currentQuestion.id, index)
                      }
                      className="mt-1"
                    />
                    <span>
                      {String.fromCharCode(65 + index)}. {option}
                    </span>
                  </label>
                ))}
              </div>

              <div className="flex justify-between mt-8">
                <Button
                  variant="outline"
                  onClick={() =>
                    setCurrentQuestionIndex(
                      Math.max(0, currentQuestionIndex - 1)
                    )
                  }
                  disabled={currentQuestionIndex === 0}
                >
                  {t("previous")}
                </Button>

                {currentQuestionIndex < finalExam.questions.length - 1 ? (
                  <Button
                    onClick={() =>
                      setCurrentQuestionIndex(currentQuestionIndex + 1)
                    }
                  >
                    {t("next")}
                  </Button>
                ) : (
                  <Button
                    onClick={handleSubmitExam}
                    disabled={isSubmitting}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {t("submit_exam")}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return null;
};
