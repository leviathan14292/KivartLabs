import { NextResponse } from "next/server";
import { zohoCreate, zohoRecord, zohoSearch } from "@/lib/zoho";

// Every website enquiry reaches the sales team in Zoho CRM: the Bespoke brief, Shop quote requests,
// sample-kit requests, Experience Zone bookings and wedding enquiries.
//
// With ZOHO_ENQUIRY_MODULE set (e.g. "Website_Enquiries"), the person is kept once as a Lead (or an existing
// Contact is reused) and every submission becomes its own Website Enquiry record linked to them, with
// structured fields and a searchable Enquiry No. that the buyer sees as their reference.
// Without it, or if that module can't be written, each submission becomes a Lead with the details in its
// Description, so nothing is ever lost.

export const dynamic = "force-dynamic";

type Kind = "bespoke" | "quote" | "sample-kit" | "visit" | "wedding";

type Payload = {
  kind?: Kind;
  name?: string;
  company?: string;
  email?: string;
  phone?: string;
  city?: string;
  call?: string;
  // Bespoke brief
  form?: string;
  wantsMoodboard?: boolean;
  wantsVisit?: boolean;
  visitDate?: string;
  visitSlot?: string;
  brief?: string;
  // What they asked about, extra details as label/value pairs, and structured fields for the enquiry record
  items?: unknown;
  details?: unknown;
  fields?: Record<string, unknown>;
  website?: string; // honeypot: people never see this field, bots fill it
};

const KINDS: Record<Kind, { label: string; ref: string }> = {
  bespoke: { label: "Bespoke brief", ref: "KB-" },
  quote: { label: "Shop quote", ref: "KV-Q-" },
  "sample-kit": { label: "Sample kit", ref: "KV-SK-" },
  visit: { label: "Experience Zone visit", ref: "KV-V-" },
  wedding: { label: "Wedding enquiry", ref: "SA-" },
};

// Structured fields the forms may send, and the Website Enquiries field each one fills.
const FIELD_MAP: Record<string, { api: string; type: "text" | "long" | "number" | "date" }> = {
  budget: { api: "Budget_per_Gift", type: "number" },
  quantity: { api: "Quantity", type: "number" },
  neededBy: { api: "Needed_By", type: "date" },
  occasion: { api: "Occasion", type: "text" },
  audience: { api: "Audience", type: "text" },
  branding: { api: "Branding", type: "text" },
  colours: { api: "Brand_Colours", type: "text" },
  weddingDate: { api: "Wedding_Date", type: "date" },
  guests: { api: "Guests", type: "number" },
  deliveryAddress: { api: "Delivery_Address", type: "long" },
  pin: { api: "PIN_Code", type: "text" },
  gstin: { api: "GSTIN", type: "text" },
  estimatedTotal: { api: "Estimated_Total", type: "number" },
  notes: { api: "Customer_Notes", type: "long" },
};

const clean = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
const cleanLong = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, max);
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

