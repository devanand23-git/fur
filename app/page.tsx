"use client";

import Link from "next/link";
import dynamic from "next/dynamic";

const Hero3DScene = dynamic(() => import("./_components/Hero3DScene"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at center, #1a1613 0%, #0d0b09 100%)",
      }}
    />
  ),
});

const features = [
  {
    icon: "🛋️",
    title: "Premium Collection",
    desc: "Hand-picked furniture pieces for every room in your home.",
  },
  {
    icon: "🤖",
    title: "AI Assistant",
    desc: "Tell us your budget and style — our AI finds the perfect match.",
  },
  {
    icon: "🚚",
    title: "Fast Delivery",
    desc: "Reliable delivery across Chennai with real-time tracking.",
  },
  {
    icon: "✨",
    title: "Custom Orders",
    desc: "Don't see what you want? We'll craft it to your specifications.",
  },
];

const examplePrompts = [
  '"Cot under 25000"',
  '"Modern sofa for living room"',
  '"Dining table for 6 people"',
];

export default function Home() {
  return (
    <div className="dark-section">
      {/* ─── HERO SECTION ─── */}
      <section
        className="grain-overlay"
        style={{
          position: "relative",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        {/* 3D Canvas Background */}
        <Hero3DScene />

        {/* Dark gradient overlays for text readability */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(13,11,9,0.4) 0%, rgba(13,11,9,0.2) 40%, rgba(13,11,9,0.6) 100%)",
            zIndex: 1,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: "55%",
            background:
              "linear-gradient(90deg, rgba(13,11,9,0.85) 0%, rgba(13,11,9,0.4) 70%, transparent 100%)",
            zIndex: 1,
            pointerEvents: "none",
          }}
        />

        {/* Hero Content */}
        <div
          className="animate-fade-in-up"
          style={{
            position: "relative",
            zIndex: 2,
            maxWidth: "1200px",
            width: "100%",
            padding: "2rem 2.5rem",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            alignItems: "center",
            gap: "3rem",
          }}
        >
          {/* Left: Text Content */}
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                background: "rgba(201, 162, 75, 0.12)",
                border: "1px solid rgba(201, 162, 75, 0.25)",
                borderRadius: "9999px",
                padding: "0.4rem 1rem",
                marginBottom: "1.5rem",
                fontSize: "0.75rem",
                fontWeight: 600,
                textTransform: "uppercase" as const,
                letterSpacing: "0.08em",
                color: "#c9a24b",
              }}
            >
              <span style={{ fontSize: "0.9rem" }}>✦</span> JAI FURNITURES
            </div>

            <h1
              style={{
                fontFamily: "var(--font-display), serif",
                fontSize: "clamp(2.2rem, 5vw, 3.5rem)",
                fontWeight: 700,
                lineHeight: 1.1,
                color: "#f5ebe0",
                marginBottom: "1.25rem",
              }}
            >
              Furniture that fits{" "}
              <span className="text-gold-gradient">your home</span>, found in
              seconds.
            </h1>

            <p
              style={{
                fontSize: "1.05rem",
                lineHeight: 1.7,
                color: "#a89888",
                maxWidth: "480px",
                marginBottom: "2rem",
              }}
            >
              Browse our catalog, scan a QR code in-showroom, or chat with our
              AI assistant in plain language. It understands budgets, room
              types, and group sizes — and finds the best match from our live
              inventory.
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
              <Link href="/catalog" className="btn-gold">
                Browse Catalog →
              </Link>
            </div>

            {/* Location badge */}
            <div
              style={{
                marginTop: "2.5rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.8rem",
                color: "#a89888",
              }}
            >
              <span style={{ fontSize: "1rem" }}>📍</span>
              New No.31, Old No.17, Royapettah High Road, Chennai 600014
            </div>
          </div>

          {/* Right: Floating prompt card */}
          <div
            className="glass-card animate-float-slow"
            style={{
              padding: "2rem",
              maxWidth: "380px",
              justifySelf: "end",
            }}
          >
            <p
              style={{
                fontSize: "0.7rem",
                fontWeight: 700,
                textTransform: "uppercase" as const,
                letterSpacing: "0.12em",
                color: "#c9a24b",
                marginBottom: "1rem",
              }}
            >
              ✦ Try asking our assistant
            </p>
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {examplePrompts.map((prompt) => (
                <li
                  key={prompt}
                  className="glass-card-light"
                  style={{
                    padding: "0.85rem 1.15rem",
                    marginBottom: "0.6rem",
                    fontFamily: "var(--font-display), serif",
                    fontSize: "1rem",
                    color: "#f5ebe0",
                  }}
                >
                  {prompt}
                </li>
              ))}
            </ul>
            <p
              style={{
                marginTop: "0.75rem",
                fontSize: "0.8rem",
                lineHeight: 1.6,
                color: "#a89888",
              }}
            >
              The assistant searches our live catalog, recommends products with
              prices and delivery times, sends photos, and can connect you with
              our sales team.
            </p>
          </div>
        </div>

        {/* Scroll indicator */}
        <div
          className="animate-float"
          style={{
            position: "absolute",
            bottom: "2rem",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <span style={{ fontSize: "0.65rem", letterSpacing: "0.15em", textTransform: "uppercase" as const, color: "#a89888" }}>
            Scroll
          </span>
          <div
            style={{
              width: "1px",
              height: "40px",
              background: "linear-gradient(180deg, #c9a24b, transparent)",
            }}
          />
        </div>
      </section>

      {/* ─── FEATURES SECTION ─── */}
      <section
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "6rem 2.5rem",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
          <div className="gold-divider" style={{ marginBottom: "1.5rem" }} />
          <h2
            style={{
              fontFamily: "var(--font-display), serif",
              fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
              fontWeight: 600,
              color: "#f5ebe0",
              marginBottom: "0.75rem",
            }}
          >
            Why <span className="text-gold-gradient">JAI FURNITURES</span>?
          </h2>
          <p style={{ color: "#a89888", maxWidth: "500px", margin: "0 auto" }}>
            We combine traditional craftsmanship with modern technology to bring
            you the best furniture shopping experience in Chennai.
          </p>
        </div>

        <div
          className="stagger-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {features.map((f) => (
            <div
              key={f.title}
              className="glass-card"
              style={{
                padding: "2rem 1.5rem",
                textAlign: "center",
                transition: "transform 0.3s ease, border-color 0.3s ease",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(-6px)";
                (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(201, 162, 75, 0.35)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
                (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(201, 162, 75, 0.15)";
              }}
            >
              <div style={{ fontSize: "2.2rem", marginBottom: "1rem" }}>
                {f.icon}
              </div>
              <h3
                style={{
                  fontFamily: "var(--font-display), serif",
                  fontSize: "1.15rem",
                  fontWeight: 600,
                  color: "#f5ebe0",
                  marginBottom: "0.5rem",
                }}
              >
                {f.title}
              </h3>
              <p style={{ fontSize: "0.88rem", color: "#a89888", lineHeight: 1.6 }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── CTA SECTION ─── */}
      <section
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "4rem 2.5rem 6rem",
        }}
      >
        <div
          className="glass-card"
          style={{
            padding: "3.5rem 2.5rem",
            textAlign: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Decorative glow */}
          <div
            style={{
              position: "absolute",
              top: "-50%",
              left: "50%",
              transform: "translateX(-50%)",
              width: "400px",
              height: "400px",
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(201,162,75,0.12) 0%, transparent 70%)",
              pointerEvents: "none",
            }}
          />

          <h2
            style={{
              fontFamily: "var(--font-display), serif",
              fontSize: "clamp(1.5rem, 3vw, 2rem)",
              fontWeight: 600,
              color: "#f5ebe0",
              marginBottom: "0.75rem",
              position: "relative",
            }}
          >
            Ready to find your perfect piece?
          </h2>
          <p
            style={{
              color: "#a89888",
              maxWidth: "450px",
              margin: "0 auto 2rem",
              position: "relative",
            }}
          >
            Explore our full catalog or let our AI assistant help you find
            exactly what you need — just describe it in your own words.
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "1rem",
              position: "relative",
            }}
          >
            <Link href="/catalog" className="btn-gold">
              View Full Catalog
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
