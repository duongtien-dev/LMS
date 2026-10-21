/**
 * AI Gateway — Gemini (primary) + Cline (fallback)
 *
 * Single abstraction layer for all AI features (quiz generation, course
 * content, Q&A assistant, ...). Both providers are called through their
 * OpenAI-compatible Chat Completions endpoints, so the request shape is
 * identical and switching providers is only a config change.
 *
 * Flow: try Gemini → on any failure (429 / 5xx / timeout / auth) fall back
 * to Cline once. If both fail, an AIError with per-provider details is thrown.
 *
 * Env (see .env.example): GEMINI_API_KEY, CLINE_API_KEY,
 * optional AI_GEMINI_MODEL / AI_CLINE_MODEL / AI_TIMEOUT_MS.
 *
 * Note: rate-limit AI routes with lib/rate-limiter.ts and enforce per-user
 * quotas (e.g. AIUsageLog) before production traffic.
 */

import { z } from "zod";

export type AIProvider = "gemini" | "cline";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AIUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface AIResult {
  content: string;
  provider: AIProvider;
  model: string;
  /** True when the primary provider failed and Cline answered instead */
  fallbackUsed: boolean;
  latencyMs: number;
  usage?: AIUsage;
}

export interface ChatCompletionOptions {
  /** Override the default model for this call */
  model?: string;
  temperature?: number;
  maxTokens?: number;
  /** Per-attempt timeout in ms (default AI_TIMEOUT_MS or 30000) */
  timeoutMs?: number;
}

export class AIError extends Error {
  readonly attempts: Array<{ provider: AIProvider; error: string }>;

  constructor(
    message: string,
    attempts: Array<{ provider: AIProvider; error: string }>,
  ) {
    super(message);
    this.name = "AIError";
    this.attempts = attempts;
  }
}

interface ProviderConfig {
  name: AIProvider;
  baseUrl: string;
  apiKey: string;
  defaultModel: string;
}

const DEFAULT_TIMEOUT_MS = 30_000;

const getTimeoutMs = (): number => {
  const raw = parseInt(process.env.AI_TIMEOUT_MS || "", 10);
  return Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_TIMEOUT_MS;
};

/**
 * Resolve provider configs from env. Providers without an API key are
 * skipped (a missing primary simply promotes the fallback).
 */
const getProviders = (): ProviderConfig[] => {
  const providers: ProviderConfig[] = [];

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    providers.push({
      name: "gemini",
      // Google exposes an OpenAI-compatible endpoint on the Generative Language API
      baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/",
      apiKey: geminiKey,
      defaultModel: process.env.AI_GEMINI_MODEL || "gemini-2.5-flash",
    });
  }

  const clineKey = process.env.CLINE_API_KEY;
  if (clineKey) {
    providers.push({
      name: "cline",
      baseUrl: "https://api.cline.bot/api/v1",
      apiKey: clineKey,
      // Default to Cline's free model; override with AI_CLINE_MODEL
      defaultModel: process.env.AI_CLINE_MODEL || "minimax/minimax-m2.5",
    });
  }

  return providers;
};

/** Cheap check for feature routes: is at least one provider configured? */
export const isAIConfigured = (): boolean => getProviders().length > 0;

/** Provider status for the admin health endpoint */
export const getAIStatus = () => {
  const providers = getProviders();
  return {
    gemini: {
      configured: providers.some((p) => p.name === "gemini"),
      model: process.env.AI_GEMINI_MODEL || "gemini-2.5-flash",
    },
    cline: {
      configured: providers.some((p) => p.name === "cline"),
      model: process.env.AI_CLINE_MODEL || "minimax/minimax-m2.5",
    },
  };
};

interface ChatCompletionResponse {
  choices?: Array<{ message?: { content?: string | null } }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}