export async function POST(req: Request) {
  let body: Payload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const kind: Kind = body.kind && body.kind in KINDS ? body.kind : "bespoke";

  // Bots that fill the hidden field get a normal-looking reply and nothing is stored.
  if (clean(body.website, 200)) return NextResponse.json({ ref: KINDS[kind].ref + Date.now().toString(36).toUpperCase().slice(-6) });

  const name = clean(body.name, 120);
  const phone = clean(body.phone, 30);
  const email = clean(body.email, 100);
  const company = clean(body.company, 200);
  const city = clean(body.city, 120);
  const digits = phone.replace(/\D/g, "").slice(-10);
  const emailOk = !email || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  const items = (Array.isArray(body.items) ? body.items : []).map((i) => clean(i, 300)).filter(Boolean).slice(0, 60);
  const details = (Array.isArray(body.details) ? body.details : [])
    .map((d) => (Array.isArray(d) ? [clean(d[0], 60), clean(d[1], 1000)] : ["", ""]))
    .filter(([k, v]) => k && v)
    .slice(0, 20);
  const wantsMoodboard = !!body.wantsMoodboard;
  const wantsVisit = kind === "visit" || !!body.wantsVisit;
  const visitDate = clean(body.visitDate, 10);
  const visitSlot = clean(body.visitSlot, 20);

  const basicsOk = !!name && digits.length === 10 && emailOk;
  const kindOk = {
    bespoke: (wantsMoodboard || wantsVisit) && (!wantsMoodboard || !!email) && (!wantsVisit || isDate(visitDate)),
    quote: !!email && items.length > 0,
    "sample-kit": !!email && items.length > 0,
    visit: isDate(visitDate),
    wedding: true, // families may ask for rituals with no listed gifts yet (mithai, sarees)
  }[kind];
  if (!basicsOk || !kindOk) {
    return NextResponse.json({ error: "Missing or invalid details" }, { status: 400 });
  }

  const visitOnly = kind === "bespoke" && wantsVisit && !wantsMoodboard;
  const label = visitOnly ? KINDS.visit.label : KINDS[kind].label;
  const prefix = visitOnly ? KINDS.visit.ref : KINDS[kind].ref;
  const asks = [
    kind === "bespoke" && wantsMoodboard && "Moodboard by email (within 48 hours)",
    wantsVisit && `Experience Zone visit: ${visitDate}, ${visitSlot}`,
  ].filter(Boolean) as string[];
  const brief = clean(body.brief, 4000);
  const call = kind === "bespoke" && !wantsVisit ? clean(body.call, 40) : "";
  const summary = [
    ...asks,
    items.length ? "Items:\n" + items.map((i) => "• " + i).join("\n") : "",
    ...details.map(([k, v]) => `${k}: ${v}`),
    brief && `Brief: ${brief}`,
    call && `Best time to call: ${call}`,
  ]
    .filter(Boolean)
    .join("\n");
  const parts = name.split(/\s+/);
  const person = { name, firstName: parts.length > 1 ? parts[0] : "", lastName: parts.length > 1 ? parts.slice(1).join(" ") : parts[0], company, email, phone, city };

  const description = `Source: kivartlabs.com · ${label}\n${summary}`;
  const enquiryModule = process.env.ZOHO_ENQUIRY_MODULE;
  if (enquiryModule) {
    const state: EnquiryState = {};
    try {
      const ref = await createEnquiry(enquiryModule, state, {
        person, kind, label, prefix, items, summary, description, asks, wantsVisit, visitDate, visitSlot, brief, call,
        fields: body.fields && typeof body.fields === "object" ? body.fields : {},
      });
      return NextResponse.json({ ref });
    } catch (err) {
      console.error("[leads] enquiry module failed, saving as a Lead instead:", err instanceof Error ? err.message : err);
      // A new Lead made for this buyer already holds the full enquiry in its Description: don't make a second one.
      if (state.newLead) return NextResponse.json({ ref: prefix + state.newLead.slice(-6) });
    }
  }

  try {
    const id = await createLead(person, description);
    // A short, human-readable reference the buyer can quote; the full Zoho id stays internal.
    return NextResponse.json({ ref: prefix + id.slice(-6) });
  } catch (err) {
    console.error("[leads]", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Could not send right now" }, { status: 502 });
  }
}

type Person = { name: string; firstName: string; lastName: string; company: string; email: string; phone: string; city: string };

function createLead(p: Person, description: string) {
  return zohoCreate("Leads", {
    Last_Name: p.lastName,
    ...(p.firstName && { First_Name: p.firstName }),
    Company: p.company || undefined,
    Email: p.email || undefined,
    Phone: p.phone,
    City: p.city || undefined,
    Lead_Status: "Not Contacted",
    Lead_Region: "Domestic",
    Description: description.slice(0, 32000),
  });
}

type EnquiryState = { newLead?: string };

/** Reuses the buyer's Contact (if they're already a customer) or Lead (if they've enquired before), matched by
 *  email then phone; otherwise creates one Lead for them, carrying this first enquiry in its Description. Their
 *  details are never overwritten. A failed search throws (it is not read as "no match"), so a missing permission
 *  can't create duplicate people. */
async function findOrCreatePerson(p: Person, description: string, state: EnquiryState): Promise<{ lead?: string; contact?: string }> {
  const digits = p.phone.replace(/\D/g, "").slice(-10);
  for (const module of ["Contacts", "Leads"] as const) {
    const found = [
      ...(p.email ? await zohoSearch<{ id: string }>(module, "email", p.email) : []),
      ...(digits ? await zohoSearch<{ id: string }>(module, "phone", digits) : []),
    ];
    if (found[0]?.id) return module === "Contacts" ? { contact: found[0].id } : { lead: found[0].id };
  }
  state.newLead = await createLead(p, description);
  return { lead: state.newLead };
}

async function createEnquiry(
  module: string,
  state: EnquiryState,
  e: {
    person: Person; kind: Kind; label: string; prefix: string; items: string[]; summary: string; description: string; asks: string[];
    wantsVisit: boolean; visitDate: string; visitSlot: string; brief: string; call: string; fields: Record<string, unknown>;
  },
): Promise<string> {
  const who = await findOrCreatePerson(e.person, e.description, state);
  const record: Record<string, unknown> = {
    Name: `${e.label} · ${e.person.name}`.slice(0, 120),
    Enquiry_Type: e.label,
    Enquiry_Status: "New",
    ...(who.lead && { Lead: who.lead }),
    ...(who.contact && { Contact: who.contact }),
    Customer_Name: e.person.name,
    Company_Name: e.person.company || undefined,
    Email: e.person.email || undefined,
    Phone: e.person.phone,
    City: e.person.city || undefined,
    Items: e.items.join("\n") || undefined,
    ...(e.wantsVisit && { Visit_Date: e.visitDate, Visit_Slot: e.visitSlot }),
    Request: e.asks.join("\n") || undefined,
    Brief: e.brief || undefined,
    Best_Time_to_Call: e.call || undefined,
    // The full text as well, so the enquiry reads complete even where a structured field is empty.
    Enquiry_Details: e.summary.slice(0, 32000) || undefined,
  };
  for (const [key, def] of Object.entries(FIELD_MAP)) {
    const raw = e.fields[key];
    if (raw == null || raw === "") continue;
    if (def.type === "number") {
      const n = Number(raw);
      if (Number.isFinite(n) && n >= 0) record[def.api] = Math.round(n);
    } else if (def.type === "date") {
      const d = clean(raw, 10);
      if (isDate(d)) record[def.api] = d;
    } else {
      const v = def.type === "long" ? cleanLong(raw, 4000) : clean(raw, 250);
      if (v) record[def.api] = v;
    }
  }
  const id = await zohoCreate(module, record);
  // The Enquiry No. is an auto-number Zoho assigns on save; it's the reference the buyer sees.
  const saved = await zohoRecord<{ Enquiry_No?: string }>(module, id, ["Enquiry_No"]).catch(() => null);
  return saved?.Enquiry_No ? String(saved.Enquiry_No) : e.prefix + id.slice(-6);
}
