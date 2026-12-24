# ARCHITECTURE.md — *Crimson Monograph* Technical Specification

Last updated: `2026-12-24`
Stack: **Next.js 16.5.3 (App Router, ISR 3600s, `devIndicators: false`)** · **React 19.3** · **TypeScript 5.9** · **Tailwind CSS v4** · **Motion 15** · **GSAP + ScrollTrigger** · **Lenis** · **Zod** · **Vitest**

---

## 1. Repository Layout

```text
netlify.toml                       # Netlify build config (npm run build, .next, Node 22)
next.config.ts                     # Sets reactStrictMode: true, devIndicators: false, image formats
public/art/
  hagia-sophia-dome.jpg            # Source engraving; 2D fallback in Ch IV
  ishan-cutout.png                 # Studio cutout; 2D fallback in Ch I; source photo for models/ishan.glb
  hero-still.webp · hero-still-tall.webp  # Render of the opening shot, shown until WebGL is ready
  vermilion-loom.jpg               # Intricate architectural print overlaid subtly inside Shoji Panel 01 background
src/
  components/
    PortfolioShell.tsx             # Hover-intent coordinator (100ms/120ms open + 320ms panel grace timers)
    fx/ChapterTransition.tsx       # Dual-edge RenaissanceArchReveal, PerspectiveStageReveal & GoldHorizonBeam
    chrome/
      Masthead.tsx                 # Expanded hover-apron nav: EXHIBITION | TL;DR | ROLES | GitHub↗ | CONTACT | 印 GRID
      BlueprintOverlay.tsx         # 12/8/4-col drafting grid synced via resolveActiveChapterId + passive 500ms pulse
      ChapterRail.tsx              # Magnetic right-edge I–IV rail with viewport-threshold scrollspy
      Sheet.tsx                    # Shared paper sheet: backdrop, slide-in, Esc to close
      CareerDrawer.tsx             # Roles, earlier timeline and certificates, from the right
      ExecutiveIndexOverlay.tsx    # TL;DR: shelf of spines, roles, live apps, tools, certificates
    hero/HeroFilm.tsx              # Ch I: scroll track, titles and live pixel samples over the 3D film
    tactics/TacticalArena.tsx      # Ch II: 5-column vertical-hover switcher + persistent Matchday 4-3-3 pitch lens + Stack Observatory
    tactics/TopologyStage.tsx      # Ch II: 3D board host, label buttons pinned to the service blocks, SVG fallback
    archive/BookArchive.tsx        # Ch III: shelf, timeline and reading panel
    mind/ChurchStage.tsx           # Ch IV: 3D Hagia Sophia host
    mind/WorldviewSplit.tsx        # Ch IV: Arch-revealed Hagia Sophia + 3 patterned plaques + Shoji Split Stage
    career/ColophonFooter.tsx      # Carbon Ink closing Colophon ("Code ships. Invariants endure.")
  three/                           # Scenes; imported dynamically so three.js stays out of the first load
    stage.ts · useScene.ts         # Canvas lifecycle, pausing, adaptive resolution, lazy mount
    kit.ts · orbit.ts              # Shared materials/loaders, drag-to-turn
    hero/                          # film (camera, light, staged load), gallery (room), papers (paintings),
                                   #   networkBall, lectureBook, props (desk), formation (hand-over to Ch II)
    board/ · books/ · church/      # Ch II, Ch III, Ch IV scenes
  content/archive.ts               # 13 archive volumes and their cover themes
  content/facts.ts                 # CULTURAL_LENSES, WORLD_HISTORY_ERAS, AI_CRAFT_PANEL, FORMATIONS, SITE_META
  lib/
    chapters.ts                    # Shared CHAPTERS metadata and resolveActiveChapterId() helper
    github.ts                      # Hourly ISR GitHub snapshot fetcher & sanitizer
    halftone.ts                    # Canvas2D 4×4 Bayer dithering helpers
```
