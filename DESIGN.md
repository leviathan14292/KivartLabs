---
name: Kivart Labs
description: Made in India, for the world. Corporate and wedding gifting from one partner.
colors:
  kivart-rose: "#C22B54"
  rose-deep: "#A8214A"
  rose-petal: "#F4C6D3"
  blush-wash: "#FBEFF2"
  blush-mist: "#F6E6EB"
  blush-line: "#EBD5DB"
  blush-hairline: "#F1E3E7"
  blush-stroke: "#E3C9D0"
  chip-stroke: "#DCCDD2"
  showroom-floor: "#FBF4F6"
  paper-white: "#FFFFFF"
  ink: "#1E1B1D"
  ink-soft: "#3D3438"
  ink-muted: "#6B5A60"
  ink-fog: "#CFC3C7"
  ink-rule: "#4A4246"
  marigold: "#F5C518"
  maroon-deep: "#5E1029"
  maroon-warm: "#8E2F3B"
  saffron-cream: "#FBE9C6"
  leaf-green: "#1E5E36"
  error-red: "#B3261E"
typography:
  display:
    fontFamily: "Poppins, system-ui, sans-serif"
    fontSize: "clamp(44px, 7.4vw, 108px)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Poppins, system-ui, sans-serif"
    fontSize: "52px"
    fontWeight: 800
    lineHeight: 1
  title:
    fontFamily: "Poppins, system-ui, sans-serif"
    fontSize: "36px"
    fontWeight: 800
    lineHeight: 1.05
  festive-display:
    fontFamily: "Marcellus, Georgia, serif"
    fontSize: "56px"
    fontWeight: 400
    lineHeight: 1.02
  lead:
    fontFamily: "Poppins, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 300
    lineHeight: 1.6
  body:
    fontFamily: "Poppins, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Poppins, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 800
    letterSpacing: "0.14em"
rounded:
  sm: "10px"
  md: "14px"
  lg: "22px"
  xl: "24px"
  pill: "999px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "14px"
  lg: "24px"
  section: "56px"
  gutter: "max(24px, 5vw)"
components:
  button-primary:
    backgroundColor: "{colors.kivart-rose}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.pill}"
    padding: "14px 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.rose-deep}"
    textColor: "{colors.paper-white}"
  button-outline:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.kivart-rose}"
    rounded: "{rounded.pill}"
    padding: "14px 24px"
  button-festive:
    backgroundColor: "{colors.marigold}"
    textColor: "{colors.maroon-deep}"
    rounded: "{rounded.pill}"
    padding: "14px 24px"
  chip:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "7px 14px"
    height: "38px"
  chip-selected:
    backgroundColor: "{colors.blush-wash}"
    textColor: "{colors.rose-deep}"
    rounded: "{rounded.pill}"
    padding: "7px 14px"
  input:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "42px"
  card-product:
    backgroundColor: "{colors.paper-white}"
    rounded: "{rounded.lg}"
  eyebrow:
    textColor: "{colors.kivart-rose}"
    typography: "{typography.label}"
---

# Design System: Kivart Labs

## Overview

**Creative North Star: "The Festive Showroom"**

The site works like the Experience Zone in Rohini: a lit, well-kept showroom where the product wall is the spectacle and everything is in reach. The energy is festive, but it's curated festivity. The real products, photos and videos bring the colour and the celebration. Surfaces, spacing and type stay calm, the way good shelving stays quiet so the goods can speak.

The mood is **premium and restrained**. Large white and blush surfaces, generous gutters, and one rose accent used with intent. The boldness lives in two places only: heavy uppercase Poppins headlines, and chunky, tactile pill buttons that feel pressable. Everything else steps back. The wedding palette (marigold on maroon, with the Marcellus serif) is the festive accent. It belongs to Shubh Aarambh and to festive campaigns, and it appears as an occasion, not as decoration.

The site must never look like a discount marketplace (no sale badges, price slashes or crowded grids), a generic SaaS template (no gradient blobs, glassy cards or startup-landing tropes), or stock-photo corporate (no staged handshakes or office stock imagery). Real products, real clients and real events only.

**Key Characteristics:**
- One brand accent, Kivart Rose, on white and blush surfaces with warm ink-grey text.
- Poppins throughout: 800-weight uppercase headlines, light (300) lead copy, bold small-caps labels.
- Fully rounded pills for every action and filter; 22–24px rounded cards and panels.
- Flat surfaces; soft shadows only on things that float (header, menus, drawers).
- Real photography and video carry the colour; the interface stays quiet around them.

## Colors

A single confident rose against a warm blush-and-ink neutral family, with a marigold-and-maroon festive palette held in reserve.

