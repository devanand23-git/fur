-- CreateEnum
CREATE TYPE "ConversationState" AS ENUM ('BROWSING', 'AWAITING_NAME', 'AWAITING_PHONE');

-- AlterTable: add helpful indexes to the existing Furniture table
CREATE INDEX IF NOT EXISTS "Furniture_category_idx" ON "Furniture"("category");
CREATE INDEX IF NOT EXISTS "Furniture_price_idx" ON "Furniture"("price");

-- CreateTable
CREATE TABLE "Conversation" (
    "id" SERIAL NOT NULL,
    "chatId" TEXT NOT NULL,
    "state" "ConversationState" NOT NULL DEFAULT 'BROWSING',
    "context" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Conversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lead" (
    "id" SERIAL NOT NULL,
    "chatId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "interest" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Conversation_chatId_key" ON "Conversation"("chatId");

-- CreateIndex
CREATE INDEX "Conversation_chatId_idx" ON "Conversation"("chatId");

-- CreateIndex
CREATE INDEX "Lead_chatId_idx" ON "Lead"("chatId");

-- CreateIndex
CREATE INDEX "Lead_createdAt_idx" ON "Lead"("createdAt");
