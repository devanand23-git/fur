"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

interface ProductChatInfo {
  slug?: string;
  name?: string;
}

interface ChatProductContextValue {
  productInfo: ProductChatInfo;
  setProductInfo: (info: ProductChatInfo) => void;
}

const ChatProductContext = createContext<ChatProductContextValue | null>(null);

/**
 * Wraps the app so the single, globally-mounted ChatBot can be told which
 * product is currently on screen. Product pages call `useSetChatProduct`
 * to register themselves; the ChatBot reads the value via
 * `useChatProductInfo` and includes it in every message it sends.
 */
export function ChatProductProvider({ children }: { children: ReactNode }) {
  const [productInfo, setProductInfo] = useState<ProductChatInfo>({});

  return (
    <ChatProductContext.Provider value={{ productInfo, setProductInfo }}>
      {children}
    </ChatProductContext.Provider>
  );
}

function useChatProductContext(): ChatProductContextValue {
  const ctx = useContext(ChatProductContext);
  if (!ctx) {
    throw new Error("useChatProductContext must be used within a ChatProductProvider");
  }
  return ctx;
}

/** Used by ChatBot to read the currently-active product, if any. */
export function useChatProductInfo(): ProductChatInfo {
  return useChatProductContext().productInfo;
}

/** Used by ChatBot to read the setter (exposed separately to keep the hook below minimal). */
export function useSetChatProductInfo(): (info: ProductChatInfo) => void {
  return useChatProductContext().setProductInfo;
}
