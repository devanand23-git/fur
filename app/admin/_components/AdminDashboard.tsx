"use client";

import { useState } from "react";
import type { Product, Variant, Lead } from "@prisma/client";
import AddProductForm from "./AddProductForm";
import ProductList from "./ProductList";
import LeadsList from "./LeadsList";

type ProductWithVariants = Product & { variants: Variant[] };

interface AdminDashboardProps {
  initialProducts: ProductWithVariants[];
  leads: Lead[];
}

type Tab = "products" | "leads";

export default function AdminDashboard({ initialProducts, leads }: AdminDashboardProps) {
  const [products, setProducts] = useState<ProductWithVariants[]>(initialProducts);
  const [tab, setTab] = useState<Tab>("products");

  function handleCreated(item: ProductWithVariants) {
    setProducts((prev) => [item, ...prev]);
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Admin</h1>
      <p className="mt-2 text-walnut-soft">
        Manage your product catalog and review leads collected by the website
        assistant.
      </p>

      <div className="mt-8 flex gap-2 border-b border-sand">
        <button
          onClick={() => setTab("products")}
          className={`px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "products"
              ? "border-b-2 border-clay text-clay"
              : "text-walnut-soft hover:text-walnut"
          }`}
        >
          Products ({products.length})
        </button>
        <button
          onClick={() => setTab("leads")}
          className={`px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "leads"
              ? "border-b-2 border-clay text-clay"
              : "text-walnut-soft hover:text-walnut"
          }`}
        >
          Leads ({leads.length})
        </button>
      </div>

      <div className="mt-6 space-y-8">
        {tab === "products" ? (
          <>
            <AddProductForm onCreated={handleCreated} />
            <ProductList items={products} />
          </>
        ) : (
          <LeadsList leads={leads} />
        )}
      </div>
    </div>
  );
}
