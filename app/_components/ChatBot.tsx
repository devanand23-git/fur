"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useChatProductInfo } from "./ChatProductContext";

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  deliveryDays: number;
  imageUrl: string;
}

type ChatState = "chatting" | "asking_name" | "asking_phone" | "lead_captured";

interface ConversationContext {
  interest?: string;
  name?: string;
}

interface Message {
  id: string;
  role: "user" | "bot";
  content: string;
  products?: Product[];
  whatsappLink?: string;
  timestamp: Date;
}

export default function ChatBot() {
  // Set by RegisterChatProduct when a product page is on screen. Included
  // with every outgoing message so the bot already knows the product's
  // colours, materials, dimensions, and price without being told.
  const { slug: productSlug, name: productName } = useChatProductInfo();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "bot",
      content:
        "Hello! 👋 I'm JAI BOT, your furniture shopping assistant at JAI FURNITURES!\n\n" +
        "Tell me what you're looking for — sofas, beds, dining tables, wardrobes, anything! " +
        "You can mention your budget too and I'll find the best matches. 😊",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [chatState, setChatState] = useState<ChatState>("chatting");
  const [chatContext, setChatContext] = useState<ConversationContext>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Dynamic placeholder based on conversation state
  function getPlaceholder(): string {
    switch (chatState) {
      case "asking_name":
        return "Type your name...";
      case "asking_phone":
        return "Type your phone number...";
      default:
        return "Ask about furniture...";
    }
  }

  async function handleSend(overrideText?: string) {
    const text = (overrideText || input).trim();
    if (!text || isLoading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          state: chatState,
          context: chatContext,
          productSlug,
        }),
      });

      let botReply: string;
      let products: Product[] | undefined;
      let whatsappLink: string | undefined;

      if (res.ok) {
        const data = await res.json();
        botReply = data.reply || "Thanks for your message!";
        products = data.products?.length > 0 ? data.products : undefined;
        whatsappLink = data.whatsappLink;

        // Update conversation state
        if (data.state) setChatState(data.state);
        if (data.context) setChatContext(data.context);

        // If lead was captured, reset to chatting after this message
        if (data.state === "lead_captured") {
          setTimeout(() => setChatState("chatting"), 100);
        }
      } else {
        botReply =
          "I'm having trouble connecting right now. Please try again or reach us on WhatsApp!";
      }

      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        role: "bot",
        content: botReply,
        products,
        whatsappLink,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      const errorMsg: Message = {
        id: `bot-err-${Date.now()}`,
        role: "bot",
        content:
          "Oops! Couldn't reach the server. Please try again in a moment. 🙏",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  const quickPrompts = [
    "Sofas under ₹30,000",
    "Dining tables for 6",
    "Bedroom furniture",
  ];

  return (
    <>
      {/* ─── CHAT PANEL ─── */}
      <div
        style={{
          position: "fixed",
          bottom: isOpen ? "100px" : "-700px",
          right: "24px",
          width: "min(420px, calc(100vw - 48px))",
          height: "580px",
          zIndex: 9998,
          display: "flex",
          flexDirection: "column",
          borderRadius: "1.25rem",
          overflow: "hidden",
          border: "1px solid rgba(201, 162, 75, 0.2)",
          boxShadow:
            "0 25px 80px rgba(0,0,0,0.5), 0 0 40px rgba(201, 162, 75, 0.08)",
          transition:
            "bottom 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease",
          opacity: isOpen ? 1 : 0,
          background: "#0d0b09",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "1rem 1.25rem",
            background: "linear-gradient(135deg, #1a1613, #231e1a)",
            borderBottom: "1px solid rgba(201, 162, 75, 0.15)",
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              background: "#4ade80",
              boxShadow: "0 0 8px rgba(74, 222, 128, 0.5)",
              animation: "pulse-glow-green 2s ease-in-out infinite",
            }}
          />
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontFamily: "var(--font-display), serif",
                fontWeight: 600,
                fontSize: "0.95rem",
                color: "#f5ebe0",
              }}
            >
              JAI BOT
            </div>
            <div
              style={{
                fontSize: "0.7rem",
                color: "#a89888",
                marginTop: "1px",
              }}
            >
              AI Shopping Assistant • Online
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            aria-label="Close chat"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "none",
              borderRadius: "8px",
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "#a89888",
              fontSize: "1.1rem",
              transition: "background 0.2s, color 0.2s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background =
                "rgba(255,255,255,0.12)";
              (e.currentTarget as HTMLButtonElement).style.color = "#f5ebe0";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background =
                "rgba(255,255,255,0.06)";
              (e.currentTarget as HTMLButtonElement).style.color = "#a89888";
            }}
          >
            ✕
          </button>
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "1rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
            background: "linear-gradient(180deg, #0d0b09 0%, #111 100%)",
          }}
        >
          {/* Product-page awareness banner */}
          {productName && (
            <div
              style={{
                alignSelf: "center",
                fontSize: "0.7rem",
                color: "#c9a24b",
                background: "rgba(201, 162, 75, 0.1)",
                border: "1px solid rgba(201, 162, 75, 0.2)",
                borderRadius: "9999px",
                padding: "0.3rem 0.85rem",
              }}
            >
              👁️ Viewing: {productName}
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems:
                  msg.role === "user" ? "flex-end" : "flex-start",
                gap: "0.5rem",
                animation: "fade-in-up 0.3s ease-out forwards",
              }}
            >
              {/* Text bubble */}
              <div
                style={{
                  maxWidth: "85%",
                  padding: "0.75rem 1rem",
                  borderRadius:
                    msg.role === "user"
                      ? "1rem 1rem 0.25rem 1rem"
                      : "1rem 1rem 1rem 0.25rem",
                  fontSize: "0.88rem",
                  lineHeight: 1.55,
                  whiteSpace: "pre-line",
                  ...(msg.role === "user"
                    ? {
                        background:
                          "linear-gradient(135deg, #c9a24b, #d4a853)",
                        color: "#0d0b09",
                        fontWeight: 500,
                      }
                    : {
                        background: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        color: "#e8ddd0",
                      }),
                }}
              >
                {msg.content}
              </div>

              {/* WhatsApp CTA Button */}
              {msg.whatsappLink && (
                <a
                  href={msg.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    padding: "0.6rem 1.2rem",
                    borderRadius: "9999px",
                    background: "linear-gradient(135deg, #25D366, #128C7E)",
                    color: "#fff",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    textDecoration: "none",
                    transition: "all 0.3s ease",
                    boxShadow: "0 4px 16px rgba(37, 211, 102, 0.3)",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLAnchorElement).style.transform =
                      "translateY(-2px)";
                    (e.currentTarget as HTMLAnchorElement).style.boxShadow =
                      "0 6px 24px rgba(37, 211, 102, 0.4)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLAnchorElement).style.transform =
                      "translateY(0)";
                    (e.currentTarget as HTMLAnchorElement).style.boxShadow =
                      "0 4px 16px rgba(37, 211, 102, 0.3)";
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  Chat on WhatsApp
                </a>
              )}

              {/* Product cards with images */}
              {msg.products && msg.products.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    gap: "0.5rem",
                    overflowX: "auto",
                    maxWidth: "100%",
                    paddingBottom: "4px",
                  }}
                >
                  {msg.products.map((product) => (
                    <div
                      key={product.id}
                      style={{
                        minWidth: "180px",
                        maxWidth: "200px",
                        borderRadius: "0.85rem",
                        overflow: "hidden",
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(201, 162, 75, 0.15)",
                        flexShrink: 0,
                        transition:
                          "border-color 0.3s ease, transform 0.3s ease",
                        cursor: "default",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLDivElement).style.borderColor =
                          "rgba(201, 162, 75, 0.4)";
                        (e.currentTarget as HTMLDivElement).style.transform =
                          "translateY(-2px)";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLDivElement).style.borderColor =
                          "rgba(201, 162, 75, 0.15)";
                        (e.currentTarget as HTMLDivElement).style.transform =
                          "translateY(0)";
                      }}
                    >
                      {/* Product image */}
                      <div
                        style={{
                          width: "100%",
                          height: "120px",
                          position: "relative",
                          overflow: "hidden",
                          background: "rgba(255,255,255,0.02)",
                        }}
                      >
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            transition: "transform 0.4s ease",
                          }}
                          onMouseEnter={(e) => {
                            (
                              e.currentTarget as HTMLImageElement
                            ).style.transform = "scale(1.08)";
                          }}
                          onMouseLeave={(e) => {
                            (
                              e.currentTarget as HTMLImageElement
                            ).style.transform = "scale(1)";
                          }}
                        />
                      </div>

                      {/* Product info */}
                      <div style={{ padding: "0.6rem 0.75rem" }}>
                        <div
                          style={{
                            fontSize: "0.6rem",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: "0.08em",
                            color: "#c9a24b",
                            marginBottom: "0.2rem",
                          }}
                        >
                          {product.category}
                        </div>
                        <div
                          style={{
                            fontSize: "0.82rem",
                            fontWeight: 600,
                            color: "#f5ebe0",
                            marginBottom: "0.35rem",
                            lineHeight: 1.3,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                          }}
                        >
                          {product.name}
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "0.25rem",
                          }}
                        >
                          <span
                            style={{
                              fontSize: "0.88rem",
                              fontWeight: 700,
                              color: "#c9a24b",
                            }}
                          >
                            ₹{product.price.toLocaleString("en-IN")}
                          </span>
                          <span
                            style={{
                              fontSize: "0.6rem",
                              color: "#a89888",
                            }}
                          >
                            {product.deliveryDays}d 🚚
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Typing indicator */}
          {isLoading && (
            <div style={{ display: "flex", justifyContent: "flex-start" }}>
              <div
                style={{
                  padding: "0.75rem 1.25rem",
                  borderRadius: "1rem 1rem 1rem 0.25rem",
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  display: "flex",
                  gap: "4px",
                  alignItems: "center",
                }}
              >
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      background: "#c9a24b",
                      animation: `typing-dot 1.4s ease-in-out ${i * 0.2}s infinite`,
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Quick prompts */}
          {messages.length === 1 && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.4rem",
                marginTop: "0.25rem",
              }}
            >
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handleSend(prompt)}
                  style={{
                    background: "rgba(201, 162, 75, 0.08)",
                    border: "1px solid rgba(201, 162, 75, 0.2)",
                    borderRadius: "9999px",
                    padding: "0.4rem 0.85rem",
                    fontSize: "0.75rem",
                    color: "#c9a24b",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    fontWeight: 500,
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background =
                      "rgba(201, 162, 75, 0.18)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background =
                      "rgba(201, 162, 75, 0.08)";
                  }}
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div
          style={{
            padding: "0.75rem 1rem",
            borderTop: "1px solid rgba(255,255,255,0.06)",
            background: "#1a1613",
            display: "flex",
            gap: "0.5rem",
            alignItems: "center",
            flexShrink: 0,
          }}
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={getPlaceholder()}
            disabled={isLoading}
            style={{
              flex: 1,
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "0.75rem",
              padding: "0.7rem 1rem",
              fontSize: "0.88rem",
              color: "#f5ebe0",
              outline: "none",
              transition: "border-color 0.2s",
              fontFamily: "inherit",
            }}
            onFocus={(e) => {
              (e.currentTarget as HTMLInputElement).style.borderColor =
                "rgba(201, 162, 75, 0.4)";
            }}
            onBlur={(e) => {
              (e.currentTarget as HTMLInputElement).style.borderColor =
                "rgba(255,255,255,0.08)";
            }}
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            aria-label="Send message"
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "0.75rem",
              border: "none",
              background:
                input.trim() && !isLoading
                  ? "linear-gradient(135deg, #c9a24b, #d4a853)"
                  : "rgba(255,255,255,0.05)",
              color: input.trim() && !isLoading ? "#0d0b09" : "#6b5a4f",
              cursor: input.trim() && !isLoading ? "pointer" : "default",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.1rem",
              transition: "all 0.2s ease",
              flexShrink: 0,
            }}
          >
            ➤
          </button>
        </div>
      </div>

      {/* ─── FLOATING CHAT BUTTON ─── */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close chat" : "Open chat"}
        style={{
          position: "fixed",
          bottom: "24px",
          right: "24px",
          width: "60px",
          height: "60px",
          borderRadius: "50%",
          border: "none",
          background: "linear-gradient(135deg, #c9a24b, #d4a853)",
          color: "#0d0b09",
          fontSize: "1.5rem",
          cursor: "pointer",
          zIndex: 9999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow:
            "0 8px 32px rgba(201, 162, 75, 0.35), 0 0 0 0 rgba(201, 162, 75, 0.3)",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          animation: isOpen ? "none" : "pulse-glow 3s ease-in-out infinite",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.1)";
          (e.currentTarget as HTMLButtonElement).style.boxShadow =
            "0 12px 40px rgba(201, 162, 75, 0.5), 0 0 20px rgba(201, 162, 75, 0.2)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
          (e.currentTarget as HTMLButtonElement).style.boxShadow =
            "0 8px 32px rgba(201, 162, 75, 0.35), 0 0 0 0 rgba(201, 162, 75, 0.3)";
        }}
      >
        {isOpen ? "✕" : "💬"}
      </button>

      {/* Inline keyframe styles */}
      <style jsx global>{`
        @keyframes pulse-glow-green {
          0%,
          100% {
            box-shadow: 0 0 4px rgba(74, 222, 128, 0.4);
          }
          50% {
            box-shadow: 0 0 12px rgba(74, 222, 128, 0.7);
          }
        }
        @keyframes typing-dot {
          0%,
          60%,
          100% {
            opacity: 0.3;
            transform: translateY(0);
          }
          30% {
            opacity: 1;
            transform: translateY(-4px);
          }
        }
      `}</style>
    </>
  );
}
