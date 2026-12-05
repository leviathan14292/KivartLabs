# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Three audiences, weighted equally. Each has its own page, and no one audience outranks the others site-wide.

- **Corporate gifting buyers:** HR, procurement and marketing teams buying in bulk for Diwali, dealer meets, new-joiner kits, product launches and client gifts. They compare options, need a costed proposal, and often involve colleagues before ordering. Main pages: Home, Shop, Bespoke Gifting.
- **Wedding families:** people buying gifts for wedding rituals (first invites, return favours, fruit baskets, mithai, sarees) from the Shubh Aarambh collection.
- **Dealers, distributors and gifting resellers:** partners who sell Kivart stock under their own name. They build white-label PDF catalogues in KataLogKraft and quote by master carton.

## Product Purpose

Kivart Labs is a Delhi-based corporate and wedding gifting company. The site lets each audience find gifts and move to a sale. Buyers shortlist products and request a quote, send a bespoke brief, order a sample kit, or book an Experience Zone visit. Families browse wedding gifts by ritual. Partners build branded catalogues. Success means a qualified enquiry, order or visit, not a page view.

## Positioning

One partner handles everything, from Kivart's own products to the big brands:

- **Own Made-in-India tech:** Kivart designs and makes its own electronics (audio, power, desk accessories). It is a manufacturer as well as a reseller.
- **Many brands on one purchase order:** Kivart products alongside Philips, Kent, Forest Essentials, Pigeon, Adidas, Fabindia, Park Avenue, Cross and others, on a single invoice.
- **Experience Zone:** buyers can touch and test products and see logo samples made while they wait, at Plot 10, Sector 23, Block C1, Rohini, Delhi 110042 (Mon–Sat, 10 AM–7 PM).
- **End-to-end service:** concept, moodboard, branding, packing and doorstep delivery handled by one team.

## Operating Context

- Corporate gifting runs on a calendar: Diwali, New Year, Independence Day and Republic Day campaigns, dealer meets, onboarding and launches. Buyers work to a budget per gift, a headcount and an audience.
- Bespoke work follows four steps: share the brief → get a moodboard (options at, below and above budget) → approve branded samples → Kivart brands, packs and ships to one location or to individual addresses across India.
- Quantities for partners follow master cartons. Prices are in INR, and GST invoices matter to buyers (the GSTIN is used for input tax credit).
- Follow-up happens by phone and WhatsApp (bookings are confirmed within 2 working hours).

## Capabilities and Constraints

- Pages: Home `/`, Shop `/shop` (filters plus a shortlist and quote request), Bespoke Gifting `/bespoke`, Shubh Aarambh `/shubh-aarambh`, KataLogKraft `/katalogkraft` (white-label PDF catalogue builder), KivartKlicks `/kivartklicks` (photos and videos).
- The product catalog comes live from Zoho CRM's Products module through `/api/catalog`. Only public fields are exposed; `Cost_Price` and other internal fields must never reach the browser. Many products have no price, MOQ or photo, so "price on request" and missing images are normal states that the design must handle.
- Forms (quote, bespoke brief, booking, partner) save only to the browser today; connecting them to Zoho Leads and email is planned.
- Hosting is planned on AWS Amplify with CloudFront, S3, Secrets Manager, SES and DynamoDB.
- Pages are ported from design-canvas artboards (`design/*.dc.html`) by `scripts/port_design.py`. Design changes go in the artboards, not in the generated `src/components/site/*Page.tsx` files.
- **Undecided:** real partner pricing tiers (the KataLogKraft price is a placeholder rule: 80% of the deal price). Shubh Aarambh prices are placeholders (₹51,000 for every gift).

## Brand Commitments

- Name: Kivart Labs (Kivart for short). Sub-brands: Shubh Aarambh (wedding collection), KataLogKraft (partner catalogue tool), KivartKlicks (camera roll).
- Tagline: "Made in India, for the world." Supporting line: "Crafted gifts, homegrown tech and the brands you love, all from one partner."
- Existing assets: the Kivart logo, logos for the partner brands and client companies, and real photos and videos (Experience Zone walkthrough, expos, production line, deliveries) in `public/assets/`.

## Evidence on Hand

All confirmed accurate by the owner on 2026-12-04:

- 400K+ happy customers, 10 years in business, 60 distributors, 6,000+ retailers.
- 1,000+ products across 10 categories, 100+ corporates served, 1 million+ units shipped.
- 25+ client brands across banking, tyres, cement, FMCG, pharma and education, including JK Tyre, Apollo Tyres, Bank of Baroda, Canara Bank, Central Bank of India, Diageo, Bacardi, Tata BlueScope Steel, Shree Cement, Nippon Paint, Olam Agri, S&P Global and IIT Delhi (logos are in the Home artboard's `CLIENTS` list).
- Real video: the Experience Zone walkthrough, Gifts World Expo 2026, the Corporate Gifts Show panel, the production line and the Diwali rush.
- **Absent, do not invent:** customer testimonials or quotes, case studies with results, and press coverage.

## Product Principles

1. **Every audience gets a direct path.** Corporate buyers, wedding families and partners each reach their own next step without passing through another audience's flow.
2. **Show the real thing.** Use real products, photos, logos and the Experience Zone instead of stock imagery or invented claims.
3. **Make the next step concrete.** Each step tells buyers what happens next, how fast, and with whom (moodboard, samples, call back within 2 hours).
4. **Treat incomplete data as normal.** Price on request, missing photos and an empty catalog are expected states, never broken ones.
5. **One partner, end to end.** Present own-brand tech, partner brands, branding and delivery as one service, not separate vendors.
