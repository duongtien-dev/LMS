import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { chatCompletionStream, isAIConfigured, AIError } from "@/lib/ai";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { rateLimiter, RateLimitPreset } from "@/lib/rate-limiter";

// Streaming answers can take a while
export const maxDuration = 60;

const bodySchema = z.object({
  courseId: z.string().min(1),
  question: z.string().min(2).max(2_000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(1_500),
      }),
    )
    .max(6)
    .optional(),
});

const CONTEXT_CHAR_LIMIT = 7_000;

const truncate = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1)}…` : text;

/**
 * POST /api/ai/course-assistant
 * Course-scoped Q&A for students (RAG-lite): the model may only answer from
 * the assembled course context (chapters + curated best answers). Streams
 * plain text deltas back to the client.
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

    const course = await db.course.findUnique({
      where: { id: body.courseId },
      select: {
        id: true,
        title: true,
        description: true,
        isFree: true,
        userId: true,
        learningOutcomes: true,
        category: { select: { name: true } },
        chapters: {
          where: { isPublished: true },
          orderBy: { position: "asc" },
          select: { title: true, description: true },
        },
      },
    });
    if (!course) {
      return new NextResponse("Not Found", { status: 404 });
    }

    // Access: instructor, enrolled student, or free course
    const isInstructor = course.userId === user.id;
    const hasAccess =
      isInstructor ||
      course.isFree ||
      !!(await db.purchase.findFirst({
        where: { userId: user.id, courseId: course.id },
        select: { id: true },
      }));
    if (!hasAccess) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    // RAG-lite context: chapters + curated best answers from discussions
    const bestReplies = await db.discussionReply.findMany({
      where: { isBestAnswer: true, discussion: { courseId: course.id } },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        content: true,
        discussion: { select: { title: true } },
      },
    });

    const contextParts = [
      `Course: ${course.title}${
        course.category ? ` (category: ${course.category.name})` : ""
      }`,
      course.description ? truncate(course.description, 800) : "",
      course.learningOutcomes.length
        ? `Learning outcomes: ${course.learningOutcomes.join("; ")}`
        : "",
      course.chapters
        .map(
          (chapter, index) =>
            `Chapter ${index + 1}: ${chapter.title}${
              chapter.description
                ? ` — ${truncate(chapter.description, 300)}`
                : ""
            }`,
        )
        .join("\n"),
      bestReplies.length
        ? "Best answers from course discussions:\n" +
          bestReplies
            .map(
              (reply) =>
                `Discussion: ${reply.discussion.title}\nAnswer: ${truncate(reply.content, 500)}`,
            )
            .join("\n\n")
        : "",
    ].filter(Boolean);

    const context = truncate(contextParts.join("\n\n"), CONTEXT_CHAR_LIMIT);

    const systemPrompt =
      `You are the AI study assistant embedded in the "${course.title}" course on the LIVELEARN LMS platform. ` +
      "Answer ONLY using the course context below. Rules:\n" +
      "- If the answer is not in the context, say you don't know and suggest asking in the course discussions or contacting the instructor — never invent course content, deadlines, prices or policies.\n" +
      "- Match the language of the student's question (Vietnamese or English).\n" +
      "- Be concise and friendly; plain text with short paragraphs; no markdown headers.\n" +
      "- When relevant, mention which chapter the answer comes from.\n\n" +
      `Course context:\n${context}`;

    const messages = [
      { role: "system" as const, content: systemPrompt },
      ...(body.history ?? []).map(
        (entry) =>
          ({ role: entry.role, content: entry.content }) as {
            role: "user" | "assistant";
            content: string;
          },
      ),
      { role: "user" as const, content: body.question },
    ];

    const { stream, provider, model } = await chatCompletionStream(messages, {
      temperature: 0.4,
    });

    console.log(
      `[AI_COURSE_ASSISTANT] ${provider}/${model} streaming answer ` +
        `(history=${body.history?.length ?? 0})`,
    );

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-AI-Provider": provider,
        "X-AI-Model": model,
      },
    });
  } catch (error) {
    if (error instanceof AIError) {
      console.warn("[AI_COURSE_ASSISTANT] providers failed:", error.attempts);
      return NextResponse.json(
        { error: "AI generation failed. Please try again." },
        { status: 502 },
      );
    }
    console.log("[AI_COURSE_ASSISTANT]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