const callProvider = async (
  provider: ProviderConfig,
  messages: ChatMessage[],
  options: ChatCompletionOptions,
): Promise<AIResult> => {
  const model = options.model || provider.defaultModel;
  const timeoutMs = options.timeoutMs || getTimeoutMs();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = Date.now();

  try {
    const body: Record<string, unknown> = { model, messages };
    if (options.temperature !== undefined) body.temperature = options.temperature;
    if (options.maxTokens !== undefined) body.max_tokens = options.maxTokens;

    const res = await fetch(`${provider.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${provider.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(
        `HTTP ${res.status}${detail ? `: ${detail.slice(0, 300)}` : ""}`,
      );
    }

    const data = (await res.json()) as ChatCompletionResponse;
    const content = data.choices?.[0]?.message?.content;

    // Some providers return 200 with empty content on safety filters
    if (!content || !content.trim()) {
      throw new Error("Empty content in response (possibly safety-filtered)");
    }

    const usage: AIUsage | undefined = data.usage
      ? {
          promptTokens: data.usage.prompt_tokens ?? 0,
          completionTokens: data.usage.completion_tokens ?? 0,
          totalTokens: data.usage.total_tokens ?? 0,
        }
      : undefined;

    return {
      content,
      provider: provider.name,
      model,
      fallbackUsed: provider.name !== "gemini",
      latencyMs: Date.now() - startedAt,
      usage,
    };
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Chat completion with automatic Gemini → Cline fallback.
 * Throws AIError when no provider could answer.
 */
export const chatCompletion = async (
  messages: ChatMessage[],
  options: ChatCompletionOptions = {},
): Promise<AIResult> => {
  const providers = getProviders();
  if (providers.length === 0) {
    throw new AIError(
      "No AI provider configured. Set GEMINI_API_KEY and/or CLINE_API_KEY.",
      [],
    );
  }

  const attempts: Array<{ provider: AIProvider; error: string }> = [];

  for (const provider of providers) {
    try {
      const result = await callProvider(provider, messages, options);
      if (attempts.length > 0) {
        console.warn(
          `[AI] Fallback used: ${result.provider}/${result.model} answered after ${attempts.map((a) => a.provider).join(", ")} failed`,
        );
      }
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      attempts.push({ provider: provider.name, error: message });
      console.warn(`[AI] ${provider.name} failed: ${message}`);
    }
  }

  throw new AIError(
    `All AI providers failed (${attempts.map((a) => a.provider).join(", ")}).`,
    attempts,
  );
};

/** Strip markdown fences models sometimes wrap around JSON */
const extractJSON = (text: string): string => {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  const start = text.indexOf("{");
  const startArr = text.indexOf("[");
  const first =
    start === -1 ? startArr : startArr === -1 ? start : Math.min(start, startArr);
  if (first === -1) return text.trim();
  const last = Math.max(text.lastIndexOf("}"), text.lastIndexOf("]"));
  return last > first ? text.slice(first, last + 1) : text.trim();
};

export interface GenerateJSONResult<T> {
  data: T;
  result: AIResult;
}

/**
 * Generate a value matching a Zod schema. Sends a JSON-only instruction,
 * validates the reply, and makes ONE repair attempt on invalid JSON.
 */
export const generateJSON = async <T>(
  schema: z.ZodType<T>,
  messages: ChatMessage[],
  options: ChatCompletionOptions = {},
): Promise<GenerateJSONResult<T>> => {
  const instruction: ChatMessage = {
    role: "system",
    content:
      "You must respond with a single valid JSON value only. " +
      "No markdown, no code fences, no commentary before or after the JSON.",
  };

  let attemptMessages: ChatMessage[] = [instruction, ...messages];
  let lastResult: AIResult | undefined;
  let lastError = "";

  for (let i = 0; i < 2; i++) {
    const result = await chatCompletion(attemptMessages, options);
    lastResult = result;

    try {
      const parsed: unknown = JSON.parse(extractJSON(result.content));
      const validated = schema.safeParse(parsed);
      if (validated.success) {
        return { data: validated.data, result };
      }
      lastError = validated.error.issues
        .slice(0, 5)
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ");
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }

    // Repair attempt: send the invalid reply back and ask for a corrected JSON
    attemptMessages = [
      ...attemptMessages,
      { role: "assistant", content: result.content },
      {
        role: "user",
        content:
          `Your previous response could not be used (${lastError}). ` +
          "Reply again with the corrected, valid JSON value only.",
      },
    ];
  }

  throw new AIError(
    `AI returned invalid JSON after retry: ${lastError}`,
    lastResult ? [{ provider: lastResult.provider, error: lastError }] : [],
  );
};


