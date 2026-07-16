# Maple & Co. — Furniture Store AI Assistant

A production-ready furniture e-commerce site with a Telegram AI sales
assistant powered by Gemini. Customers describe what they want in plain
language ("cot under 25000", "modern sofa for living room", "dining table
for 6 people") and the bot searches the live catalog, recommends matching
products with photos, and collects contact details for interested
customers.

## Tech stack

Next.js 16 (App Router) and TypeScript (strict mode), Prisma ORM against
Neon PostgreSQL, Cloudinary for image storage, the Telegram Bot API via
webhook, and Google's Gemini API for natural-language understanding and
reply generation. Deployed on Vercel.

## Folder structure

```
app/
  api/
    telegram/        Telegram webhook (POST) — entry point for the bot
    furniture/        GET (list) / POST (create) catalog items
    furniture/[id]/    DELETE a catalog item
    upload/           POST an image to Cloudinary, returns the URL
    leads/            GET recent leads (optionally protected by a token)
  admin/              Admin dashboard (add/remove furniture, view leads)
  catalog/            Public catalog page with category filtering
lib/
  env.ts              Validates required environment variables (zod)
  prisma.ts           Prisma client singleton
  cloudinary.ts        Configured Cloudinary SDK instance
  gemini.ts           Gemini client/model factory
  telegram.ts          Low-level Telegram Bot API helpers (send message/photo)
services/
  furnitureService.ts  Catalog search/CRUD (Prisma queries)
  leadService.ts        Conversation state + lead persistence
  aiService.ts          Gemini intent extraction + reply generation (with
                         a regex-based fallback if Gemini is unavailable)
  telegramService.ts    Orchestrates a Telegram update end-to-end
types/
  furniture.ts          Shared domain types (intent, lead context, etc.)
  telegram.ts            Minimal Telegram Bot API types
prisma/
  schema.prisma          Furniture, Conversation, and Lead models
```

## How the assistant works

1. Telegram sends an update to `POST /api/telegram`. The route always
   replies `200 OK` immediately (Telegram retries on non-2xx responses) and
   processes the message via `telegramService.handleTelegramUpdate`.
2. `aiService.extractFurnitureIntent` sends the message to Gemini with a
   JSON-only prompt and parses out product type, budget range, preferences,
   people count, and overall intent (search / interested / greeting /
   thanks / other). If Gemini fails or returns malformed JSON, a
   regex-based fallback (`fallbackExtractIntent`) keeps the bot working.
3. `furnitureService.searchFurniture` queries Neon via Prisma, matching the
   product type against `name`/`category` and filtering by budget. If
   nothing matches within budget, it retries without the price filter so
   the customer still sees relevant options.
4. `aiService.generateRecommendationReply` asks Gemini to turn the results
   into a natural sentence mentioning each product's name, price, and
   delivery time (falling back to a simple templated list if Gemini is
   unavailable). Cloudinary image URLs are sent as photos via
   `sendTelegramPhoto`.
5. If the customer expresses interest (Gemini's "interested" intent, or a
   short affirmation like "yes"/"I'll take it"), the bot asks for their
   name, then phone number, tracking progress in the `Conversation` table,
   and saves the result to the `Lead` table once both are collected.

## Database models

`Furniture` (existing) — catalog items with name, category, price,
delivery days, and a Cloudinary image URL.

`Conversation` — one row per Telegram chat, tracking whether the bot is
just browsing with the customer or mid-way through collecting their name
and phone number (`BROWSING` / `AWAITING_NAME` / `AWAITING_PHONE`), plus a
small JSON `context` field (e.g. which product they were interested in).

`Lead` — a captured name + phone number + the product they were
interested in, timestamped.

## Setup

1. Copy `.env.example` to `.env` and fill in real values: a Neon
   `DATABASE_URL`, Cloudinary credentials, a Telegram bot token (from
   [@BotFather](https://t.me/BotFather)), and a Gemini API key.
2. Install dependencies: `npm install` (this also runs `prisma generate`
   via the `postinstall` script).
3. Apply the database schema: `npx prisma migrate deploy` (or
   `npx prisma migrate dev` while developing locally).
4. Run locally: `npm run dev`, then visit `/admin` to add a few furniture
   items so the bot has something to recommend.

## Connecting the Telegram webhook

After deploying to Vercel, point Telegram at your webhook URL (replace the
placeholders):

```bash
curl -X POST "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://<your-vercel-domain>/api/telegram", "secret_token": "<TELEGRAM_WEBHOOK_SECRET>"}'
```

Omit `secret_token` (and the `TELEGRAM_WEBHOOK_SECRET` env var) if you don't
want webhook signature verification. You can also call
`setTelegramWebhook` from `lib/telegram.ts` in a one-off script instead of
using `curl` directly.

## Deploying to Vercel

Set all variables from `.env.example` in the Vercel project's Environment
Variables settings, then deploy as usual. The `postinstall` script ensures
`prisma generate` runs automatically; run `npx prisma migrate deploy`
(locally, or as a one-off Vercel deployment command) whenever you add a new
migration.
