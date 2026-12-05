// Builds the website catalog from Zoho CRM Products.
// Only public fields are requested: Cost_Price and other internal fields never leave Zoho.

import { zohoGet, zohoRecords } from "./zoho";
import fallback from "@/data/catalog-fallback.json";

export const CATALOG_REVALIDATE_SECONDS = 600;

const FIELDS = [
  "Product_Name", "Product_Code", "Product_Active", "Brand", "Category", "Sub_category",
  "MRP", "Deal_Price", "MOQ", "GST", "Occasions", "Audience", "Collection", "Material",
  "Key_Features", "Description",
  "Image_Link", "Image_Link_2", "Image_Link_3", "Image_Link_4", "Image_Link_5", "Image_Link_6", "Image_Link_7",
];

type ZohoProduct = {
  id: string;
  Product_Name: string | null;
  Product_Code: string | null;
  Product_Active: boolean;
  Brand: string | null;
  Category: string | null;
  Sub_category: string | null;
  MRP: number | null;
  Deal_Price: number | null;
  MOQ: number | null;
  GST: string | null;
  Occasions: string[] | null;
  Audience: string[] | null;
  Collection: string[] | null;
  Material: string[] | null;
  Key_Features: string | null;
  Description: string | null;
  [imageField: `Image_Link${string}`]: string | null;
};

export type CatalogItem = {
  code: string; name: string; cat: string; brand: string;
  mrp: number | null; deal: number | null; gst: number | null;
  img: string; imgs: string[]; feats: string[]; colors: number | null; desc: string;
  carton: number | null; stock: null;
  aud: string[]; occ: string[]; occs: string[]; inds: string[];
  grps: string[]; sub: string; mats: string[]; cols: string[];
};

export type Catalog = {
  items: CatalogItem[];
  tax: { cats: string[]; subs: string[]; tree: Record<string, string[]>; mats: string[]; cols: string[]; auds: string[]; occs: string[]; brands: string[] };
  skipped: { id: string; name: string; reason: string }[];
  updatedAt: string;
};

const FALLBACK = fallback as Record<string, { img?: string; feats?: string[]; colors?: number }>;

/** Repairs text that was stored with a broken encoding, e.g. "Home DÃ©cor" -> "Home Décor". */
export function fixText(s: string | null | undefined): string {
  const v = (s ?? "").trim();
  if (!/[ÃÂâ]/.test(v)) return v;
  const codes = Array.from(v, (c) => c.charCodeAt(0));
  if (codes.some((c) => c > 255)) return v;
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(codes));
  } catch {
    return v;
  }
}

const list = (v: string[] | null | undefined) => (v || []).map(fixText).filter((x) => x && x !== "-None-");

