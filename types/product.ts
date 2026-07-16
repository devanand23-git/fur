/** The kind of conversational turn the customer is making. */
export type CustomerIntentType =
  | "search"
  | "interested"
  | "greeting"
  | "thanks"
  | "other";

/**
 * Structured intent extracted from a customer's free-text message by
 * Groq (with a regex-based fallback if the AI call fails).
 */
export interface FurnitureIntent {
  /** e.g. "sofa", "cot", "dining table" */
  productType: string | null;
  /** Minimum budget in INR, if mentioned */
  minBudget: number | null;
  /** Maximum budget in INR, if mentioned */
  maxBudget: number | null;
  /** Free-form style/room/material preferences, e.g. ["modern", "for living room"] */
  preferences: string[];
  /** Number of people the item should accommodate, e.g. "dining table for 6" */
  peopleCount: number | null;
  /** Overall classification of the message */
  intent: CustomerIntentType;
}

/** Shape of the data required to create a new product. */
export interface CreateProductInput {
  name: string;
  category: string;
  description?: string | null;
  price: number;
  dimensions?: string | null;
  materials?: string | null;
  imageUrl: string;
  deliveryDays?: number | null;
}

/** Shape of the data required to add a colour/fabric/finish variant to a product. */
export interface CreateVariantInput {
  colorName: string;
  colorCode?: string | null;
  imageUrl: string;
  fabricType?: string | null;
  woodFinish?: string | null;
  inStock?: boolean;
}
