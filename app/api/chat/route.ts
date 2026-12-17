import { z } from "zod";
import { streamText, createTextStreamResponse } from "ai";
import { createGoogle } from "@ai-sdk/google";
import { SYSTEM_PROMPT } from "@/lib/ai/system-prompt";
import { checkRateLimit } from "@/lib/ai/rate-limit";

export const maxDuration = 30;

// Strict validation: max 20 messages, max 1000 chars per message, roles: user / assistant
const ChatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z
    .string()
    .trim()
    .min(1, "Message content cannot be empty.")
    .max(1000, "Message content cannot exceed 1000 characters."),
});

const ChatRequestSchema = z.object({
  messages: z
    .array(ChatMessageSchema)
    .min(1, "At least one message is required.")
    .max(20, "Conversation exceeds maximum history of 20 messages."),
});

const FALLBACK_ERROR_MESSAGE =
  "We are experiencing technical difficulties connecting to our virtual assistant. Please try again shortly or contact our office directly at +1 (407) 325-4909.";

const GEMINI_RATE_LIMIT_MESSAGE =
  "We're busy right now. Please try again shortly or call our office at +1 (407) 325-4909.";

function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }
  const realIp = req.headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim();
  }
  return "127.0.0.1";
}

function logChatError(
  stage: string,
  modelName: string,
  err: unknown
): void {
  if (!err || typeof err !== "object") {
    console.error("[/api/chat]", {
      stage,
      modelName,
      message: err ? String(err) : "Unknown error",
    });
    return;
  }

  const anyErr = err as {
    name?: string;
    message?: string;
    statusCode?: number;
    status?: number;
    lastError?: { statusCode?: number; message?: string };
    cause?: { code?: string };
  };

  console.error("[/api/chat]", {
    stage,
    modelName,
    name: anyErr.name,
    statusCode: anyErr.statusCode ?? anyErr.status,
    lastErrorStatusCode: anyErr.lastError?.statusCode,
    lastErrorMessage: anyErr.lastError?.message,
    message: anyErr.message,
    causeCode: anyErr.cause?.code,
  });
}

