-- ============================================================================
-- Migrates the flat `Furniture` catalog into a proper Product -> Variant
-- model, and removes the Telegram-only `Conversation` table/enum now that
-- the Telegram bot integration has been retired in favor of the website
-- chatbot only. `Lead` is untouched.
--
-- Data safety: every existing Furniture row is copied into a new Product
-- row, and a single default Variant is created from its old `imageUrl` so
-- no product or image is lost. Admins can add real colour variants
-- afterwards from the dashboard.
-- ============================================================================

-- CreateTable: Product
CREATE TABLE "Product" (
    "id"           SERIAL NOT NULL,
    "slug"         TEXT NOT NULL,
    "name"         TEXT NOT NULL,
    "category"     TEXT NOT NULL,
    "description"  TEXT,
    "price"        INTEGER NOT NULL,
    "dimensions"   TEXT,
    "materials"    TEXT,
    "imageUrl"     TEXT NOT NULL,
    "deliveryDays" INTEGER,
    "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"    TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Variant
CREATE TABLE "Variant" (
    "id"         SERIAL NOT NULL,
    "productId"  INTEGER NOT NULL,
    "colorName"  TEXT NOT NULL,
    "colorCode"  TEXT,
    "imageUrl"   TEXT NOT NULL,
    "fabricType" TEXT,
    "woodFinish" TEXT,
    "inStock"    BOOLEAN NOT NULL DEFAULT true,
    "createdAt"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Variant_pkey" PRIMARY KEY ("id")
);

-- Backfill: copy every Furniture row into Product.
-- Slug is derived from the name with the old id appended, guaranteeing
-- uniqueness without needing app-level collision logic during migration.
INSERT INTO "Product" ("id", "slug", "name", "category", "price", "imageUrl", "deliveryDays", "createdAt", "updatedAt")
SELECT
    "id",
    lower(regexp_replace(trim(both '-' FROM regexp_replace(trim("name"), '[^a-zA-Z0-9]+', '-', 'g')), '-+$', '')) || '-' || "id"::text,
    "name",
    "category",
    "price",
    "imageUrl",
    "deliveryDays",
    "createdAt",
    "createdAt"
FROM "Furniture";

-- Keep the Product id sequence ahead of the copied ids so new inserts don't collide.
SELECT setval(pg_get_serial_sequence('"Product"', 'id'), COALESCE((SELECT MAX("id") FROM "Product"), 0) + 1, false);

-- Backfill: give every migrated Product a single default Variant using its
-- original image, so the product page always has at least one colour.
INSERT INTO "Variant" ("productId", "colorName", "imageUrl", "inStock", "createdAt")
SELECT "id", 'Default', "imageUrl", true, "createdAt"
FROM "Product";

-- Drop the now-superseded flat table.
DROP TABLE "Furniture";

-- Drop the Telegram-only Conversation table and its enum (Telegram
-- integration removed; the web chatbot uses in-memory client-side state
-- instead of a DB-backed conversation machine).
DROP TABLE "Conversation";
DROP TYPE "ConversationState";

-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
CREATE INDEX "Product_category_idx" ON "Product"("category");
CREATE INDEX "Product_price_idx" ON "Product"("price");
CREATE INDEX "Variant_productId_idx" ON "Variant"("productId");

-- AddForeignKey
ALTER TABLE "Variant" ADD CONSTRAINT "Variant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
