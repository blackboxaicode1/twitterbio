import Together from "together-ai";
import { validateApiRequest } from "@/lib/utils/validation";

const together = new Together();

if (!process.env.TOGETHER_API_KEY) throw new Error("Missing Together env var");

export async function POST(req: Request) {
  try {
    // Parse request body
    const body = await req.json();

    // Validate request payload
    const validation = validateApiRequest(body);

    if (!validation.isValid) {
      return new Response(
        JSON.stringify({
          error: validation.error || "Invalid request",
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
    }

    const { prompt, model } = validation.data!;

    // Create streaming response
    const runner = together.chat.completions.stream({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 200,
    });

    return new Response(runner.toReadableStream());
  } catch (error) {
    console.error("API Error:", error);

    // Handle JSON parsing errors
    if (error instanceof SyntaxError) {
      return new Response(
        JSON.stringify({
          error: "Invalid JSON in request body",
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
    }

    // Handle other errors
    return new Response(
      JSON.stringify({
        error: "Internal server error",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }
}

export const runtime = "edge";