function sanitizeModelName(raw: string): string {
  return raw
    .replace(/['"]/g, "")
    .replace(/^models\//, "")
    .trim();
}

const DEFAULT_PRIMARY_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-3.5-flash",
];

const MODEL_COOLDOWN_MS = 60 * 1000;
const modelCooldownUntil = new Map<string, number>();

function markModelCoolingDown(modelName: string): void {
  modelCooldownUntil.set(modelName, Date.now() + MODEL_COOLDOWN_MS);
}

function getCandidateModels(): string[] {
  const primaryModel = sanitizeModelName(
    process.env.AI_MODEL || DEFAULT_PRIMARY_MODEL
  );
  const fallbackModels = process.env.AI_FALLBACK_MODELS
    ? process.env.AI_FALLBACK_MODELS.split(",")
        .map(sanitizeModelName)
        .filter(Boolean)
    : DEFAULT_FALLBACK_MODELS;

  const uniqueModels = Array.from(
    new Set([primaryModel, ...fallbackModels].filter(Boolean))
  );

  // Try healthy models first, keeping recently timed-out/overloaded models at the end as last resort
  const now = Date.now();
  const healthy: string[] = [];
  const coolingDown: string[] = [];
  for (const model of uniqueModels) {
    const until = modelCooldownUntil.get(model);
    if (until && until > now) {
      coolingDown.push(model);
    } else {
      if (until) modelCooldownUntil.delete(model);
      healthy.push(model);
    }
  }

  return [...healthy, ...coolingDown];
}

function getErrorStatusCodes(err: unknown): number[] {
  if (!err || typeof err !== "object") return [];
  const anyErr = err as {
    statusCode?: unknown;
    status?: unknown;
    lastError?: { statusCode?: unknown; status?: unknown };
    errors?: Array<{ statusCode?: unknown; status?: unknown }>;
  };

  const rawCodes: unknown[] = [
    anyErr.statusCode,
    anyErr.status,
    anyErr.lastError?.statusCode,
    anyErr.lastError?.status,
    ...(anyErr.errors?.flatMap((e) => [e?.statusCode, e?.status]) ?? []),
  ];

  return rawCodes.filter(
    (code): code is number => typeof code === "number" && Number.isFinite(code)
  );
}

function getErrorMessages(err: unknown): string {
  if (!err || typeof err !== "object") return "";
  const anyErr = err as {
    message?: unknown;
    lastError?: { message?: unknown };
  };
  return [anyErr.message, anyErr.lastError?.message]
    .filter((m): m is string => typeof m === "string")
    .join(" ")
    .toLowerCase();
}

function isRateLimitError(err: unknown): boolean {
  if (getErrorStatusCodes(err).includes(429)) return true;
  const msg = getErrorMessages(err);
  return (
    msg.includes("429") ||
    msg.includes("rate limit") ||
    msg.includes("resource exhausted") ||
    msg.includes("quota")
  );
}

function isHighDemandError(err: unknown): boolean {
  if (getErrorStatusCodes(err).includes(503)) return true;
  const msg = getErrorMessages(err);
  return (
    msg.includes("503") ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("service unavailable")
  );
}

function isAuthError(err: unknown): boolean {
  const codes = getErrorStatusCodes(err);
  if (codes.some((c) => c === 401 || c === 403)) return true;
  const msg = getErrorMessages(err);
  return (
    msg.includes("api key") ||
    msg.includes("api_key") ||
    msg.includes("unauthenticated") ||
    msg.includes("permission_denied")
  );
}

function isFallbackableError(err: unknown): boolean {
  if (isAuthError(err)) return false;
  if (isRateLimitError(err) || isHighDemandError(err)) return true;

  const codes = getErrorStatusCodes(err);
  if (
    codes.some(
      (c) =>
        c === 400 ||
        c === 404 ||
        c === 408 ||
        c === 500 ||
        c === 502 ||
        c === 504
    )
  ) {
    return true;
  }

  if (err && typeof err === "object") {
    const name = (err as { name?: unknown }).name;
    if (name === "TimeoutError" || name === "AbortError") {
      return true;
    }
  }

  return false;
}

function errorToResponse(err: unknown): Response {
  if (isRateLimitError(err)) {
    return Response.json({ error: GEMINI_RATE_LIMIT_MESSAGE }, { status: 429 });
  }
  if (isHighDemandError(err)) {
    return Response.json({ error: GEMINI_RATE_LIMIT_MESSAGE }, { status: 503 });
  }
  return Response.json({ error: FALLBACK_ERROR_MESSAGE }, { status: 500 });
}

export async function POST(req: Request) {
  // 1. Rate limiting by IP
  const clientIp = getClientIp(req);
  const rateLimit = checkRateLimit(clientIp);

  if (!rateLimit.allowed) {
    return Response.json(
      {
        error:
          "Too many messages sent. Please wait a moment before sending another message, or call our office directly at +1 (407) 325-4909.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  // 2. Validate request body with Zod
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json(
      { error: "Invalid JSON in request body." },
      { status: 400 }
    );
  }

  const parseResult = ChatRequestSchema.safeParse(body);
  if (!parseResult.success) {
    const issueMessage =
      parseResult.error.issues[0]?.message ?? "Invalid request format.";
    return Response.json({ error: issueMessage }, { status: 400 });
  }

  const { messages } = parseResult.data;

  // 3. Provider validation: Google Generative AI API Key
  const rawApiKey =
    process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY;
  const apiKey = rawApiKey?.replace(/^['"]|['"]$/g, "").trim();
  if (!apiKey) {
    return Response.json(
      {
        error:
          "Our virtual assistant service is currently unavailable. Please contact our office directly at +1 (407) 325-4909 or email Ksglobalservicesllc1@gmail.com.",
      },
      { status: 503 }
    );
  }

  const google = createGoogle({ apiKey });
  const candidateModels = getCandidateModels();

  let lastError: unknown = null;
  let currentModelName = candidateModels[0] ?? DEFAULT_PRIMARY_MODEL;

  try {
    for (let i = 0; i < candidateModels.length; i++) {
      const modelName = candidateModels[i];
      currentModelName = modelName;
      const hasMoreFallbacks = i < candidateModels.length - 1;
      let capturedError: unknown = null;

      const attemptController = new AbortController();
      const firstChunkTimeoutMs = hasMoreFallbacks ? 5000 : 15000;
      const firstChunkTimer = setTimeout(() => {
        attemptController.abort(
          new Error(
            `Timed out after ${firstChunkTimeoutMs}ms waiting for first token`
          )
        );
      }, firstChunkTimeoutMs);
      const totalTimer = setTimeout(() => {
        attemptController.abort(
          new Error("Timed out after 25000ms generating response")
        );
      }, 25000);

      try {
        const reasoning = /^gemini-2\.5/i.test(modelName)
          ? ("none" as const)
          : /^gemini-[3-9]/i.test(modelName)
            ? ("minimal" as const)
            : undefined;

        // 4. Stream response using Vercel AI SDK with Google Gemini provider
        const result = streamText({
          model: google(modelName),
          system: SYSTEM_PROMPT,
          messages: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          maxOutputTokens: 2048,
          maxRetries: 0,
          ...(reasoning ? { reasoning } : {}),
          abortSignal: attemptController.signal,
          onError({ error }) {
            // Never log message content or personal data
            capturedError = error;
          },
        });

        // 5. Inspect fullStream until first text-delta (or error/abort/finish)
        const reader = result.fullStream.getReader();
        let firstText = "";
        let finishReason: string | undefined;
        let rawFinishReason: string | undefined;

        try {
          while (true) {
            const { done, value: part } = await reader.read();
            if (done) break;

            if (part.type === "text-delta" && part.text.length > 0) {
              firstText = part.text;
              break;
            }
            if (part.type === "error") {
              capturedError = part.error;
              break;
            }
            if (part.type === "abort") {
              const abortMsg =
                part.reason ||
                (attemptController.signal.reason instanceof Error
                  ? attemptController.signal.reason.message
                  : "Model stream aborted or timed out.");
              const abortErr = new Error(abortMsg);
              abortErr.name = "AbortError";
              capturedError = abortErr;
              break;
            }
            if (part.type === "finish") {
              finishReason = part.finishReason;
              rawFinishReason = part.rawFinishReason;
            }
          }
        } catch (readErr) {
          capturedError = readErr;
        } finally {
          clearTimeout(firstChunkTimer);
        }

        if (capturedError) {
          clearTimeout(totalTimer);
          logChatError("initial-stream", modelName, capturedError);
          lastError = capturedError;
          await reader.cancel().catch(() => {});
          if (isFallbackableError(capturedError)) {
            markModelCoolingDown(modelName);
            if (hasMoreFallbacks) {
              continue;
            }
          }
          break;
        }

        // Handle empty response (e.g. blocked answer or 0-token output) -> fallback or error, no blank bubble
        if (!firstText) {
          clearTimeout(totalTimer);
          const emptyErr = new Error(
            `Model returned an empty stream without an explicit error (finishReason=${finishReason ?? "unknown"}, rawFinishReason=${rawFinishReason ?? "unknown"}).`
          );
          logChatError("empty-stream", modelName, emptyErr);
          lastError = emptyErr;
          await reader.cancel().catch(() => {});
          markModelCoolingDown(modelName);
          if (hasMoreFallbacks) {
            continue;
          }
          return Response.json(
            { error: FALLBACK_ERROR_MESSAGE },
            { status: 500 }
          );
        }

        // 6. Return plain text stream response (compatible with toTextStreamResponse())
        const plainTextStream = new ReadableStream<string>({
          async start(controller) {
            controller.enqueue(firstText);
            try {
              while (true) {
                const { done, value: part } = await reader.read();
                if (done) break;

                if (part.type === "text-delta" && part.text.length > 0) {
                  controller.enqueue(part.text);
                } else if (part.type === "error") {
                  logChatError("mid-stream", modelName, part.error);
                  controller.error(new Error(FALLBACK_ERROR_MESSAGE));
                  return;
                } else if (part.type === "abort") {
                  const abortErr = new Error(
                    part.reason || "Model stream aborted mid-stream."
                  );
                  abortErr.name = "AbortError";
                  logChatError("mid-stream", modelName, abortErr);
                  controller.error(new Error(FALLBACK_ERROR_MESSAGE));
                  return;
                }
              }
              controller.close();
            } catch (streamErr) {
              logChatError("mid-stream", modelName, streamErr);
              // If error occurs mid-stream, error the controller to notify client
              controller.error(new Error(FALLBACK_ERROR_MESSAGE));
            } finally {
              clearTimeout(totalTimer);
            }
          },
          cancel() {
            clearTimeout(totalTimer);
            void reader.cancel().catch(() => {});
          },
        });

        return createTextStreamResponse({
          stream: plainTextStream,
          headers: {
            "Cache-Control": "no-cache, no-transform",
            "X-Accel-Buffering": "no",
          },
        });
      } catch (attemptErr) {
        clearTimeout(firstChunkTimer);
        clearTimeout(totalTimer);
        logChatError("sync", modelName, attemptErr);
        lastError = attemptErr;
        if (hasMoreFallbacks && isFallbackableError(attemptErr)) {
          continue;
        }
        break;
      }
    }

    return errorToResponse(lastError);
  } catch (syncError) {
    logChatError("sync", currentModelName, syncError);
    return errorToResponse(syncError);
  }
}

