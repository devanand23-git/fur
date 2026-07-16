"use client";

import { useRef, useState, type ReactNode } from "react";

interface CatalogCard3DProps {
  children: ReactNode;
}

export default function CatalogCard3D({ children }: CatalogCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState("perspective(800px) rotateX(0deg) rotateY(0deg)");
  const [glowOpacity, setGlowOpacity] = useState(0);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -8;
    const rotateY = ((x - centerX) / centerX) * 8;
    setTransform(`perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`);
    setGlowOpacity(0.15);
  }

  function handleMouseLeave() {
    setTransform("perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)");
    setGlowOpacity(0);
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform,
        transition: "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
        transformStyle: "preserve-3d",
        willChange: "transform",
        position: "relative",
      }}
    >
      {children}
      {/* Gold shimmer overlay on hover */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "1rem",
          background:
            "linear-gradient(135deg, rgba(201,162,75,0.12) 0%, transparent 50%, rgba(201,162,75,0.08) 100%)",
          opacity: glowOpacity,
          transition: "opacity 0.4s ease",
          pointerEvents: "none",
          zIndex: 10,
        }}
      />
      {/* Edge glow */}
      <div
        style={{
          position: "absolute",
          inset: -1,
          borderRadius: "1rem",
          border: `1px solid rgba(201, 162, 75, ${glowOpacity * 1.5})`,
          transition: "border-color 0.4s ease",
          pointerEvents: "none",
          zIndex: 9,
        }}
      />
    </div>
  );
}
