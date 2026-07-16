import { NextResponse } from "next/server";
import { deleteProduct } from "@/services/productService";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/** Deletes a product (and its variants) by id. Used by the admin panel. */
export async function DELETE(
  _req: Request,
  { params }: RouteParams
): Promise<NextResponse> {
  const { id } = await params;
  const productId = Number(id);

  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
  }

  try {
    await deleteProduct(productId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(`DELETE /api/products/${id} failed:`, error);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
