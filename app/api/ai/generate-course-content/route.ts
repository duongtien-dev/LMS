import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { generateJSON, isAIConfigured, AIError } from "@/lib/ai";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { rateLimiter, RateLimitPreset } from "@/lib/rate-limiter";

// LLM calls are slow; give Vercel enough time for generate + repair retry
export const maxDuration = 60;

const bodySchema = z.object({
  courseId: z.string().min(1),
  /** Optional topic / positioning notes from the teacher */
  topic: z.string().max(4_000).optional(),
  tone: z.enum(["professional", "friendly", "casual"]).default("professional"),
  language: z.enum(["vi", "en"]).default("vi"),
});

const chapterSuggestionSchema = z.object({
  title: z.string().min(2).max(120),
  description: z.string().min(10).max(1_000),
});

const resourceSuggestionSchema = z.object({
  name: z.string().min(2).max(120),
  url: z.string().url().max(500),
  fileType: z.string().max(20).optional(),
});

const finalExamQuestionSuggestionSchema = z.object({
  text: z.string().min(4),
  options: z.array(z.string().min(1)).length(4),
  answerIndex: z.number().int().min(0).max(3),
  explanation: z.string().default(""),
});

const finalExamSuggestionSchema = z.object({
  title: z.string().min(3).max(200),
  timeLimit: z.number().int().min(5).max(180),
  passingScore: z.number().int().min(50).max(100),
  questions: z.array(finalExamQuestionSuggestionSchema).min(5).max(10),
});

const promoVideoSuggestionSchema = z.object({
  title: z.string().min(3).max(120),
  hook: z.string().min(10).max(500),
  outline: z.array(z.string().min(5).max(300)).min(2).max(8),
});

const landingContentSchema = z.object({
  description: z.string().min(20).max(2_000),
  learningOutcomes: z.array(z.string().min(3)).min(3).max(8),
  courseObjectives: z.array(z.string().min(3)).min(2).max(6),
  prerequisites: z.array(z.string().min(2)).min(1).max(6),
  highlights: z.array(z.string().min(3)).min(3).max(8),
  whoIsThisFor: z.array(z.string().min(2)).min(2).max(6),
  projectsIncluded: z.array(z.string().min(2)).max(5),
  tags: z.array(z.string().min(2).max(40)).min(3).max(8),
  faqs: z
    .array(
      z.object({
        question: z.string().min(4).max(300),
        answer: z.string().min(10).max(1_000),
      }),
    )
    .min(3)
    .max(6),
  chapters: z.array(chapterSuggestionSchema).min(3).max(8),
  resources: z.array(resourceSuggestionSchema).max(6).default([]),
  finalExam: finalExamSuggestionSchema.nullable().optional(),
  promoVideo: promoVideoSuggestionSchema.nullable().optional(),
});

/**
 * POST /api/ai/generate-course-content
 * Generates a full course landing package (description, learning outcomes,
 * objectives, prerequisites, highlights, target audience, projects, tags,
 * FAQs) grounded in the course's own data. Preview-only: the client saves
 * through the existing PATCH /api/courses/[courseId].
 */
export async function POST(req: NextRequest) {
  try {
    const user = await currentUser();
    if (!user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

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

    // Only the course owner may generate content for it
    const course = await db.course.findUnique({
      where: { id: body.courseId, userId: user.id },
      select: {
        title: true,
        description: true,
        category: { select: { name: true } },
        chapters: {
          orderBy: { position: "asc" },
          select: { title: true, isPublished: true },
        },
      },
    });
    if (!course) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const languageName = body.language === "vi" ? "Vietnamese" : "English";

    const chapterTitles = course.chapters
      .filter((c) => c.isPublished)
      .map((c) => c.title);

    const contextParts = [
      `Course title: ${course.title}`,
      course.description ? `Current description: ${course.description}` : "",
      course.category ? `Category: ${course.category.name}` : "",
      chapterTitles.length
        ? `Published chapters: ${chapterTitles.join("; ")}`
        : "",
    ].filter(Boolean);

    if (body.topic?.trim()) {
      contextParts.push(
        `Instructor's notes about the course:\n${body.topic.trim()}`,
      );
    }

    const systemPrompt =
      "You are an expert online course author and marketer. " +
      `Write every field in ${languageName}, tone: ${body.tone}. ` +
      "Rules: ground every claim in the provided material — never invent certifications, tools, job guarantees, or external links you are not sure about. " +
      "learning outcomes start with a strong verb (Build/Master/Create...); " +
      "faqs must be realistic pre-sales questions (certificate? refund? experience needed? time per week?); " +
      "tags are short lowercase keywords; projectsIncluded may be an empty array if the material mentions no projects. " +
      "chapters: a logical 3-8 chapter outline for the course, each with a concise title and a 1-2 sentence description. " +
      "resources: up to 6 recommended external resources (official docs, cheatsheets, references); only include stable, well-known https URLs — if unsure, omit that resource. " +
      "finalExam: only if the course is examinable, provide an exam with a title, timeLimit (minutes), passingScore (0-100) and 5-10 single-answer MCQ questions (exactly 4 options each); otherwise set finalExam to null. " +
      "promoVideo: a short promo video script (title, hook, 2-8 outline points) — never invent a video URL. " +
      'Respond with JSON only, shaped as: {"description":"...","learningOutcomes":["..."],"courseObjectives":["..."],"prerequisites":["..."],"highlights":["..."],"whoIsThisFor":["..."],"projectsIncluded":["..."],"tags":["..."],"faqs":[{"question":"...","answer":"..."}],"chapters":[{"title":"...","description":"..."}],"resources":[{"name":"...","url":"https://...","fileType":"link"}],"finalExam":{"title":"...","timeLimit":60,"passingScore":70,"questions":[{"text":"...","options":["...","...","...","..."],"answerIndex":0,"explanation":"..."}]},"promoVideo":{"title":"...","hook":"...","outline":["..."]}}.';

    const userPrompt =
      `Material:\n${contextParts.join("\n")}\n\n` +
      "Generate the complete course landing content.";

    const { data, result } = await generateJSON(
      landingContentSchema,
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      { temperature: 0.8, maxTokens: 8000 },
    );

    console.log(
      `[AI_GENERATE_COURSE_CONTENT] ${result.provider}/${result.model} → landing package ` +
        `(fallback=${result.fallbackUsed}, ${result.latencyMs}ms)`,
    );

    return NextResponse.json({
      content: data,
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
        "[AI_GENERATE_COURSE_CONTENT] providers failed:",
        error.attempts,
      );
      return NextResponse.json(
        { error: "AI generation failed. Please try again." },
        { status: 502 },
      );
    }
    console.log("[AI_GENERATE_COURSE_CONTENT]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