### Primary
- **Kivart Rose** (#C22B54): every main action, active filter, link hover, eyebrow label and price highlight. It passes AA on white (5.6:1), so it can carry text.
- **Rose Deep** (#A8214A): pressed and hover state of rose actions, and text inside selected chips.
- **Rose Petal** (#F4C6D3): rose on dark grounds, such as footer link hover and highlights over video.

### Secondary (festive)
- **Marigold** (#F5C518): the festive accent. It's used for Shubh Aarambh headlines, ribbon badges and festive CTAs, always on Maroon Deep or Maroon Warm.
- **Maroon Deep** (#5E1029): text on marigold, and the festive band background.
- **Maroon Warm** (#8E2F3B): the Shubh Aarambh page ground.
- **Saffron Cream** (#FBE9C6): body text and outline buttons on maroon grounds.

### Neutral
- **Paper White** (#FFFFFF): cards, header, inputs and the default surface.
- **Showroom Floor** (#FBF4F6): the page ground behind cards on catalogue pages.
- **Blush Wash** (#FBEFF2) and **Blush Mist** (#F6E6EB): tinted panels, selected-chip fills and image placeholders.
- **Blush Line** (#EBD5DB): header and card borders. **Blush Hairline** (#F1E3E7): list dividers. **Blush Stroke** (#E3C9D0): input and secondary-button strokes. **Chip Stroke** (#DCCDD2): idle chip borders.
- **Ink** (#1E1B1D): headlines, body text and the footer ground. **Ink Soft** (#3D3438): long-form body copy. **Ink Muted** (#6B5A60): secondary text and captions (about 6.5:1 on white). **Ink Fog** (#CFC3C7): text on the dark footer. **Ink Rule** (#4A4246): strokes on the dark footer.

### Status
- **Leaf Green** (#1E5E36): confirmations ("Enquiry received", "Payment received").
- **Error Red** (#B3261E): form validation messages.

### Named Rules
**The One Rose Rule.** Kivart Rose is the only brand accent on corporate pages. A second hue appears only as status (green or red) or as the festive palette.

**The Festive Occasion Rule.** Marigold and maroon may appear anywhere, but only to mark an occasion: Shubh Aarambh, Diwali or a festive campaign. Marigold always sits on maroon, never on white, and never as a general highlight.

## Typography

**Display Font:** Poppins (with system-ui, sans-serif)
**Body Font:** Poppins (with system-ui, sans-serif)
**Festive Font:** Marcellus (with Georgia, serif)
**Catalogue Font:** Inter (with system-ui), used only inside KataLogKraft's generated catalogue sheets

**Character:** One geometric sans family does all the work. It's loud at the top (800 uppercase) and light underneath (300 lead copy), so the contrast comes from weight, not from mixing fonts. Marcellus brings an engraved, ceremonial note to wedding and festive moments only.

### Hierarchy
- **Display** (800, clamp(44px, 7.4vw, 108px), 0.95, uppercase): the Home hero over video, once per site.
- **Headline** (800, 44–52px, 1.0, uppercase): page titles (Shop, Bespoke Gifting, KataLogKraft).
- **Title** (800, 28–36px or clamp(26px, 3.4vw, 44px), 1.05–1.1, uppercase): section headings.
- **Festive Display** (Marcellus 400, 56px, 1.02, marigold): Shubh Aarambh titles only.
- **Lead** (300, 16–17px, 1.6): intro paragraphs under headlines.
- **Body** (400, 13–15px, 1.5–1.6): product names, descriptions and form text. 14px is the workhorse.
- **Label** (700–800, 11–12px, 0.14em tracking, uppercase): eyebrows above headings, panel titles and status lines.

### Named Rules
**The Loud-Over-Light Rule.** Headlines are 800 uppercase; the paragraph under them is 300. Never set a headline in mixed case or a lead paragraph in bold.

**The Ceremonial Serif Rule.** Marcellus appears only with the festive palette. On corporate pages, every headline is Poppins.

## Layout

The layout is full-bleed with fluid gutters. Sections span the full width with `max(24px, 5vw)` side padding and 56px between sections. There's no fixed container width, so content breathes on wide screens. Catalogue grids use 4 columns on desktop, 3 below 1024px and 2 below 820px. Forms use `repeat(auto-fit, minmax(min(100%, 180px), 1fr))` so fields wrap on their own.

The breakpoints are 1024px (grids lose a column), 900px (the header CTA hides, the menu button takes over, two-column footer) and 600px (single column, tagline hidden, full-width buttons). Spacing steps are 6, 10, 12, 14, 24 and 56px; 10–12px gaps inside components, 24px between cards.

Touch targets are at least 44px (buttons 44–48px tall, chips 38–42px, inputs 42px). The header is sticky and the desktop menu opens as a right-aligned dropdown panel.

## Elevation & Depth

Surfaces are flat at rest. Depth comes from tonal layering: white cards on Showroom Floor, blush panels on white, and 1px blush borders. Shadows are reserved for elements that float above the page. All shadows are tinted with Ink, never pure black.

### Shadow Vocabulary
- **Header rest** (`box-shadow: 0 2px 12px rgba(30,27,29,0.06)`): the sticky header's separation from content.
- **Menu drop** (`box-shadow: 0 18px 30px rgba(30,27,29,0.14)`): dropdown and mobile menu panels.
- **Drawer** (`box-shadow: -12px 0 32px rgba(30,27,29,0.2)`): the shortlist and kit side drawers.
- **Lift** (`box-shadow: 0 12px 40px rgba(30,27,29,0.25)`): one-off floating marks, such as the logo on the intro curtain.

### Named Rules
**The Only-What-Floats Rule.** If an element doesn't overlap other content, it gets no shadow. Cards are separated by borders and tone, not lift.

## Shapes

The form language is soft and friendly with no sharp corners. Every interactive control is a full pill (999px): buttons, chips, filter pills, social icons and badges. Containers use generous radii: 10px for inputs, 12–14px for small tiles, 22px for product cards and 24px for large panels and the booking photo. The mobile menu panel rounds only its bottom corners (0 0 20px 20px). Photography is clipped inside rounded containers and never sits full-bleed with square corners inside content.

## Components

### Buttons
Chunky, tactile pills you want to press.
- **Shape:** full pill (999px).
- **Primary:** Kivart Rose fill, white 600–700 text, 14px 24px padding, at least 44–48px tall. Darkens to Rose Deep on hover.
- **Outline:** white or transparent fill with a 1.5px Kivart Rose border and rose text. Used for second actions beside a primary.
- **Festive:** Marigold fill with Maroon Deep 700 text. Only inside festive sections.
- **On dark or video:** translucent white (`rgba(255,255,255,0.18)`) with a 1px `rgba(255,255,255,0.35)` border and a backdrop blur, for the hero play and pause controls.
- **Focus:** 2px Kivart Rose outline at a 2px offset (white on dark grounds).

### Chips
- **Idle:** white fill, 1px Chip Stroke border, Ink text at 13–14px, 7px 14px padding, at least 38px tall.
- **Selected:** Blush Wash fill, 1.5px Kivart Rose border, Rose Deep 600 text with a leading ✓, and `aria-pressed="true"`.
- **Active filter pill:** removable (label + ×), Blush Wash, and these sit in a row above results.
- **Ritual tabs (festive):** the same shape in marigold. Selected uses a solid Marigold fill on Maroon.

### Cards / Containers
- **Corner Style:** 22px (product cards), 24px (panels).
- **Background:** Paper White on Showroom Floor.
- **Shadow Strategy:** none; see the Only-What-Floats Rule.
- **Border:** 1px Blush Line.
- **Media:** image area on top, clipped by the card; placeholder ground is Blush Mist or #EED7DD with a muted caption when there's no photo.
- **Internal Padding:** 14–24px.

### Inputs / Fields
- **Style:** 42px tall, 1px Blush Stroke border, 10px radius, 0 12px padding, 14px text. The label sits above in 13px 600.
- **Error:** a single Error Red 13px message under the group, saying what to add ("Add your name, phone and a date so we can confirm.").
- **Remembered details:** a small check-marked note with a "Not you? Clear them" link when fields are pre-filled from this device.

### Navigation
- **Header:** sticky white bar, 1px Blush Line bottom border plus Header rest shadow. The logo and an uppercase 11px tagline (0.22em tracking) sit left; text links are 15px 500 Ink and turn rose on hover; the primary pill CTA sits right.
- **Mobile (≤900px):** a 44px menu button with a 12px radius opens a full-width panel of 16px links divided by Blush Hairline, ending in a full-width pill CTA. The current page is shown in Kivart Rose 600.
- **Footer:** Ink ground with Ink Fog text; links turn Rose Petal on hover; social icons are 42px outline circles that fill rose on hover.

### Eyebrow Label (signature)
A short uppercase line in Kivart Rose, 12px 800 at 0.14em tracking, above most section headings ("KIVARTKLICKS · STRAIGHT FROM OUR CAMERA ROLL"). It names the section's world before the headline makes its claim.

## Do's and Don'ts

### Do:
- **Do** keep Kivart Rose (#C22B54) as the single accent on corporate pages, and use it for actions, active states and eyebrows.
- **Do** set headlines in Poppins 800 uppercase and lead paragraphs in Poppins 300 at 16–17px with 1.6 line height.
- **Do** make every button and chip a full pill (999px) at least 44px tall (chips at least 38px).
- **Do** separate cards with 1px Blush Line borders and tone (white on #FBF4F6), not shadows.
- **Do** use real product photos, client logos and Kivart's own event footage. Show a calm Blush Mist placeholder when a product has no photo.
- **Do** use the marigold-on-maroon palette with Marcellus for Shubh Aarambh and festive occasions.

### Don't:
- **Don't** add sale badges, slashed prices, countdowns or crowded deal grids. Kivart must never look like a discount marketplace.
- **Don't** use gradient blobs, glassmorphism cards or generic SaaS-landing patterns.
- **Don't** use stock photography of offices, handshakes or models. Use real products and real events only.
- **Don't** introduce a second brand hue on corporate pages, or put Marigold on white.
- **Don't** add shadows to cards or sections that don't float.
- **Don't** use #9C8F94 or lighter greys for text on white; use Ink Muted (#6B5A60) for secondary text.
