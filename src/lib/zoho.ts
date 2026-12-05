// Server-side Zoho CRM client. Import only from server code (route handlers). Credentials come from environment variables
// (.env.local in development, AWS Secrets Manager in production) and never
// reach the browser.

const ACCOUNTS_URL = process.env.ZOHO_ACCOUNTS_URL || "https://accounts.zoho.in";
const API_URL = process.env.ZOHO_API_URL || "https://www.zohoapis.in";

let cachedToken: { value: string; expiresAt: number } | null = null;

async function accessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) return cachedToken.value;
  const { ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_REFRESH_TOKEN } = process.env;
  if (!ZOHO_CLIENT_ID || !ZOHO_CLIENT_SECRET || !ZOHO_REFRESH_TOKEN) {
    throw new Error("Zoho credentials are not configured");
  }
  const res = await fetch(`${ACCOUNTS_URL}/oauth/v2/token`, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: ZOHO_CLIENT_ID,
      client_secret: ZOHO_CLIENT_SECRET,
      refresh_token: ZOHO_REFRESH_TOKEN,
    }),
    cache: "no-store",
  });
  const json = await res.json();
  if (!json.access_token) throw new Error(`Zoho token refresh failed: ${json.error || res.status}`);
  // Renew a minute before Zoho's one-hour expiry.
  cachedToken = { value: json.access_token, expiresAt: Date.now() + ((json.expires_in || 3600) - 60) * 1000 };
  return cachedToken.value;
}

/** GET any Zoho CRM API path (e.g. "settings/fields?module=Products"), cached for revalidateSeconds. */
export async function zohoGet<T = unknown>(path: string, revalidateSeconds: number): Promise<T> {
  const token = await accessToken();
  const res = await fetch(`${API_URL}/crm/v8/${path}`, {
    headers: { Authorization: `Zoho-oauthtoken ${token}` },
    next: { revalidate: revalidateSeconds },
  });
  if (!res.ok) throw new Error(`Zoho ${path} request failed: ${res.status}`);
  return res.json();
}

/** Creates one record in a module (e.g. a Lead) and returns its Zoho id. Never cached. */
export async function zohoCreate(module: string, record: Record<string, unknown>): Promise<string> {
  const token = await accessToken();
  const res = await fetch(`${API_URL}/crm/v8/${module}`, {
    method: "POST",
    headers: { Authorization: `Zoho-oauthtoken ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ data: [record] }),
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  const row = json?.data?.[0];
  if (!res.ok || row?.status !== "success" || !row?.details?.id) {
    throw new Error(`Zoho ${module} create failed: ${res.status} ${row?.code || json?.code || ""} ${row?.message || ""}`.trim());
  }
  return String(row.details.id);
}

/** Searches a module by email or phone (Zoho's search API) and returns the matching records, newest first. Never cached. */
export async function zohoSearch<T = Record<string, unknown>>(module: string, by: "email" | "phone", value: string): Promise<T[]> {
  const token = await accessToken();
  const res = await fetch(`${API_URL}/crm/v8/${module}/search?${new URLSearchParams({ [by]: value, per_page: "5" })}`, {
    headers: { Authorization: `Zoho-oauthtoken ${token}` },
    cache: "no-store",
  });
  if (res.status === 204) return [];
  if (!res.ok) throw new Error(`Zoho ${module} search failed: ${res.status}`);
  const json = await res.json();
  return json.data || [];
}

/** Reads one record by id, with only the fields asked for. Never cached. */
export async function zohoRecord<T = Record<string, unknown>>(module: string, id: string, fields: string[]): Promise<T | null> {
  const token = await accessToken();
  const res = await fetch(`${API_URL}/crm/v8/${module}/${id}?${new URLSearchParams({ fields: fields.join(",") })}`, {
    headers: { Authorization: `Zoho-oauthtoken ${token}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.data?.[0] ?? null;
}

/** Reads every record of a module, following Zoho's page tokens. */
export async function zohoRecords<T = Record<string, unknown>>(
  module: string,
  fields: string[],
  revalidateSeconds: number,
): Promise<T[]> {
  const token = await accessToken();
  const out: T[] = [];
  let pageToken: string | undefined;
  for (let guard = 0; guard < 100; guard++) {
    const q = new URLSearchParams({ fields: fields.join(","), per_page: "200" });
    if (pageToken) q.set("page_token", pageToken);
    const res = await fetch(`${API_URL}/crm/v8/${module}?${q}`, {
      headers: { Authorization: `Zoho-oauthtoken ${token}` },
      next: { revalidate: revalidateSeconds, tags: [`zoho:${module}`] },
    });
    if (res.status === 204) break;
    if (!res.ok) throw new Error(`Zoho ${module} request failed: ${res.status}`);
    const json = await res.json();
    out.push(...(json.data || []));
    if (!json.info?.more_records) break;
    pageToken = json.info.next_page_token;
  }
  return out;
}
