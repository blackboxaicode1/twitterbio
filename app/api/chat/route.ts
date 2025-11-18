import Together from "together-ai";

if (!process.env.TOGETHER_API_KEY) {
  console.warn("Missing TOGETHER_API_KEY environment variable");
}

const together = new Together({
  apiKey: process.env.TOGETHER_API_KEY || "",
});

export async function POST(req: Request) {
  if (!process.env.TOGETHER_API_KEY) {
    return new Response(
      JSON.stringify({ error: "TOGETHER_API_KEY is not configured" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  const { message, history } = await req.json();

  const systemPrompt = `You are a helpful AI assistant for twitterbio.io, a Twitter bio generator app. 
Your role is to help users understand how to use the app and answer questions about generating Twitter bios.

Key features of the app:
- Users can input their job or favorite hobby
- They can select a vibe: Professional, Casual, or Funny
- The app generates 3 Twitter bio options using AI (Mixtral 8x7B or Llama 3.1 8B)
- Generated bios are under 300 characters
- Users can click on a generated bio to copy it to clipboard

Be friendly, concise, and helpful. If users ask about other topics, politely redirect them to questions about the Twitter bio generator.`;

  const messages = [
    { role: "system" as const, content: systemPrompt },
    ...history,
    { role: "user" as const, content: message },
  ];

  const runner = together.chat.completions.stream({
    model: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
    messages,
    temperature: 0.7,
    max_tokens: 300,
  });

  return new Response(runner.toReadableStream());
}

export const runtime = "edge";
