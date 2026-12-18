# ARCHITECTURE.md — *Crimson Monograph* Technical Specification

Last updated: `2026-12-18`
Stack: **Next.js 16.5.3 (App Router, ISR 3600s, `devIndicators: false`)** · **React 19.3** · **TypeScript 5.9** · **Tailwind CSS v4** · **Motion 15** · **GSAP + ScrollTrigger** · **Lenis** · **Zod** · **Vitest**

---

## 1. Repository Layout

```text
netlify.toml                       # Netlify build config (npm run build, .next, Node 22)
next.config.ts                     # Sets reactStrictMode: true, devIndicators: false, image formats
public/art/
  hagia-sophia-dome.jpg            # Engraved porphyry-crimson Hagia Sophia dome rendered via dotted halftone in Ch IV
  ishan-cutout.png                 # Studio cutout portrait rendered via Canvas2D Bayer halftone in Ch I Hero
  vermilion-loom.jpg               # Intricate architectural print overlaid subtly inside Shoji Panel 01 background
src/
  components/
    PortfolioShell.tsx             # Hover-intent coordinator (100ms/120ms open + 320ms panel grace timers)
    fx/ChapterTransition.tsx       # Dual-edge RenaissanceArchReveal, PerspectiveStageReveal & GoldHorizonBeam
    chrome/
      Masthead.tsx                 # Expanded hover-apron nav: EXHIBITION | TL;DR | ROLES | GitHub↗ | CONTACT | 印 GRID
      BlueprintOverlay.tsx         # 12/8/4-col drafting grid synced via resolveActiveChapterId + passive 500ms pulse
      ChapterRail.tsx              # Magnetic right-edge I–IV rail with viewport-threshold scrollspy
      CareerDrawer.tsx             # Right-sliding 3D Folio drawer (hover-intent friendly) for Roles & 2026 Certs
      ExecutiveIndexOverlay.tsx    # Smooth animated TL;DR brief modal (hover-intent + click pin + backdrop/Esc close)
    hero/HeroEdition.tsx           # Ch I: Sticky 132vh 3D peel Hero + single-role thesis + window-tracked portrait dots
    tactics/TacticalArena.tsx      # Ch II: 5-column vertical-hover switcher + persistent Matchday 4-3-3 pitch lens + Stack Observatory
    volumes/VolumesMonograph.tsx   # Ch III: Symmetric 3D Spine Archive host
    shelf/BookSpineShelf.tsx       # Equal-width spines with 110ms hover page-turn + locked 0px height jump
    mind/WorldviewSplit.tsx        # Ch IV: Arch-revealed Hagia Sophia + 3 patterned plaques + Shoji Split Stage
    career/ColophonFooter.tsx      # Carbon Ink closing Colophon ("Code ships. Invariants endure.")
  content/facts.ts                 # CULTURAL_LENSES, WORLD_HISTORY_ERAS, AI_CRAFT_PANEL, FORMATIONS, SITE_META
  lib/
    chapters.ts                    # Shared CHAPTERS metadata and resolveActiveChapterId() helper
    github.ts                      # Hourly ISR GitHub snapshot fetcher & sanitizer
    halftone.ts                    # Canvas2D 4×4 Bayer dithering helpers
```
