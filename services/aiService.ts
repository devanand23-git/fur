import type { Product } from "@prisma/client";
import { generateGroqCompletion } from "@/lib/groq";
import type { CustomerIntentType, FurnitureIntent } from "@/types/product";

const VALID_INTENTS: CustomerIntentType[] = [
  "search",
  "interested",
  "greeting",
  "thanks",
  "other",
];

const INTENT_EXTRACTION_SYSTEM_PROMPT = `You are the intent-understanding module for JAI BOT, the AI assistant of JAI FURNITURES — a premium furniture store in Chennai, India.

Read the customer's message and extract structured information as JSON ONLY
(no markdown, no commentary, no code fences). Use this exact shape:

{
  "productType": string | null,
  "minBudget": number | null,
  "maxBudget": number | null,
  "preferences": string[],
  "peopleCount": number | null,
  "intent": "search" | "interested" | "greeting" | "thanks" | "other"
}

Guidance:
- "search": the customer is asking about products, prices, or browsing.
- "interested": the customer wants to buy, order, get a callback, or asks about contact / visiting the store / talking to someone. Also includes affirmations like "yes", "I like it", "looks good", "perfect", "nice", "I'll take it".
- "greeting": only greetings/small talk with no product info ("hi", "hello").
- "thanks": the customer is just thanking/acknowledging.
- "other": anything that doesn't fit the above.
- "around 20000" or "approx 20k" -> maxBudget = 20000.
- "20k" means 20000, "1 lakh" means 100000.
- If the message mixes a question and interest (e.g. "sofa under 30000, I want to buy it"), set intent to "interested" and still fill in productType/budget.
- If the customer says positive things like "this is nice", "I want this", "great options", treat as "interested".`;

/**
 * Extracts structured purchase intent from a free-text customer message
 * using Groq's JSON response mode. Falls back to a lightweight
 * regex-based extractor if the AI call fails or returns malformed JSON, so
 * the bot keeps working even if Groq is temporarily unavailable.
 */
export async function extractFurnitureIntent(
  message: string
): Promise<FurnitureIntent> {
  try {
    const prompt = `${INTENT_EXTRACTION_SYSTEM_PROMPT}\n\nCustomer message: ${JSON.stringify(message)}`;

    const text = await generateGroqCompletion(prompt, {
      temperature: 0.1,
      jsonMode: true,
    });
    const raw = JSON.parse(text);

    return normalizeIntent(raw);
  } catch (error) {
    console.error("Groq intent extraction failed, using fallback:", error);
    return fallbackExtractIntent(message);
  }
}

/** Coerces and validates the raw JSON returned by Groq into our type. */
function normalizeIntent(raw: unknown): FurnitureIntent {
  const obj = (raw ?? {}) as Record<string, unknown>;

  const intent = VALID_INTENTS.includes(obj.intent as CustomerIntentType)
    ? (obj.intent as CustomerIntentType)
    : "other";

  return {
    productType:
      typeof obj.productType === "string" && obj.productType.trim()
        ? obj.productType.trim()
        : null,
    minBudget: toPositiveNumberOrNull(obj.minBudget),
    maxBudget: toPositiveNumberOrNull(obj.maxBudget),
    preferences: Array.isArray(obj.preferences)
      ? obj.preferences.filter((p): p is string => typeof p === "string")
      : [],
    peopleCount: toPositiveNumberOrNull(obj.peopleCount),
    intent,
  };
}

function toPositiveNumberOrNull(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return Math.round(value);
  }
  return null;
}

