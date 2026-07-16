import { getAllProducts } from "@/services/productService";
import { getRecentLeads } from "@/services/leadService";
import AdminDashboard from "./_components/AdminDashboard";

// Always render fresh - this page shows live inventory and leads that
// admins actively manage, so it should never be served from a stale
// build-time snapshot.
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [products, leads] = await Promise.all([
    getAllProducts(),
    getRecentLeads(),
  ]);

  return <AdminDashboard initialProducts={products} leads={leads} />;
}
