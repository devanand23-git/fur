import type { Lead } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/** Persists a completed lead (name + phone) captured via the website chatbot. */
export async function createLead(input: {
  chatId: string;
  name: string;
  phone: string;
  interest?: string | null;
}): Promise<Lead> {
  return prisma.lead.create({
    data: {
      chatId: input.chatId,
      name: input.name,
      phone: input.phone,
      interest: input.interest ?? null,
    },
  });
}

/** Returns the most recently captured leads, newest first. Used by the admin panel. */
export async function getRecentLeads(limit = 50): Promise<Lead[]> {
  return prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
