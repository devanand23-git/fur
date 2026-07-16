import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { addVariant } from "@/services/productService";

interface RouteParams {
  params: Promise<{ id: string }>;
}

const createVariantSchema = z.object({
  colorName: z.string().trim().min(1, "Colour name is required"),
  colorCode: z.string().trim().optional(),
  imageUrl: z.string().trim().url("imageUrl must be a valid URL"),
  fabricType: z.string().trim().optional(),
  woodFinish: z.string().trim().optional(),
  inStock: z.boolean().optional(),
});

/** Adds a colour/fabric/finish variant to an existing product. */
export async function POST(
  req: NextRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  const { id } = await params;
  const productId = Number(id);

  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createVariantSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const variant = await addVariant(productId, parsed.data);
    return NextResponse.json({ variant }, { status: 201 });
  } catch (error) {
    console.error(`POST /api/products/${id}/variants failed:`, error);
    return NextResponse.json(
      { error: "Failed to save variant" },
      { status: 500 }
    );
  }
}
