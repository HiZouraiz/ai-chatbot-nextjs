import { streamText } from "ai";
import { getProvider, getModelConfig } from "@/lib/ai-providers";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "edge";

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "anonymous";
    const rateLimitResult = rateLimit(ip);

    if (!rateLimitResult.allowed) {
      return new Response(
        JSON.stringify({
          error: "Rate limit exceeded. Please try again later.",
        }),
        { status: 429, headers: { "Content-Type": "application/json" } }
      );
    }

    const { messages, model: modelId } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: "Messages array is required." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const modelConfig = getModelConfig(modelId);
    if (!modelConfig) {
      return new Response(
        JSON.stringify({ error: `Unsupported model: ${modelId}` }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const provider = getProvider(modelId);
    if (!provider) {
      return new Response(
        JSON.stringify({
          error: `API key not configured for provider: ${modelConfig.provider}`,
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const result = streamText({
      model: provider,
      messages: [
        {
          role: "system",
          content:
            "You are a helpful, knowledgeable, and friendly AI assistant. Provide clear, accurate, and well-structured responses. Use markdown formatting when helpful, including code blocks with language labels for any code snippets.",
        },
        ...messages,
      ],
      maxTokens: modelConfig.maxTokens,
      temperature: 0.7,
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response(
      JSON.stringify({ error: "An internal error occurred." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
