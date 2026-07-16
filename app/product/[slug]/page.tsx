import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/services/productService";
import VariantSelector from "./_components/VariantSelector";
import RegisterChatProduct from "./_components/RegisterChatProduct";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Product not found — JAI FURNITURES" };
  }

  return {
    title: `${product.name} — JAI FURNITURES`,
    description: product.description ?? `${product.name} at JAI FURNITURES.`,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <div className="dark-section" style={{ minHeight: "100vh" }}>
      {/* Tells the globally-mounted chatbot which product is on screen */}
      <RegisterChatProduct slug={product.slug} name={product.name} />

      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "3rem 2.5rem" }}>
        {/* Breadcrumb */}
        <div
          className="animate-fade-in"
          style={{ marginBottom: "2rem", fontSize: "0.85rem", color: "#a89888" }}
        >
          <Link href="/catalog" style={{ color: "#a89888", textDecoration: "none" }}>
            ← Back to Catalog
          </Link>
          <span style={{ margin: "0 0.5rem" }}>/</span>
          <span style={{ color: "#c9a24b" }}>{product.category}</span>
        </div>

        <div
          className="animate-fade-in-up"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "3rem",
            alignItems: "start",
          }}
        >
          {/* Left: image + variant selector */}
          <VariantSelector
            productName={product.name}
            mainImageUrl={product.imageUrl}
            variants={product.variants}
          />

          {/* Right: details */}
          <div>
            <span
              style={{
                display: "inline-block",
                fontSize: "0.65rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "#c9a24b",
                background: "rgba(201, 162, 75, 0.1)",
                borderRadius: "4px",
                padding: "0.2rem 0.6rem",
                marginBottom: "0.75rem",
              }}
            >
              {product.category}
            </span>

            <h1
              style={{
                fontFamily: "var(--font-display), serif",
                fontSize: "clamp(1.8rem, 3vw, 2.6rem)",
                fontWeight: 700,
                color: "#f5ebe0",
                marginBottom: "0.75rem",
                lineHeight: 1.15,
              }}
            >
              {product.name}
            </h1>

            <p
              style={{
                fontSize: "1.6rem",
                fontWeight: 700,
                color: "#c9a24b",
                marginBottom: "1.5rem",
              }}
            >
              ₹{product.price.toLocaleString("en-IN")}
            </p>

            {product.description && (
              <p
                style={{
                  fontSize: "0.95rem",
                  lineHeight: 1.7,
                  color: "#a89888",
                  marginBottom: "1.5rem",
                }}
              >
                {product.description}
              </p>
            )}

            <div className="gold-divider" style={{ margin: "1.5rem 0" }} />

            {/* Spec list */}
            <dl
              style={{
                display: "grid",
                gridTemplateColumns: "auto 1fr",
                rowGap: "0.6rem",
                columnGap: "1rem",
                fontSize: "0.88rem",
              }}
            >
              {product.dimensions && (
                <>
                  <dt style={{ color: "#a89888" }}>Dimensions</dt>
                  <dd style={{ color: "#f5ebe0" }}>{product.dimensions}</dd>
                </>
              )}
              {product.materials && (
                <>
                  <dt style={{ color: "#a89888" }}>Materials</dt>
                  <dd style={{ color: "#f5ebe0" }}>{product.materials}</dd>
                </>
              )}
              {product.deliveryDays !== null && (
                <>
                  <dt style={{ color: "#a89888" }}>Delivery</dt>
                  <dd style={{ color: "#f5ebe0" }}>{product.deliveryDays} days</dd>
                </>
              )}
              <dt style={{ color: "#a89888" }}>Availability</dt>
              <dd style={{ color: "#f5ebe0" }}>
                {product.variants.some((v) => v.inStock)
                  ? "In stock in showroom"
                  : "Contact us for availability"}
              </dd>
            </dl>

            <div className="gold-divider" style={{ margin: "1.5rem 0" }} />

            <p style={{ fontSize: "0.85rem", color: "#a89888", lineHeight: 1.6 }}>
              💬 Have a question about this piece? Use the chat assistant in the
              corner — it already knows this product's colours, materials, and
              price.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
