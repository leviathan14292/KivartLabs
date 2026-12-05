import { NextResponse } from "next/server";
import { CATALOG_REVALIDATE_SECONDS, loadCatalog } from "@/lib/catalog";

// Product catalog for the Shop, Home and Partner pages, read from Zoho CRM.
// Zoho responses are cached for 10 minutes so pages stay fast and API limits are respected.
export const revalidate = 600;

export async function GET() {
  try {
    const catalog = await loadCatalog();
    return NextResponse.json(catalog, {
      headers: { "Cache-Control": `public, s-maxage=${CATALOG_REVALIDATE_SECONDS}, stale-while-revalidate=86400` },
    });
  } catch (err) {
    console.error("[catalog]", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Catalog temporarily unavailable" }, { status: 503 });
  }
}