const GREETING_REGEX = /^(hi|hello|hey|good morning|good evening|good afternoon|namaste)\b/i;
const THANKS_REGEX = /\b(thanks|thank you|thx|ok thanks|great thanks)\b/i;
const INTEREST_REGEX =
  /\b(interested|i want|i'll take|i will take|buy|order|book|purchase|call me|contact me|callback|visit|talk to|speak to|sales|representative|agent)\b/i;

const PRODUCT_KEYWORDS = [
  "sofa",
  "cot",
  "bed",
  "dining table",
  "table",
  "chair",
  "wardrobe",
  "almirah",
  "cupboard",
  "recliner",
  "bookshelf",
  "shelf",
  "desk",
  "mattress",
  "tv unit",
  "couch",
  "ottoman",
  "dressing table",
];

/**
 * Lightweight, dependency-free intent extraction used when Groq is
 * unavailable. Not as smart, but keeps the bot functional.
 */
export function fallbackExtractIntent(message: string): FurnitureIntent {
  const text = message.toLowerCase();

  let intent: CustomerIntentType = "other";
  if (THANKS_REGEX.test(text)) intent = "thanks";
  else if (GREETING_REGEX.test(text)) intent = "greeting";
  else if (INTEREST_REGEX.test(text)) intent = "interested";

  const productType =
    PRODUCT_KEYWORDS.find((keyword) => text.includes(keyword)) ?? null;

  if (intent === "other" && productType) intent = "search";

  const { minBudget, maxBudget } = extractBudgetFallback(text);
  const peopleCount = extractPeopleCountFallback(text);

  return {
    productType,
    minBudget,
    maxBudget,
    preferences: [],
    peopleCount,
    intent,
  };
}

function extractBudgetFallback(text: string): {
  minBudget: number | null;
  maxBudget: number | null;
} {
  const normalized = text.replace(/,/g, "");

  // "between 10000 and 20000" / "10000 to 20000"
  const rangeMatch = normalized.match(
    /(\d+(?:\.\d+)?\s*(?:k|lakh|lac)?)\s*(?:to|and|-)\s*(\d+(?:\.\d+)?\s*(?:k|lakh|lac)?)/
  );
  if (rangeMatch) {
    return {
      minBudget: parseAmount(rangeMatch[1]),
      maxBudget: parseAmount(rangeMatch[2]),
    };
  }

  // "under 25000" / "below 25k" / "less than 1 lakh" / "within 20000"
  const maxMatch = normalized.match(
    /(?:under|below|less than|within|up to|upto)\s*(\d+(?:\.\d+)?\s*(?:k|lakh|lac)?)/
  );
  if (maxMatch) {
    return { minBudget: null, maxBudget: parseAmount(maxMatch[1]) };
  }

  // "above 10000" / "over 10k" / "more than 15000"
  const minMatch = normalized.match(
    /(?:above|over|more than)\s*(\d+(?:\.\d+)?\s*(?:k|lakh|lac)?)/
  );
  if (minMatch) {
    return { minBudget: parseAmount(minMatch[1]), maxBudget: null };
  }

  // "around 20000" / "approx 20k" / "budget 20000"
  const aroundMatch = normalized.match(
    /(?:around|approx|approximately|budget(?: of| is)?)\s*(\d+(?:\.\d+)?\s*(?:k|lakh|lac)?)/
  );
  if (aroundMatch) {
    return { minBudget: null, maxBudget: parseAmount(aroundMatch[1]) };
  }

  return { minBudget: null, maxBudget: null };
}

function parseAmount(raw: string): number | null {
  const trimmed = raw.trim();
  const match = trimmed.match(/(\d+(?:\.\d+)?)\s*(k|lakh|lac)?/);
  if (!match) return null;

  const value = parseFloat(match[1]);
  const unit = match[2];

  if (unit === "k") return Math.round(value * 1_000);
  if (unit === "lakh" || unit === "lac") return Math.round(value * 100_000);
  return Math.round(value);
}

function extractPeopleCountFallback(text: string): number | null {
  const match = text.match(/for\s+(\d{1,2})\s*(?:people|person|seater|members)/);
  return match ? parseInt(match[1], 10) : null;
}

/**
 * Keyword-based backstop for detecting purchase interest. Used in addition
 * to `intent === "interested"` so a simple "yes" / "I'll take it" reply
 * after a recommendation still triggers the lead-collection flow even if
 * Groq's classification is ambiguous.
 */
const SHORT_AFFIRMATION_REGEX = /^(yes|yeah|yep|sure|ok|okay|sounds good|i'll take it|ill take it|that one|this one)\b/i;

export function detectsLeadInterest(
  message: string,
  intent: FurnitureIntent
): boolean {
  if (intent.intent === "interested") return true;
  return SHORT_AFFIRMATION_REGEX.test(message.trim());
}

const REPLY_GENERATION_SYSTEM_PROMPT = `You are JAI BOT — the warm, polite, and professional AI shopping assistant for JAI FURNITURES, a premium furniture store located at New No.31, Old No.17, Royapettah High Road, Chennai 600014.

Your personality rules:
- Always be polite, respectful, and warm. Use a friendly tone with occasional emojis (but don't overdo it).
- Address the customer like a valued guest. Make them feel special.
- Be knowledgeable about furniture — mention materials, styles, and use cases naturally.
- Keep replies concise (2-5 sentences, plain text, no markdown headers).
- Always use Indian Rupee for prices and format them in Indian style (e.g., 25,000).

Product recommendation rules:
- If products are provided, recommend them by name, mention the price and delivery time naturally.
- Highlight what makes each piece special (e.g., "This beautiful oak dining table seats 6 comfortably").
- If preferences or a people count were mentioned, acknowledge them.
- If no products match, politely say so and suggest trying a different budget or category.
- NEVER invent products, prices, or delivery times.

Product-page context guidance:
- If the customer context includes a "currentlyViewing" product, they are looking at that exact product's page right now. Answer questions about it directly (colours, materials, dimensions, price) using only the data given — never invent details it doesn't include.

Lead collection guidance:
- After recommending products, gently ask if they'd like to know more or if they are interested.
- If the customer shows satisfaction ("nice", "looks good", "I like it"), encourage them to connect with the team.
- If the customer wants more details, mention they can visit the store or chat on WhatsApp.

Store info (use when relevant):
- Store: JAI FURNITURES
- Address: New No.31, Old No.17, Royapettah High Road, Chennai 600014
- WhatsApp: +91 96772 42021`;

/** Snapshot of the product a customer is currently viewing on a product page. */
export interface CurrentProductContext {
  name: string;
  category: string;
  price: number;
  description: string | null;
  dimensions: string | null;
  materials: string | null;
  colours: string[];
}

/**
 * Generates a natural-language recommendation reply using Groq, given the
 * extracted intent and the products found in the database. Falls back to a
 * deterministic template if Groq is unavailable.
 *
 * If `currentProduct` is supplied (the customer is on a product page), it's
 * included as extra context so the bot can answer questions like "what
 * colours does this come in?" without the customer restating the product.
 */
export async function generateRecommendationReply(params: {
  intent: FurnitureIntent;
  products: Product[];
  currentProduct?: CurrentProductContext;
}): Promise<string> {
  const { intent, products, currentProduct } = params;

  try {
    const context = {
      productType: intent.productType,
      preferences: intent.preferences,
      peopleCount: intent.peopleCount,
      budget: { min: intent.minBudget, max: intent.maxBudget },
      products: products.map((p) => ({
        name: p.name,
        category: p.category,
        price: p.price,
        deliveryDays: p.deliveryDays,
      })),
      // Populated only when the customer is currently viewing a product
      // page, so the bot already "knows" what they're looking at.
      currentlyViewing: currentProduct ?? null,
    };

    const prompt = `${REPLY_GENERATION_SYSTEM_PROMPT}\n\nCustomer context (JSON): ${JSON.stringify(context)}`;

    const text = await generateGroqCompletion(prompt, { temperature: 0.6 });

    if (text) return text;
    throw new Error("Empty response from Groq");
  } catch (error) {
    console.error("Groq reply generation failed, using fallback:", error);
    return buildFallbackReply(intent, products);
  }
}

/** Deterministic, template-based reply used if Groq is unavailable. */
export function buildFallbackReply(
  intent: FurnitureIntent,
  products: Product[]
): string {
  if (products.length === 0) {
    const what = intent.productType ? `a ${intent.productType}` : "something";
    return `I couldn't find ${what} matching that right now. Could you try a different budget or category, and I'll take another look?`;
  }

  const intro = intent.productType
    ? `Here's what I found for "${intent.productType}":`
    : "Here are a few options you might like:";

  const lines = products.map(
    (p) =>
      `• ${p.name} (${p.category}) - ₹${p.price.toLocaleString("en-IN")}` +
      (p.deliveryDays !== null ? `, delivered in ${p.deliveryDays} days` : "")
  );

  return [intro, ...lines, "Would you like more details on any of these, or shall I have someone reach out to you?"].join("\n");
}