/** Google Drive links are served through /api/product-image (Drive blocks direct hot-linking); other links pass through. */
function imageUrl(link: string | null | undefined): string {
  const u = (link || "").trim();
  if (!/^https?:\/\//.test(u)) return "";
  if (/drive\.google\.com/.test(u)) {
    const id = u.match(/\/d\/([A-Za-z0-9_-]+)/)?.[1] || u.match(/[?&]id=([A-Za-z0-9_-]+)/)?.[1];
    return id ? `/api/product-image/${id}` : "";
  }
  return u;
}

function features(text: string | null): string[] {
  return fixText(text)
    .split(/\r?\n|•|;/)
    .map((t) => t.replace(/^[\s\-–*·]+/, "").trim())
    .filter(Boolean)
    .slice(0, 4);
}

/** Orders values by a preferred order, then alphabetically for anything new. */
function ordered(values: Iterable<string>, preferred: string[]): string[] {
  const set = new Set(values);
  const known = preferred.filter((v) => set.has(v));
  const extra = Array.from(set).filter((v) => !preferred.includes(v)).sort();
  return known.concat(extra);
}

/** Zoho's own option order for each picklist, so filters follow the CRM setup. */
async function picklists(): Promise<Record<string, string[]>> {
  try {
    const json = await zohoGet<{ fields: { api_name: string; pick_list_values?: { display_value: string }[] }[] }>(
      "settings/fields?module=Products", 86400,
    );
    const out: Record<string, string[]> = {};
    for (const f of json.fields || []) {
      if (f.pick_list_values?.length) out[f.api_name] = f.pick_list_values.map((v) => fixText(v.display_value));
    }
    return out;
  } catch {
    return {}; // Order is cosmetic; fall back to alphabetical.
  }
}

export async function loadCatalog(): Promise<Catalog> {
  const rows = await zohoRecords<ZohoProduct>("Products", FIELDS, CATALOG_REVALIDATE_SECONDS);
  const items: CatalogItem[] = [];
  const skipped: Catalog["skipped"] = [];

  for (const p of rows) {
    if (!p.Product_Active) continue;
    const name = fixText(p.Product_Name);
    const code = fixText(p.Product_Code);
    if (!name || !code) {
      skipped.push({ id: p.id, name: name || "(no name)", reason: !code ? "no product code" : "no name" });
      continue;
    }
    const fb = FALLBACK[code] || {};
    const imgs = [p.Image_Link, p.Image_Link_2, p.Image_Link_3, p.Image_Link_4, p.Image_Link_5, p.Image_Link_6, p.Image_Link_7]
      .map(imageUrl)
      .filter(Boolean);
    if (!imgs.length && fb.img) imgs.push(fb.img);
    const category = fixText(p.Category);
    const sub = fixText(p.Sub_category);
    const zohoFeats = features(p.Key_Features);
    // Pricing shown on the Shop: MRP alone if that's all there is; MRP struck through beside the lower Deal Price
    // (the selling price) when both exist; "Price on request" when neither does. A 0 or blank price counts as none.
    const positive = (n: number | null) => (n != null && n > 0 ? n : null);
    const deal = positive(p.Deal_Price);
    const mrp = positive(p.MRP) ?? deal;
    const gst = p.GST && /^\d+$/.test(p.GST) ? Number(p.GST) : null;
    items.push({
      code, name,
      cat: sub || category,
      brand: fixText(p.Brand) || "Curated",
      mrp, deal, gst,
      img: imgs[0] || "", imgs,
      feats: zohoFeats.length ? zohoFeats : fb.feats || [],
      colors: fb.colors ?? null,
      desc: fixText(p.Description),
      carton: p.MOQ && p.MOQ > 0 ? p.MOQ : null,
      stock: null,
      aud: list(p.Audience), occ: [], occs: list(p.Occasions), inds: [],
      grps: category ? [category] : [], sub,
      mats: list(p.Material), cols: list(p.Collection),
    });
  }

  const pref = await picklists();
  const tree: Record<string, string[]> = {};
  for (const x of items) {
    const g = x.grps[0];
    if (!g || !x.sub) continue;
    (tree[g] ||= []).includes(x.sub) || tree[g].push(x.sub);
  }
  const cats = ordered(items.flatMap((x) => x.grps), pref.Category || []);
  for (const c of cats) if (tree[c]) tree[c] = ordered(tree[c], pref.Sub_category || []);

  return {
    items,
    tax: {
      cats,
      subs: cats.flatMap((c) => tree[c] || []),
      tree,
      mats: ordered(items.flatMap((x) => x.mats), pref.Material || []),
      cols: ordered(items.flatMap((x) => x.cols), pref.Collection || []),
      auds: ordered(items.flatMap((x) => x.aud), pref.Audience || []),
      occs: ordered(items.flatMap((x) => x.occs), pref.Occasions || []),
      brands: ordered(items.map((x) => x.brand), ["Kivart", "Philips", "Kent", "Forest Essentials", "Pigeon", "Adidas", "Fabindia", "Park Avenue", "Cross", "Faber", "Farmley", "Curated"]),
    },
    skipped,
    updatedAt: new Date().toISOString(),
  };
}
