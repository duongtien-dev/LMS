import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { generateJSON, isAIConfigured, AIError } from "@/lib/ai";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { rateLimiter, RateLimitPreset } from "@/lib/rate-limiter";

// LLM calls are slow; give Vercel enough time for generate + repair retry
export const maxDuration = 60;

const bodySchema = z.object({
  target: z.enum(["quiz", "finalExam"]),
  courseId: z.string().min(1),
  chapterId: z.string().optional(),
  quizId: z.string().optional(),
  finalExamId: z.string().optional(),
  /** Optional extra material pasted by the teacher */
  sourceText: z.string().max(8_000).optional(),
  count: z.number().int().min(1).max(10).default(5),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  language: z.enum(["vi", "en"]).default("vi"),
});

const generatedQuestionSchema = z.object({
  text: z.string().min(4),
  options: z.array(z.string().min(1)).min(2).max(4),
  answerIndex: z.number().int().min(0).max(3),
  explanation: z.string().default(""),
});

const generatedSetSchema = z
  .object({ questions: z.array(generatedQuestionSchema).min(1).max(10) })
  .refine(
    (data) => data.questions.every((q) => q.answerIndex < q.options.length),
    { message: "answerIndex out of range for the number of options" },
  );

/**
 * POST /api/ai/generate-questions
 * Generates MCQ questions for a chapter quiz or a final exam.
 * Preview-only: questions are returned to the teacher, who reviews them
 * and saves through the existing question endpoints.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await currentUser();
    if (!user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Cost control: LLM calls are expensive — cap per user
    const limit = rateLimiter.check(
      `ai:${user.id}`,
      RateLimitPreset.ai.maxRequests,
      RateLimitPreset.ai.windowMs,
    );
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many AI requests. Please try again in a minute." },
        { status: 429, headers: { "Retry-After": "60" } },
      );
    }

    if (!isAIConfigured()) {
      return NextResponse.json(
        {
          error:
            "AI is not configured. Set GEMINI_API_KEY and/or CLINE_API_KEY.",
        },
        { status: 503 },
      );
    }

    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", issues: parsed.error.issues },
        { status: 400 },
      );
    }
    const body = parsed.data;

    // Only the course owner may generate questions for it
    const course = await db.course.findUnique({
      where: { id: body.courseId, userId: user.id },
      select: { id: true, title: true, description: true },
    });
    if (!course) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    let chapter: { title: string; description: string | null } | null = null;
    let quizTitle: string | null = null;
    let finalExamTitle: string | null = null;

    if (body.target === "quiz") {
      if (!body.quizId || !body.chapterId) {
        return NextResponse.json(
          { error: "quizId and chapterId are required for quiz target" },
          { status: 400 },
        );
      }
      const quiz = await db.quiz.findFirst({
        where: {
          id: body.quizId,
          chapterId: body.chapterId,
          chapter: { courseId: body.courseId },
        },
        select: {
          title: true,
          chapter: { select: { title: true, description: true } },
        },
      });
      if (!quiz) {
        return new NextResponse("Not Found", { status: 404 });
      }
      chapter = quiz.chapter;
      quizTitle = quiz.title;
    } else {
      if (!body.finalExamId) {
        return NextResponse.json(
          { error: "finalExamId is required for finalExam target" },
          { status: 400 },
        );
      }
      const finalExam = await db.finalExam.findUnique({
        where: { id: body.finalExamId, courseId: body.courseId },
        select: { title: true },
      });
      if (!finalExam) {
        return new NextResponse("Not Found", { status: 404 });
      }
      finalExamTitle = finalExam.title;
    }

    const languageName = body.language === "vi" ? "Vietnamese" : "English";

    const contextParts = [
      `Course: ${course.title}${
        course.description ? `\nCourse description: ${course.description}` : ""
      }`,
      chapter
        ? `Chapter: ${chapter.title}${
            chapter.description
              ? `\nChapter description: ${chapter.description}`
              : ""
          }`
        : "",
      quizTitle ? `Quiz: ${quizTitle}` : "",
      finalExamTitle ? `Final exam: ${finalExamTitle}` : "",
    ].filter(Boolean);

    if (body.sourceText?.trim()) {
      contextParts.push(
        `Additional material provided by the instructor:\n${body.sourceText.trim()}`,
      );
    }

    const systemPrompt =
      "You are an expert multiple-choice question writer for an online course platform. " +
      `Write every question, option and explanation in ${languageName}. ` +
      "Rules: base questions only on the provided material; make each question unambiguous with exactly one correct answer; " +
      "provide exactly 4 options per question (option order must not reveal the answer); " +
      "the explanation must briefly justify why the correct answer is right. " +
      `Difficulty: ${body.difficulty}. ` +
      'Respond with JSON only, shaped as: {"questions":[{"text":"...","options":["...","...","...","..."],"answerIndex":0,"explanation":"..."}]}.';

    const userPrompt =
      `Material:\n${contextParts.join("\n\n")}\n\n` +
      `Generate ${body.count} multiple-choice question${
        body.count > 1 ? "s" : ""
      }.`;

    const { data, result } = await generateJSON(
      generatedSetSchema,
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      { temperature: 0.7, maxTokens: 4096 },
    );

    const generated = data.questions.slice(0, body.count);

    const questions =
      body.target === "quiz"
        ? generated.map((q) => ({
            text: q.text,
            type: "MCQ",
            option1: q.options[0] ?? "",
            option2: q.options[1] ?? "",
            option3: q.options[2] ?? "",
            option4: q.options[3] ?? "",
            // Quiz grading compares the answer text, so store the option text
            answer: q.options[q.answerIndex],
          }))
        : generated.map((q) => ({
            title: q.text,
            explanation: q.explanation,
            options: q.options,
            correctAnswer: q.answerIndex,
            points: 1,
          }));

    console.log(
      `[AI_GENERATE_QUESTIONS] ${result.provider}/${result.model} → ${questions.length} questions ` +
        `(fallback=${result.fallbackUsed}, ${result.latencyMs}ms)`,
    );

    return NextResponse.json({
      questions,
      meta: {
        provider: result.provider,
        model: result.model,
        fallbackUsed: result.fallbackUsed,
        latencyMs: result.latencyMs,
        usage: result.usage ?? null,
      },
    });
  } catch (error) {
    if (error instanceof AIError) {
      console.warn(
        "[AI_GENERATE_QUESTIONS] providers failed:",
        error.attempts,
      );
      return NextResponse.json(
        { error: "AI generation failed. Please try again." },
        { status: 502 },
      );
    }
    console.log("[AI_GENERATE_QUESTIONS]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

