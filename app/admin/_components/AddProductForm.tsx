"use client";

import { useState, type FormEvent } from "react";
import type { Product, Variant } from "@prisma/client";

type ProductWithVariants = Product & { variants: Variant[] };

interface AddProductFormProps {
  onCreated: (product: ProductWithVariants) => void;
}

interface ProductFormState {
  name: string;
  category: string;
  description: string;
  price: string;
  dimensions: string;
  materials: string;
  deliveryDays: string;
}

interface DraftVariant {
  key: string; // local-only id for React keys / removal before it's saved
  colorName: string;
  colorCode: string;
  fabricType: string;
  woodFinish: string;
  inStock: boolean;
  file: File | null;
}

const initialProductState: ProductFormState = {
  name: "",
  category: "",
  description: "",
  price: "",
  dimensions: "",
  materials: "",
  deliveryDays: "",
};

function newDraftVariant(): DraftVariant {
  return {
    key: crypto.randomUUID(),
    colorName: "",
    colorCode: "",
    fabricType: "",
    woodFinish: "",
    inStock: true,
    file: null,
  };
}

/** Uploads a single file to Cloudinary and returns its secure URL. */
async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/api/upload", { method: "POST", body: formData });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error ?? "Image upload failed");
  }

  return data.imageUrl as string;
}

