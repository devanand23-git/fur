"use client";

import { useEffect } from "react";
import { useSetChatProductInfo } from "@/app/_components/ChatProductContext";

interface RegisterChatProductProps {
  slug: string;
  name: string;
}

/**
 * Invisible helper rendered on the product page. Tells the globally-mounted
 * ChatBot which product is currently on screen so it can answer questions
 * about it without the customer restating the product. Clears itself on
 * unmount (i.e. when the customer navigates away).
 */
export default function RegisterChatProduct({ slug, name }: RegisterChatProductProps) {
  const setProductInfo = useSetChatProductInfo();

  useEffect(() => {
    setProductInfo({ slug, name });
    return () => setProductInfo({});
  }, [slug, name, setProductInfo]);

  return null;
}
