import { Prisma, type Product, type Variant } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { CreateProductInput, CreateVariantInput, FurnitureIntent } from "@/types/product";

const DEFAULT_SEARCH_LIMIT = 5;

export type ProductWithVariants = Product & { variants: Variant[] };

/**
 * Searches the product catalog using the structured intent extracted from
 * a customer's message.
 *
 * Strategy:
 *  1. Match `productType` against both `name` and `category` (case
 *     insensitive contains), combined with the budget range.
 *  2. If that returns nothing and a budget was specified, retry without the
 *     budget so the customer at least sees what's available in that
 *     category.
 *  3. If a productType was given but still nothing matches, return an empty
 *     array - the caller is responsible for telling the user nothing was
 *     found.
 *  4. If no productType was given at all (generic browsing message), return
 *     a small "featured" set ordered by newest first.
 */
export async function searchProducts(
  intent: FurnitureIntent,
  limit: number = DEFAULT_SEARCH_LIMIT
): Promise<Product[]> {
  const priceFilter: Prisma.IntFilter = {};
  if (intent.minBudget !== null) priceFilter.gte = intent.minBudget;
  if (intent.maxBudget !== null) priceFilter.lte = intent.maxBudget;
  const hasPriceFilter = Object.keys(priceFilter).length > 0;

  const productTypeFilter: Prisma.ProductWhereInput | null = intent.productType
    ? {
        OR: [
          { name: { contains: intent.productType, mode: "insensitive" } },
          { category: { contains: intent.productType, mode: "insensitive" } },
        ],
      }
    : null;

  // No specific product mentioned -> show a small featured set.
  if (!productTypeFilter) {
    return prisma.product.findMany({
      where: hasPriceFilter ? { price: priceFilter } : undefined,
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  const where: Prisma.ProductWhereInput = hasPriceFilter
    ? { AND: [productTypeFilter, { price: priceFilter }] }
    : productTypeFilter;

  const results = await prisma.product.findMany({
    where,
    orderBy: { price: "asc" },
    take: limit,
  });

  if (results.length > 0 || !hasPriceFilter) {
    return results;
  }

  // Nothing matched within budget - relax the price constraint so we can at
  // least show what's available for that product type.
  return prisma.product.findMany({
    where: productTypeFilter,
    orderBy: { price: "asc" },
    take: limit,
  });
}

/** Returns every product, newest first. Used by the catalog page. */
export async function getAllProducts(): Promise<ProductWithVariants[]> {
  return prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { variants: true },
  });
}

/** Returns a single product with its variants by SEO slug, or null if not found. */
export async function getProductBySlug(
  slug: string
): Promise<ProductWithVariants | null> {
  return prisma.product.findUnique({
    where: { slug },
    include: { variants: { orderBy: { createdAt: "asc" } } },
  });
}

/** Returns a single product with its variants by id. Used by admin actions (e.g. QR/link). */
export async function getProductById(
  id: number
): Promise<ProductWithVariants | null> {
  return prisma.product.findUnique({
    where: { id },
    include: { variants: { orderBy: { createdAt: "asc" } } },
  });
}

/** Returns the distinct list of categories currently in the catalog. */
export async function getCategories(): Promise<string[]> {
  const rows = await prisma.product.findMany({
    distinct: ["category"],
    select: { category: true },
    orderBy: { category: "asc" },
  });

  return rows.map((row) => row.category);
}

/** Converts a product name into a URL-safe slug, e.g. "Oxford Sofa" -> "oxford-sofa". */
export function slugify(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Generates a unique slug for a new product by appending `-2`, `-3`, etc.
 * if the base slug is already taken.
 */
async function generateUniqueSlug(name: string): Promise<string> {
  const base = slugify(name) || "product";
  let candidate = base;
  let suffix = 2;

  while (await prisma.product.findUnique({ where: { slug: candidate } })) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}

/**
 * Creates a new product (without variants - variants are added afterwards
 * via `addVariant`, matching the admin's "create product, then add colours"
 * workflow).
 */
export async function createProduct(
  input: CreateProductInput
): Promise<Product> {
  const slug = await generateUniqueSlug(input.name);

  return prisma.product.create({
    data: {
      slug,
      name: input.name,
      category: input.category,
      description: input.description ?? null,
      price: input.price,
      dimensions: input.dimensions ?? null,
      materials: input.materials ?? null,
      imageUrl: input.imageUrl,
      deliveryDays: input.deliveryDays ?? null,
    },
  });
}

/** Deletes a product (and its variants, via cascade) by id. */
export async function deleteProduct(id: number): Promise<void> {
  await prisma.product.delete({ where: { id } });
}

/** Adds a colour/fabric/finish variant to an existing product. */
export async function addVariant(
  productId: number,
  input: CreateVariantInput
): Promise<Variant> {
  return prisma.variant.create({
    data: {
      productId,
      colorName: input.colorName,
      colorCode: input.colorCode ?? null,
      imageUrl: input.imageUrl,
      fabricType: input.fabricType ?? null,
      woodFinish: input.woodFinish ?? null,
      inStock: input.inStock ?? true,
    },
  });
}

/** Deletes a single variant by id. */
export async function deleteVariant(id: number): Promise<void> {
  await prisma.variant.delete({ where: { id } });
}
