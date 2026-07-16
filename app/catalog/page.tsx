import Image from "next/image";
import Link from "next/link";
import { getAllProducts, getCategories } from "@/services/productService";
import CatalogCard3D from "@/app/_components/CatalogCard3D";
import FurnitureSpinner from "@/app/_components/FurnitureSpinner";

interface CatalogPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const { category } = await searchParams;

  const [products, categories] = await Promise.all([
    getAllProducts(),
    getCategories(),
  ]);

  const filtered = category
    ? products.filter(
        (item) => item.category.toLowerCase() === category.toLowerCase()
      )
    : products;

  return (
    <div className="dark-section" style={{ minHeight: "100vh" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "3rem 2.5rem" }}>
        {/* Page Header */}
        <div
          className="animate-fade-in-up"
          style={{ marginBottom: "2.5rem" }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              marginBottom: "0.5rem",
            }}
          >
            <FurnitureSpinner />
            <h1
              style={{
                fontFamily: "var(--font-display), serif",
                fontSize: "clamp(1.8rem, 3vw, 2.4rem)",
                fontWeight: 600,
                color: "#f5ebe0",
              }}
            >
              Furniture <span className="text-gold-gradient">Catalog</span>
            </h1>
          </div>
          <p style={{ color: "#a89888", fontSize: "0.95rem" }}>
            {filtered.length} {filtered.length === 1 ? "item" : "items"}
            {category ? ` in "${category}"` : ""} available right now.
          </p>
        </div>

        {/* Category Filter Pills */}
        {categories.length > 0 && (
          <div
            className="animate-fade-in"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.5rem",
              marginBottom: "2.5rem",
              animationDelay: "0.15s",
            }}
          >
            <Link
              href="/catalog"
              style={{
                borderRadius: "9999px",
                padding: "0.5rem 1.25rem",
                fontSize: "0.85rem",
                fontWeight: 600,
                textDecoration: "none",
                transition: "all 0.3s ease",
                ...(!category
                  ? {
                      background: "linear-gradient(135deg, #c9a24b, #d4a853)",
                      color: "#0d0b09",
                      boxShadow: "0 4px 16px rgba(201, 162, 75, 0.3)",
                    }
                  : {
                      background: "rgba(255,255,255,0.05)",
                      color: "#a89888",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }),
              }}
            >
              All
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/catalog?category=${encodeURIComponent(cat)}`}
                style={{
                  borderRadius: "9999px",
                  padding: "0.5rem 1.25rem",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  textDecoration: "none",
                  transition: "all 0.3s ease",
                  ...(category?.toLowerCase() === cat.toLowerCase()
                    ? {
                        background: "linear-gradient(135deg, #c9a24b, #d4a853)",
                        color: "#0d0b09",
                        boxShadow: "0 4px 16px rgba(201, 162, 75, 0.3)",
                      }
                    : {
                        background: "rgba(255,255,255,0.05)",
                        color: "#a89888",
                        border: "1px solid rgba(255,255,255,0.08)",
                      }),
                }}
              >
                {cat}
              </Link>
            ))}
          </div>
        )}

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div
            className="glass-card animate-fade-in-up"
            style={{
              padding: "4rem 2rem",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🪑</div>
            <p style={{ color: "#a89888", fontSize: "1.05rem" }}>
              No furniture found{category ? ` in "${category}"` : ""}. Check
              back soon, or add items from the admin panel.
            </p>
          </div>
        ) : (
          <div
            className="stagger-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: "1.5rem",
            }}
          >
            {filtered.map((item) => (
              <CatalogCard3D key={item.id}>
                <Link href={`/product/${item.slug}`} style={{ textDecoration: "none" }}>
                  <article
                    className="glass-card"
                    style={{
                      overflow: "hidden",
                      cursor: "pointer",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    {/* Image Container */}
                    <div
                      className="catalog-img-wrap"
                      style={{
                        position: "relative",
                        height: "240px",
                        width: "100%",
                        background: "rgba(255,255,255,0.03)",
                        overflow: "hidden",
                      }}
                    >
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        className="catalog-img"
                        style={{ objectFit: "cover" }}
                      />
                      {/* Price badge overlay */}
                      <div
                        style={{
                          position: "absolute",
                          bottom: "0.75rem",
                          right: "0.75rem",
                          background: "rgba(13, 11, 9, 0.8)",
                          backdropFilter: "blur(8px)",
                          border: "1px solid rgba(201, 162, 75, 0.3)",
                          borderRadius: "0.6rem",
                          padding: "0.4rem 0.85rem",
                          fontSize: "1.05rem",
                          fontWeight: 700,
                          color: "#c9a24b",
                        }}
                      >
                        ₹{item.price.toLocaleString("en-IN")}
                      </div>
                    </div>

                    {/* Card Body */}
                    <div
                      style={{
                        padding: "1.25rem 1.5rem 1.5rem",
                        display: "flex",
                        flexDirection: "column",
                        flexGrow: 1,
                      }}
                    >
                      {/* Category tag */}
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
                          marginBottom: "0.6rem",
                          alignSelf: "flex-start",
                        }}
                      >
                        {item.category}
                      </span>

                      {/* Name */}
                      <h2
                        style={{
                          fontFamily: "var(--font-display), serif",
                          fontSize: "1.2rem",
                          fontWeight: 600,
                          color: "#f5ebe0",
                          marginBottom: "0.75rem",
                        }}
                      >
                        {item.name}
                      </h2>

                      {/* Colour swatches */}
                      {item.variants.length > 0 && (
                        <div
                          style={{
                            display: "flex",
                            gap: "0.35rem",
                            marginBottom: "auto",
                            paddingBottom: "0.5rem",
                          }}
                        >
                          {item.variants.slice(0, 5).map((v) => (
                            <span
                              key={v.id}
                              title={v.colorName}
                              style={{
                                width: "16px",
                                height: "16px",
                                borderRadius: "9999px",
                                border: "1px solid rgba(255,255,255,0.2)",
                                background: v.colorCode || "#3a2c25",
                              }}
                            />
                          ))}
                          {item.variants.length > 5 && (
                            <span style={{ fontSize: "0.7rem", color: "#a89888" }}>
                              +{item.variants.length - 5}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Footer info */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          marginTop: "1rem",
                          paddingTop: "0.75rem",
                          borderTop: "1px solid rgba(255,255,255,0.06)",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "0.8rem",
                            color: "#a89888",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.35rem",
                          }}
                        >
                          {item.deliveryDays !== null
                            ? `🚚 ${item.deliveryDays} days delivery`
                            : "Ask about delivery"}
                        </span>
                        <span
                          style={{
                            fontSize: "0.7rem",
                            fontWeight: 600,
                            color: "#7c8b6f",
                            background: "rgba(124, 139, 111, 0.12)",
                            borderRadius: "9999px",
                            padding: "0.2rem 0.65rem",
                          }}
                        >
                          {item.variants.some((v) => v.inStock) ? "In Stock" : "Enquire"}
                        </span>
                      </div>
                    </div>
                  </article>
                </Link>
              </CatalogCard3D>
            ))}
          </div>
        )}

        {/* Bottom CTA */}
        <div
          className="animate-fade-in"
          style={{
            textAlign: "center",
            marginTop: "4rem",
            paddingBottom: "2rem",
          }}
        >
          <div className="gold-divider" style={{ marginBottom: "1.5rem" }} />
          <p style={{ color: "#a89888", fontSize: "0.9rem", marginBottom: "1.25rem" }}>
            Can&apos;t find what you&apos;re looking for? Our AI assistant can help!
          </p>
          <Link href="/" className="btn-outline-gold" style={{ fontSize: "0.85rem" }}>
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
