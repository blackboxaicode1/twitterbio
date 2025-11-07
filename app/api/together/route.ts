import Together from "together-ai";
import { apiRequestSchema } from "@/lib/validation";
import { ZodError } from "zod";
import {
  checkRateLimit,
  getClientIdentifier,
  STRICT_RATE_LIMIT,
} from "@/lib/rate-limit";
import { validateAndSanitize } from "@/lib/content-filter";

const together = new Together();

if (!process.env.TOGETHER_API_KEY) throw new Error("Missing Together env var");

/**
 * Generate a unique request ID for tracking
 */
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export async function POST(req: Request) {
  const requestId = generateRequestId();
  const startTime = Date.now();

  try {
    // Get client identifier for rate limiting
    const clientId = getClientIdentifier(req);

    // Check rate limit (3 requests per minute for AI generation)
    const rateLimitResult = checkRateLimit(clientId, STRICT_RATE_LIMIT);

    if (!rateLimitResult.success) {
      const resetDate = new Date(rateLimitResult.resetTime);
      return new Response(
        JSON.stringify({
          error: "Rate limit exceeded",
          message: `Too many requests. Please try again after ${resetDate.toLocaleTimeString()}`,
          requestId,
          rateLimit: {
            limit: rateLimitResult.limit,
            remaining: rateLimitResult.remaining,
            resetTime: rateLimitResult.resetTime,
          },
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "X-RateLimit-Limit": rateLimitResult.limit.toString(),
            "X-RateLimit-Remaining": rateLimitResult.remaining.toString(),
            "X-RateLimit-Reset": rateLimitResult.resetTime.toString(),
            "Retry-After": Math.ceil(
              (rateLimitResult.resetTime - Date.now()) / 1000
            ).toString(),
          },
        }
      );
    }

    // Parse and validate request body
    const body = await req.json();
    const validatedData = apiRequestSchema.parse(body);

    // Additional content validation (defense in depth)
    const contentValidation = validateAndSanitize(validatedData.prompt, {
      maxLength: 2000,
      strictMode: false,
      checkInjection: true,
    });

    if (!contentValidation.allowed) {
      console.warn(`[${requestId}] Content validation failed:`, {
        reason: contentValidation.reason,
        severity: contentValidation.severity,
        clientId,
      });

      return new Response(
        JSON.stringify({
          error: "Content validation failed",
          message: contentValidation.reason,
          requestId,
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Log successful request (for monitoring)
    console.log(`[${requestId}] Processing request:`, {
      clientId,
      model: validatedData.model,
      promptLength: validatedData.prompt.length,
    });

    // Make API call with validated data
    const runner = together.chat.completions.stream({
      model: validatedData.model,
      messages: [{ role: "user", content: validatedData.prompt }],
      temperature: 0.7,
      max_tokens: 200,
    });

    // Add rate limit headers to successful response
    const response = new Response(runner.toReadableStream(), {
      headers: {
        "X-Request-ID": requestId,
        "X-RateLimit-Limit": rateLimitResult.limit.toString(),
        "X-RateLimit-Remaining": rateLimitResult.remaining.toString(),
        "X-RateLimit-Reset": rateLimitResult.resetTime.toString(),
      },
    });

    return response;
  } catch (error) {
    const duration = Date.now() - startTime;

    // Handle validation errors
    if (error instanceof ZodError) {
      console.warn(`[${requestId}] Validation error (${duration}ms):`, {
        issues: error.issues,
      });

      return new Response(
        JSON.stringify({
          error: "Invalid request",
          details: error.issues.map((e: any) => ({
            field: e.path.join("."),
            message: e.message,
          })),
          requestId,
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Handle other errors
    console.error(`[${requestId}] API Error (${duration}ms):`, error);
    return new Response(
      JSON.stringify({
        error: "An error occurred while processing your request",
        message: error instanceof Error ? error.message : "Unknown error",
        requestId,
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "X-Request-ID": requestId,
        },
      }
    );
  }
}

export const runtime = "edge";
