# AGENTS.md — Nature Nest In (Auroville & Pondicherry Boutique Sanctuary)

## Project Overview
A bespoke, international-grade editorial luxury resort web experience for **Nature Nest In**, nestled near Abri in Kuilapalayam, Auroville, Pondicherry (Tamil Nadu 605101).
- **Aesthetic Direction:** Auroville architectural modernism meets quiet coastal luxury—inspired by Aman Resorts, Six Senses, and Kinfolk magazine. Unhurried, tactile, editorial, and free of generic AI/SaaS templates.
- **Verified Property Facts:**
  - **Location:** Near Abri, Kuilapalayam, Auroville, Pondicherry 605101 (`12.0069° N · 79.8106° E`)
  - **Key Proximities:** ~2.6 km to Matrimandir (Auroville), 2.79 km to Puducherry Airport (PNY), 3.93 km to Serenity Beach, 6.38 km to Sri Aurobindo Ashram, 6.8 km to White Town Seaside Promenade
  - **Check-in / Check-out:** Check-in from 12:00 PM · Check-out until 11:00 AM
  - **Accommodations (3 Signature Categories):**
    1. *Double Room* (60 m² / 646 sq. ft., Nature View, Private Balcony, Dining Area, AC, Free Wi-Fi, Max 2 Guests)
    2. *King Room with Balcony* (60 m² / 646 sq. ft., Lush Garden View, Private Balcony/Terrace, Kitchenette & Dining Table, Max 3 Guests)
    3. *Family Suite* (120 m² / 1,292 sq. ft., Expansive Garden View, King + Full Bedding, Private Lounge & Dining Area, Max 4+ Guests)
  - **Signature Grounds & Amenities:** Lush tropical garden, stone outdoor campfire & starlit lawn, artisanal coffee house, private balcony dining, free private parking, airport transfers, bicycle/car hire, pet-friendly stays (on request), 24-hour concierge.

## Tech Stack & Commands
- **Framework:** React (Vite) + TypeScript (strict mode)
- **Styling:** Tailwind CSS + CSS custom variables
- **Motion:** GSAP (`gsap`, `ScrollTrigger`, `SplitText`, `Flip`, `@gsap/react`) + Lenis smooth scroll
- **Commands:**
  - Dev: `npm run dev`
  - Build: `npm run build`
  - Lint: `npm run lint`

## Design, Typography & Media Rules (Strictly Enforced)
1. **Color Palette:**
   - Canvas: Warm Auroville Limestone (`#F6F2EA`)
   - Secondary Surface: Sun-Baked Travertine (`#EBE4D5`)
   - Primary Ink: Deep Banyan Charcoal (`#1B241E`)
   - Muted Ink: Lichen & Moss (`#5B655D`)
   - Accent: Auroville Laterite Terracotta (`#B56547`) & Aged Brass (`#9E7B4F`)
   - **BANNED:** Pure `#000000`, pure `#FFFFFF`, neon colors, SaaS glassmorphism cards, and heavy drop shadows (`shadow-xl`). Use `1px` hairline borders (`rgba(27, 36, 30, 0.14)`).
2. **Typography System:**
   - Display Headings: `Instrument Serif` (regular & italic, tight tracking `-0.025em`, `line-height: 0.92–1.05`)
   - Editorial Prose: `Lora` (`17px–18px`, `line-height: 1.75`, max `62ch`)
   - UI, Navigation, Specs & Numerals: `Hanken Grotesk` (`tabular-nums`, uppercase tracking `0.16em` on micro-labels)
3. **7-Folder Image Pipeline (`src/assets/nature-nest/`):**
   - Load dynamically via Vite `import.meta.glob` across: `2 members/`, `3 members/`, `4 members/`, `balcony/`, `building/`, `campfire sitting/`, `outer sitting/`.
   - **No gallery dumps:** never render filter bars/tabs/count badges or photo-wall/masonry gallery grids. Distribute folder images as contextual visual slots across real touchpoints (hero/sanctuary, suite cards + dossiers, day-cycle, house moments, grounds/experiences, nav/transition previews).
   - Map every file in the 7 folders to a specific section/suite/experience (zero unused). Avoid identical side-by-side/adjacent repeats; intentional focal reuse is allowed when contextual (e.g., suite lead reused in its drawer).
   - Use natural aspect ratios (`aspect-[16/10]`, `aspect-[4/3]`, `aspect-[4/5]`) with `object-cover object-center` for clean 375px-1440px framing.
4. **GSAP Architecture:**
   - Always scope inside `useGSAP()` from `@gsap/react`.
   - Sync Lenis with `gsap.ticker.add` and `ScrollTrigger.update`. Never use `anticipatePin` with Lenis.
   - Wrap scroll and pointer-only effects in `gsap.matchMedia()`. Never use `bounce` or default `power1` eases.
   - **Mobile scroll performance (strict):** Lenis/smooth-scroll runs only on desktop fine pointers (`min-width: 768px` + `pointer: fine`); mobile/coarse uses native scroll. Scope continuous scrub/parallax/clip-reveal and any `backdrop-blur` overlays to desktop-or-fine-pointer media queries; mobile gets lightweight entrance-only motion (opacity/transform). Animate GPU-friendly `transform`/`opacity` only, avoid `will-change` on every element (use `md:`/conditional only when measured), and refresh `ScrollTrigger` on resize/orientation changes.
5. **Hero availability bar (mobile):** On `<768px` keep the bar compact (`py-2.5 px-3`, tight 2-col grid, short field heights), show only essential fields (Check-in, Check-out, Guests, primary Reserve action) with `tabular-nums` and no wrapping/overflow at 375px; preserve full desktop layout at `md+`.

## Verification
- Run `npm run build` at the end of every prompt to guarantee zero TypeScript or bundling errors.