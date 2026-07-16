import { NextRequest, NextResponse } from "next/server";
import {
  extractFurnitureIntent,
  generateRecommendationReply,
  detectsLeadInterest,
  type CurrentProductContext,
} from "@/services/aiService";
import { searchProducts, getProductBySlug } from "@/services/productService";
import { createLead } from "@/services/leadService";

/**
 * Conversation states for the website chatbot lead-collection flow.
 *
 * chatting       → Normal browsing / recommendation mode
 * asking_name    → JAI BOT asked for the customer's name
 * asking_phone   → JAI BOT asked for the customer's phone number
 * lead_captured  → Lead was successfully saved
 */
type ChatState = "chatting" | "asking_name" | "asking_phone" | "lead_captured";

interface ChatRequest {
  message: string;
  state?: ChatState;
  context?: {
    interest?: string;
    name?: string;
    lastProducts?: Array<{ name: string }>;
  };
  /**
   * Slug of the product the customer is currently viewing, if the chat
   * widget is mounted on a product page. Lets the bot answer questions
   * about "this" product without the customer restating it.
   */
  productSlug?: string;
}

interface ChatResponse {
  reply: string;
  products?: Array<{
    id: number;
    name: string;
    category: string;
    price: number;
    deliveryDays: number | null;
    imageUrl: string;
  }>;
  state: ChatState;
  context: {
    interest?: string;
    name?: string;
  };
  whatsappLink?: string;
}

const PHONE_REGEX = /^[+]?[\d\s-]{7,15}$/;
const OWNER_WHATSAPP = process.env.OWNER_WHATSAPP || "+919677242021";
const STORE_ADDRESS = "New No.31, Old No.17, Royapettah High Road, Chennai 600014";

/**
 * POST /api/chat
 *
 * Stateful chatbot endpoint for JAI BOT. Handles:
 * - Product browsing and recommendations
 * - Product-page-aware answers (colours, materials, dimensions, price)
 * - Lead collection (name → phone)
 * - WhatsApp notification to store owner
 */
export async function POST(req: NextRequest) {
  try {
    const body: ChatRequest = await req.json();
    const message = body?.message?.trim();

    if (!message) {
      return NextResponse.json<ChatResponse>({
        reply: "Please type a message and I'll help you find the perfect furniture! 😊",
        state: "chatting",
        context: {},
      });
    }

    const currentState: ChatState = body.state || "chatting";
    const context = body.context || {};

    // ─── STATE: ASKING_NAME ───
    if (currentState === "asking_name") {
      return handleNameStep(message, context);
    }

    // ─── STATE: ASKING_PHONE ───
    if (currentState === "asking_phone") {
      return handlePhoneStep(message, context);
    }

    // ─── STATE: CHATTING (default) ───
    return handleChatting(message, context, body.productSlug);
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json<ChatResponse>({
      reply:
        "I'm sorry, I ran into an issue. Please try again or visit our store at " +
        STORE_ADDRESS + "! 🙏",
      state: "chatting",
      context: {},
    });
  }
}

/**
 * Normal browsing mode: extract intent, search DB, generate recommendation.
 * If the customer shows interest, transition to lead collection.
 */
async function handleChatting(
  message: string,
  context: ChatRequest["context"],
  productSlug?: string
): Promise<NextResponse<ChatResponse>> {
  // If the chatbot is mounted on a product page, load that product so the
  // bot already "knows" it without the customer describing it.
  const currentProduct = await buildCurrentProductContext(productSlug);

  const intent = await extractFurnitureIntent(message);

  // ── Greeting ──
  if (intent.intent === "greeting") {
    const productHint = currentProduct
      ? `\n\nI can see you're looking at the ${currentProduct.name} — feel free to ask me about its colours, materials, dimensions, or price!`
      : "";
    return NextResponse.json<ChatResponse>({
      reply:
        "Hello! 👋 I'm JAI BOT, your furniture shopping assistant at JAI FURNITURES!\n\n" +
        "Tell me what you're looking for — sofas, beds, dining tables, wardrobes, anything! " +
        "You can mention your budget too, like \"sofa under 30000\" and I'll find the best matches. 😊" +
        productHint,
      state: "chatting",
      context: context || {},
    });
  }

  // ── Thanks ──
  if (intent.intent === "thanks") {
    return NextResponse.json<ChatResponse>({
      reply:
        "You're most welcome! 😊 It was my pleasure helping you. " +
        "If you need anything else, I'm always here. Have a wonderful day! ✨",
      state: "chatting",
      context: context || {},
    });
  }

  // ── Interest detected (wants to buy / contact) ──
  if (intent.intent === "interested") {
    const interest =
      context?.interest || currentProduct?.name || intent.productType || "General enquiry";
    return NextResponse.json<ChatResponse>({
      reply:
        "That's wonderful! I'm so glad you found something you like! 🎉\n\n" +
        "I'd love to connect you with our team so they can assist you further. " +
        "Could you please share your **name**?",
      state: "asking_name",
      context: { interest },
    });
  }

  // ── Search / product-page question: find products and recommend ──
  const products = await searchProducts(intent);
  const reply = await generateRecommendationReply({ intent, products, currentProduct });

  const productCards = products.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    deliveryDays: p.deliveryDays,
    imageUrl: p.imageUrl,
  }));

  // Check if the user's message also contains interest signals
  const showsInterest = detectsLeadInterest(message, intent);

  if (showsInterest && (products.length > 0 || currentProduct)) {
    const interest = currentProduct?.name ?? products[0]?.name ?? intent.productType ?? "General enquiry";
    return NextResponse.json<ChatResponse>({
      reply:
        reply +
        "\n\n🎉 You seem interested! I'd love to connect you with our team. Could you please share your **name**?",
      products: productCards,
      state: "asking_name",
      context: { interest },
    });
  }

  return NextResponse.json<ChatResponse>({
    reply,
    products: productCards,
    state: "chatting",
    context: {
      interest: currentProduct?.name ?? products[0]?.name ?? intent.productType ?? context?.interest,
    },
  });
}

