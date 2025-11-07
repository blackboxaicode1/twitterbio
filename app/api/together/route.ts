import Together from "together-ai";
import { cookies } from "next/headers";
import {
  hasEnoughCredits,
  deductCredits,
  CREDIT_COST_PER_GENERATION,
} from "@/lib/credits";

const together = new Together();

if (!process.env.TOGETHER_API_KEY) throw new Error("Missing Together env var");

export async function POST(req: Request) {
  try {
    const { prompt, model } = await req.json();

    // Get user ID from cookie
    const cookieStore = cookies();
    const userId = cookieStore.get("userId")?.value || "anonymous";

    // Check if user has enough credits
    if (!hasEnoughCredits(userId, CREDIT_COST_PER_GENERATION)) {
      return new Response(
        JSON.stringify({
          error: "Insufficient credits",
          message: `You need ${CREDIT_COST_PER_GENERATION} credit(s) to generate a bio.`,
        }),
        {
          status: 402, // Payment Required
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Deduct credits before generation
    const deductResult = deductCredits(
      userId,
      CREDIT_COST_PER_GENERATION,
      "Bio generation"
    );

    if (!deductResult.success) {
      return new Response(
        JSON.stringify({
          error: "Failed to deduct credits",
          message: deductResult.message,
        }),
        {
          status: 402,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Generate bio
    const runner = together.chat.completions.stream({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 200,
    });

    return new Response(runner.toReadableStream());
  } catch (error) {
    console.error("Error in together API:", error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        message: "Failed to generate bio",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}

export const runtime = "edge";
