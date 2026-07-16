import Groq from "groq-sdk";
import { env } from "./env";

const DEFAULT_MODEL = "llama-3.3-70b-versatile";

let client: Groq | null = null;

/**
 * Returns a cached Groq client instance.
 *
 * Throws a descriptive error if `GROQ_API_KEY` is not configured so the
 * caller can handle it gracefully (e.g. fall back to a non-AI response)
 * instead of crashing.
 */
function getGroqClient(): Groq {
  const apiKey = env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured");
  }

  if (!client) {
    client = new Groq({ apiKey });
  }

  return client;
}

export interface GroqCompletionOptions {
  /** Sampling temperature, 0-1. */
  temperature?: number;
  /** Ask Groq to return a raw JSON object instead of free-form text. */
  jsonMode?: boolean;
}

/**
 * Sends a single-turn prompt to Groq's chat-completions endpoint and
 * returns the assistant's text reply.
 *
 * Mirrors the shape of the previous Gemini-based helper
 * helper so call sites only needed minimal changes.
 */
export async function generateGroqCompletion(
  prompt: string,
  options: GroqCompletionOptions = {}
): Promise<string> {
  const groq = getGroqClient();
  const modelName = env.GROQ_MODEL || DEFAULT_MODEL;

  const completion = await groq.chat.completions.create({
    model: modelName,
    temperature: options.temperature ?? 0.6,
    messages: [{ role: "user", content: prompt }],
    ...(options.jsonMode ? { response_format: { type: "json_object" as const } } : {}),
  });

  return completion.choices[0]?.message?.content?.trim() ?? "";
}