/** Loads the product a customer is currently viewing, if any, for chatbot context. */
async function buildCurrentProductContext(
  productSlug?: string
): Promise<CurrentProductContext | undefined> {
  if (!productSlug) return undefined;

  const product = await getProductBySlug(productSlug);
  if (!product) return undefined;

  return {
    name: product.name,
    category: product.category,
    price: product.price,
    description: product.description,
    dimensions: product.dimensions,
    materials: product.materials,
    colours: product.variants.map((v) => v.colorName),
  };
}

/**
 * Lead step 1: Validate and store the customer's name, then ask for phone.
 */
async function handleNameStep(
  name: string,
  context: ChatRequest["context"]
): Promise<NextResponse<ChatResponse>> {
  const trimmed = name.trim();

  if (trimmed.length < 2 || trimmed.length > 100) {
    return NextResponse.json<ChatResponse>({
      reply:
        "I didn't quite catch that. Could you please share your full name? 😊",
      state: "asking_name",
      context: context || {},
    });
  }

  return NextResponse.json<ChatResponse>({
    reply:
      `Thank you, ${trimmed}! 😊\n\n` +
      "Now, could you please share your **phone number** so our team can reach out to you? " +
      "We promise to only use it to help you with your furniture needs! 🤝",
    state: "asking_phone",
    context: { ...context, name: trimmed },
  });
}

/**
 * Lead step 2: Validate phone, save lead to DB, generate WhatsApp notification link.
 */
async function handlePhoneStep(
  phone: string,
  context: ChatRequest["context"]
): Promise<NextResponse<ChatResponse>> {
  const trimmed = phone.trim();

  if (!PHONE_REGEX.test(trimmed)) {
    return NextResponse.json<ChatResponse>({
      reply:
        "That doesn't seem like a valid phone number. Could you please share it again? " +
        "Just digits are fine, like 9876543210 📱",
      state: "asking_phone",
      context: context || {},
    });
  }

  const customerName = context?.name || "Customer";
  const interest = context?.interest || "General enquiry";

  // Save lead to database
  try {
    await createLead({
      chatId: `web-${Date.now()}`,
      name: customerName,
      phone: trimmed,
      interest,
    });
  } catch (err) {
    console.error("Failed to save lead:", err);
  }

  // Generate WhatsApp link for the owner with lead details
  const whatsappMessage = encodeURIComponent(
    `🪑 New Lead from JAI BOT (Website)\n\n` +
    `👤 Name: ${customerName}\n` +
    `📱 Phone: ${trimmed}\n` +
    `🛋️ Interest: ${interest}\n\n` +
    `Please follow up with this customer!`
  );
  const whatsappLink = `https://wa.me/${OWNER_WHATSAPP.replace(/[^0-9]/g, "")}?text=${whatsappMessage}`;

  // Generate a customer WhatsApp link to contact the store
  const customerWhatsappMsg = encodeURIComponent(
    `Hi! I'm ${customerName}, I'm interested in ${interest} from JAI FURNITURES.`
  );
  const customerWhatsappLink = `https://wa.me/${OWNER_WHATSAPP.replace(/[^0-9]/g, "")}?text=${customerWhatsappMsg}`;

  return NextResponse.json<ChatResponse>({
    reply:
      `Perfect, ${customerName}! 🎉\n\n` +
      `We've saved your details and our team will contact you shortly at ${trimmed}.\n\n` +
      `📍 You can also visit us at:\n${STORE_ADDRESS}\n\n` +
      `💬 Or chat with us directly on WhatsApp for quicker assistance!\n\n` +
      `Thank you for choosing JAI FURNITURES! Is there anything else I can help you with? 😊`,
    state: "lead_captured",
    context: {},
    whatsappLink: customerWhatsappLink,
  });
}
