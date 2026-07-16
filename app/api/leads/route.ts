import { NextRequest, NextResponse } from "next/server";
import { env } from "@/lib/env";
import { getRecentLeads } from "@/services/leadService";

/**
 * Returns recently captured leads for the admin panel.
 *
 * If `ADMIN_API_TOKEN` is set, this route requires a matching
 * `Authorization: Bearer <token>` header. If it is not set, the route is
 * left open - set `ADMIN_API_TOKEN` in production to lock this down.
 */
export async function GET(req: NextRequest): Promise<NextResponse> {
  if (env.ADMIN_API_TOKEN) {
    const authHeader = req.headers.get("authorization") ?? "";
    const token = authHeader.replace(/^Bearer\s+/i, "");

    if (token !== env.ADMIN_API_TOKEN) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const leads = await getRecentLeads();
    return NextResponse.json({ leads });
  } catch (error) {
    console.error("GET /api/leads failed:", error);
    return NextResponse.json({ error: "Failed to load leads" }, { status: 500 });
  }
}
