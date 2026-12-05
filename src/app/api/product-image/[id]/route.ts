// Serves product photos stored in Google Drive through this site, so browsers never hit
// Drive directly (Drive blocks bursts of hot-linked images). Only Drive file ids are accepted,
// so this cannot be used as an open proxy. Responses are cached by Next and by the CDN.

export const revalidate = 86400;

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{20,80}$/.test(id)) return new Response("Bad image id", { status: 400 });
  try {
    const res = await fetch(`https://lh3.googleusercontent.com/d/${id}=w1000`, { next: { revalidate: 86400 } });
    const type = res.headers.get("content-type") || "";
    if (!res.ok || !type.startsWith("image/")) return new Response("Image unavailable", { status: 404 });
    return new Response(await res.arrayBuffer(), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800",
      },
    });
  } catch {
    return new Response("Image unavailable", { status: 502 });
  }
}
