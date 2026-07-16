import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createProduct, getAllProducts } from "@/services/productService";

const createProductSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  category: z.string().trim().min(1, "Category is required"),
  description: z.string().trim().optional(),
  price: z.coerce.number().int().positive("Price must be a positive number"),
  dimensions: z.string().trim().optional(),
  materials: z.string().trim().optional(),
  imageUrl: z.string().trim().url("imageUrl must be a valid URL"),
  deliveryDays: z.coerce.number().int().min(0).optional(),
});

/** Returns every product (with its variants) in the catalog, newest first. */
export async function GET(): Promise<NextResponse> {
  try {
    const products = await getAllProducts();
    return NextResponse.json({ products });
  } catch (error) {
    console.error("GET /api/products failed:", error);
    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 }
    );
  }
}

/**
 * Creates a new product. Variants are added afterwards via
 * POST /api/products/[id]/variants, matching the admin's
 * "create product, then add colours" workflow.
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const product = await createProduct(parsed.data);
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products failed:", error);
    return NextResponse.json(
      { error: "Failed to save product" },
      { status: 500 }
    );
  }
}
