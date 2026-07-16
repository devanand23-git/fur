"use client";

import { useState } from "react";
import type { Product, Variant } from "@prisma/client";

type ProductWithVariants = Product & { variants: Variant[] };

interface ProductListProps {
  items: ProductWithVariants[];
}

export default function ProductList({ items: initialItems }: ProductListProps) {
  const [items, setItems] = useState<ProductWithVariants[]>(initialItems);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  async function handleDelete(id: number) {
    setError(null);
    setDeletingId(id);

    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Failed to delete product");
      }

      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setDeletingId(null);
    }
  }

  function productUrl(slug: string): string {
    if (typeof window === "undefined") return `/product/${slug}`;
    return `${window.location.origin}/product/${slug}`;
  }

  async function handleCopyLink(item: ProductWithVariants) {
    try {
      await navigator.clipboard.writeText(productUrl(item.slug));
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((current) => (current === item.id ? null : current)), 2000);
    } catch {
      setError("Couldn't copy the link — please copy it manually.");
    }
  }

  if (items.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-sand bg-cream-soft p-8 text-center text-sm text-walnut-soft">
        No products yet. Add your first item using the form above.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-sand bg-cream-soft">
      {error && (
        <p className="border-b border-sand bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <table className="w-full text-left text-sm">
        <thead className="bg-sand/40 text-xs uppercase tracking-wide text-walnut-soft">
          <tr>
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Price</th>
            <th className="px-4 py-3">Colours</th>
            <th className="px-4 py-3">Link</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-t border-sand align-top">
              <td className="flex items-center gap-3 px-4 py-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-12 w-12 rounded-lg object-cover"
                />
                <span className="font-medium">{item.name}</span>
              </td>
              <td className="px-4 py-3 text-walnut-soft">{item.category}</td>
              <td className="px-4 py-3">₹{item.price.toLocaleString("en-IN")}</td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-1">
                  {item.variants.length === 0 ? (
                    <span className="text-xs text-walnut-soft">None yet</span>
                  ) : (
                    item.variants.map((v) => (
                      <span
                        key={v.id}
                        title={v.colorName}
                        className="h-4 w-4 rounded-full border border-sand"
                        style={{ background: v.colorCode || "#3a2c25" }}
                      />
                    ))
                  )}
                </div>
              </td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-3 text-xs font-semibold">
                  <a
                    href={`/product/${item.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-clay hover:underline"
                  >
                    Open
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyLink(item)}
                    className="text-clay hover:underline"
                  >
                    {copiedId === item.id ? "Copied!" : "Copy Link"}
                  </button>
                </div>
              </td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={() => handleDelete(item.id)}
                  disabled={deletingId === item.id}
                  className="rounded-full border border-clay px-3 py-1 text-xs font-semibold text-clay transition-colors hover:bg-clay hover:text-cream disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deletingId === item.id ? "Removing..." : "Remove"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
