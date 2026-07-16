import { NextResponse } from "next/server";
import { deleteVariant } from "@/services/productService";

interface RouteParams {
  params: Promise<{ id: string; variantId: string }>;
}

/** Deletes a single variant by id. Used by the admin panel. */
export async function DELETE(
  _req: Request,
  { params }: RouteParams
): Promise<NextResponse> {
  const { variantId } = await params;
  const id = Number(variantId);

  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid variant id" }, { status: 400 });
  }

  try {
    await deleteVariant(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(`DELETE /api/products/variants/${variantId} failed:`, error);
    return NextResponse.json(
      { error: "Failed to delete variant" },
      { status: 500 }
    );
  }
}
