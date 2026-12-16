---
name: seven-folder-media
description: Enforces the Nature Nest In 7-folder image pipeline: Vite import.meta.glob loading across the exact room/grounds folders, contextual (non-gallery) distribution across real UI touchpoints, deduping adjacent repeats while preserving intentional focal reuse, and responsive aspect-ratio framing.
---

# Seven-Folder Media Pipeline (Nature Nest In)

Use this skill when sourcing, mapping, or rendering property images.

## Source Folders (exact)
Load dynamically via Vite `import.meta.glob` across these folders under `src/assets/nature-nest/`:
- `2 members/` (9)
- `3 members/` (3)
- `4 members/` (3)
- `balcony/` (3)
- `building/` (2)
- `campfire sitting/` (2)
- `outer sitting/` (4)

Normalize to typed, deterministic arrays per folder (sort by filename). Centralize in `src/data/propertyImages.ts`; components consume curated folder arrays, never ad-hoc globs.

## Contextual Distribution (no gallery dumps)
- **Never** render a filter bar, category tabs/count badges, or a photo-wall/masonry gallery grid.
- Distribute images across real functional touchpoints:
  - Hero / sanctuary / philosophy: `building/`, `outer sitting/`
  - Double Room card + dossier: `2 members/`
  - King Room with Balcony card + dossier: `3 members/` + `balcony/`
  - Family Suite card + dossier: `4 members/`
  - Grounds & experiences / day-cycle / house moments: `campfire sitting/`, `outer sitting/`, `balcony/`, `building/`
- Map every file in the 7 folders to a specific section/suite/experience so zero folder images are unused.

## Deduping & Reuse Rules
- No identical images side-by-side or in adjacent blocks/sections where avoidable.
- Intentional focal reuse is allowed when contextual (suite lead image reused inside its own detail drawer; nav/transition/experience preview). Encode reuse deliberately.
- Keep deterministic ordering (filename sort) before curation to prevent build jitter.

## Responsive Framing
- Use natural aspect ratios (`aspect-[16/10]`, `aspect-[4/3]`, `aspect-[4/5]`) with `object-cover object-center` (or equivalent) so mobile (375px) and desktop (1440px) frame spaces cleanly without clipping.
- Provide descriptive factual `alt` text; never empty for meaningful images.
- `loading="lazy"` for non-LCP images; keep hero/LCP imagery prioritized (`eager`/high priority only where appropriate).
- Handle missing/empty folders gracefully (no runtime crashes).
