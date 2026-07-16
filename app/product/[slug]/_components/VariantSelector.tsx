"use client";

import { useState } from "react";
import Image from "next/image";
import type { Variant } from "@prisma/client";

interface VariantSelectorProps {
  productName: string;
  mainImageUrl: string;
  variants: Variant[];
}

/**
 * Hero image + colour/fabric/finish selector for a product page.
 *
 * Selecting a different variant only swaps the displayed image via local
 * state — no page refresh, no refetch. All variant images are rendered by
 * `next/image` up front (in a visually-hidden preload strip) so switching
 * feels instant even on the first click.
 */
export default function VariantSelector({
  productName,
  mainImageUrl,
  variants,
}: VariantSelectorProps) {
  const [selectedId, setSelectedId] = useState<number | null>(
    variants[0]?.id ?? null
  );

  const selected = variants.find((v) => v.id === selectedId) ?? null;
  const displayImage = selected?.imageUrl ?? mainImageUrl;
  const displayAlt = selected ? `${productName} — ${selected.colorName}` : productName;

  return (
    <div>
      {/* Hero image */}
      <div
        className="glass-card"
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "1 / 1",
          overflow: "hidden",
          marginBottom: "1.25rem",
        }}
      >
        <Image
          key={displayImage}
          src={displayImage}
          alt={displayAlt}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          style={{ objectFit: "cover" }}
          priority
        />
      </div>

      {/* Preload strip: keeps every variant image warm in the browser cache
          so switching colours never shows a flash of loading. */}
      <div style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0 }}>
        {variants.map((v) => (
          <Image key={v.id} src={v.imageUrl} alt="" width={8} height={8} />
        ))}
      </div>

      {variants.length > 0 && (
        <div>
          <p
            style={{
              fontSize: "0.7rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: "#a89888",
              marginBottom: "0.6rem",
            }}
          >
            Colour{selected ? `: ${selected.colorName}` : ""}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginBottom: "1rem" }}>
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedId(v.id)}
                disabled={!v.inStock}
                title={v.inStock ? v.colorName : `${v.colorName} (out of stock)`}
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "9999px",
                  border:
                    v.id === selectedId
                      ? "2px solid #c9a24b"
                      : "1px solid rgba(255,255,255,0.15)",
                  boxShadow: v.id === selectedId ? "0 0 0 3px rgba(201,162,75,0.2)" : "none",
                  background: v.colorCode || "#3a2c25",
                  cursor: v.inStock ? "pointer" : "not-allowed",
                  opacity: v.inStock ? 1 : 0.35,
                  position: "relative",
                  transition: "all 0.2s ease",
                }}
              >
                {!v.colorCode && (
                  <span
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.6rem",
                      color: "#f5ebe0",
                      overflow: "hidden",
                      padding: "2px",
                    }}
                  >
                    {v.colorName.slice(0, 3)}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Fabric / wood finish for the selected variant */}
          {selected && (selected.fabricType || selected.woodFinish) && (
            <div style={{ display: "flex", gap: "1.5rem", fontSize: "0.85rem", color: "#a89888" }}>
              {selected.fabricType && (
                <span>
                  <strong style={{ color: "#f5ebe0" }}>Fabric:</strong> {selected.fabricType}
                </span>
              )}
              {selected.woodFinish && (
                <span>
                  <strong style={{ color: "#f5ebe0" }}>Wood Finish:</strong> {selected.woodFinish}
                </span>
              )}
            </div>
          )}

          {selected && !selected.inStock && (
            <p style={{ marginTop: "0.75rem", fontSize: "0.8rem", color: "#c1623d" }}>
              This colour is currently out of stock in the showroom — ask us about availability.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