export default function AddProductForm({ onCreated }: AddProductFormProps) {
  const [form, setForm] = useState<ProductFormState>(initialProductState);
  const [mainImageFile, setMainImageFile] = useState<File | null>(null);
  const [variants, setVariants] = useState<DraftVariant[]>([newDraftVariant()]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function updateField(field: keyof ProductFormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function updateVariant(key: string, patch: Partial<DraftVariant>) {
    setVariants((prev) => prev.map((v) => (v.key === key ? { ...v, ...patch } : v)));
  }

  function addVariantRow() {
    setVariants((prev) => [...prev, newDraftVariant()]);
  }

  function removeVariantRow(key: string) {
    setVariants((prev) => (prev.length > 1 ? prev.filter((v) => v.key !== key) : prev));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!mainImageFile) {
      setError("Please select a main display image.");
      return;
    }

    const readyVariants = variants.filter((v) => v.colorName.trim() && v.file);
    if (readyVariants.length === 0) {
      setError("Add at least one variant with a colour name and image.");
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Upload main image, then create the product.
      const mainImageUrl = await uploadImage(mainImageFile);

      const productRes = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          category: form.category,
          description: form.description || undefined,
          price: form.price,
          dimensions: form.dimensions || undefined,
          materials: form.materials || undefined,
          imageUrl: mainImageUrl,
          deliveryDays: form.deliveryDays || undefined,
        }),
      });
      const productData = await productRes.json();
      if (!productRes.ok) {
        throw new Error(productData.error ?? "Failed to save product");
      }
      const product: Product = productData.product;

      // 2. Upload each variant image and attach it to the product.
      const savedVariants: Variant[] = [];
      for (const draft of readyVariants) {
        const variantImageUrl = await uploadImage(draft.file as File);
        const variantRes = await fetch(`/api/products/${product.id}/variants`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            colorName: draft.colorName,
            colorCode: draft.colorCode || undefined,
            imageUrl: variantImageUrl,
            fabricType: draft.fabricType || undefined,
            woodFinish: draft.woodFinish || undefined,
            inStock: draft.inStock,
          }),
        });
        const variantData = await variantRes.json();
        if (!variantRes.ok) {
          throw new Error(variantData.error ?? "Failed to save a variant");
        }
        savedVariants.push(variantData.variant);
      }

      onCreated({ ...product, variants: savedVariants });
      setForm(initialProductState);
      setMainImageFile(null);
      setVariants([newDraftVariant()]);
      setSuccess(`"${product.name}" was published with ${savedVariants.length} variant(s).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-sand bg-cream-soft p-6"
    >
      <h2 className="text-lg font-semibold">Add Product</h2>
      <p className="mt-1 text-sm text-walnut-soft">
        Create the product once, then add every colour it's available in.
      </p>

      {/* Product details */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Name
          <input
            required
            className="rounded-lg border border-sand bg-cream px-3 py-2 text-sm focus:border-clay focus:outline-none"
            placeholder="e.g. Oxford Sofa"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium">
          Category
          <input
            required
            className="rounded-lg border border-sand bg-cream px-3 py-2 text-sm focus:border-clay focus:outline-none"
            placeholder="e.g. Sofa, Cot, Dining Table"
            value={form.category}
            onChange={(e) => updateField("category", e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium">
          Price (₹)
          <input
            required
            type="number"
            min={1}
            className="rounded-lg border border-sand bg-cream px-3 py-2 text-sm focus:border-clay focus:outline-none"
            placeholder="e.g. 24999"
            value={form.price}
            onChange={(e) => updateField("price", e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium">
          Delivery Days
          <input
            type="number"
            min={0}
            className="rounded-lg border border-sand bg-cream px-3 py-2 text-sm focus:border-clay focus:outline-none"
            placeholder="e.g. 7 (optional)"
            value={form.deliveryDays}
            onChange={(e) => updateField("deliveryDays", e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium">
          Dimensions
          <input
            className="rounded-lg border border-sand bg-cream px-3 py-2 text-sm focus:border-clay focus:outline-none"
            placeholder={'e.g. 84"W x 36"D x 32"H'}
            value={form.dimensions}
            onChange={(e) => updateField("dimensions", e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium">
          Materials
          <input
            className="rounded-lg border border-sand bg-cream px-3 py-2 text-sm focus:border-clay focus:outline-none"
            placeholder="e.g. Solid teak frame, cotton upholstery"
            value={form.materials}
            onChange={(e) => updateField("materials", e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
          Description
          <textarea
            rows={2}
            className="rounded-lg border border-sand bg-cream px-3 py-2 text-sm focus:border-clay focus:outline-none"
            placeholder="Short showroom description shown on the product page"
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
          Main Display Image
          <input
            required
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="rounded-lg border border-sand bg-cream px-3 py-2 text-sm"
            onChange={(e) => setMainImageFile(e.target.files?.[0] ?? null)}
          />
        </label>
      </div>

      {/* Variants */}
      <div className="mt-6 border-t border-sand pt-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Colour Variants</h3>
          <button
            type="button"
            onClick={addVariantRow}
            className="rounded-full border border-clay px-3 py-1 text-xs font-semibold text-clay transition-colors hover:bg-clay hover:text-cream"
          >
            + Add Variant
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {variants.map((variant, index) => (
            <div key={variant.key} className="rounded-xl border border-sand bg-cream p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-walnut-soft">
                  Variant {index + 1}
                </span>
                {variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeVariantRow(variant.key)}
                    className="text-xs font-semibold text-clay hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-xs font-medium">
                  Colour Name
                  <input
                    required
                    className="rounded-lg border border-sand bg-cream-soft px-3 py-1.5 text-sm focus:border-clay focus:outline-none"
                    placeholder="e.g. Midnight Blue"
                    value={variant.colorName}
                    onChange={(e) => updateVariant(variant.key, { colorName: e.target.value })}
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-medium">
                  Colour Code (optional)
                  <input
                    type="color"
                    className="h-9 w-full rounded-lg border border-sand bg-cream-soft px-1"
                    value={variant.colorCode || "#3a2c25"}
                    onChange={(e) => updateVariant(variant.key, { colorCode: e.target.value })}
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-medium">
                  Fabric Type (optional)
                  <input
                    className="rounded-lg border border-sand bg-cream-soft px-3 py-1.5 text-sm focus:border-clay focus:outline-none"
                    placeholder="e.g. Linen blend"
                    value={variant.fabricType}
                    onChange={(e) => updateVariant(variant.key, { fabricType: e.target.value })}
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-medium">
                  Wood Finish (optional)
                  <input
                    className="rounded-lg border border-sand bg-cream-soft px-3 py-1.5 text-sm focus:border-clay focus:outline-none"
                    placeholder="e.g. Walnut"
                    value={variant.woodFinish}
                    onChange={(e) => updateVariant(variant.key, { woodFinish: e.target.value })}
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-medium sm:col-span-2">
                  Variant Image
                  <input
                    required
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="rounded-lg border border-sand bg-cream-soft px-3 py-1.5 text-sm"
                    onChange={(e) =>
                      updateVariant(variant.key, { file: e.target.files?.[0] ?? null })
                    }
                  />
                </label>

                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={variant.inStock}
                    onChange={(e) => updateVariant(variant.key, { inStock: e.target.checked })}
                  />
                  In stock
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {success && (
        <p className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          {success}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-5 rounded-full bg-walnut px-6 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-clay disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Publishing..." : "Publish Product"}
      </button>
    </form>
  );
}
