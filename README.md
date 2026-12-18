# Crimson_Monograph_Portfolio — Personal Portfolio of Ishan Kumar

> *Code ships. Invariants endure.*

**Live Website:** [**https://ishan-kumar.netlify.app/**](https://ishan-kumar.netlify.app/) · **GitHub:** [`@Allmight-456`](https://github.com/Allmight-456) · **LinkedIn:** [`in/ishan-kumar-`](https://www.linkedin.com/in/ishan-kumar-/)

<p align="center">
  <a href="https://ishan-kumar.netlify.app/" target="_blank" rel="noopener noreferrer">
    <img src="docs/screenshots/01-hero.jpg" alt="Crimson Monograph — Ishan Kumar Portfolio Hero (click to open live site)" width="100%" />
  </a>
  <br />
  <sub><em>Click the preview above — or any chapter plate below — to visit the live portfolio at <a href="https://ishan-kumar.netlify.app/"><strong>ishan-kumar.netlify.app</strong></a>.</em></sub>
</p>

**Crimson Monograph** is the personal portfolio and interactive exhibition of **Ishan Kumar** — **AI Engineer** and **Senior Technical Solutions Engineer** in Bengaluru, India. Built as a four-chapter *Venetian Crimson & Archival Cream* digital monograph, it pairs production systems engineering, agent harnesses, and distributed-systems reliability with the personal lenses that shape how he builds: **world history** (Greece, Rome, Byzantium, India, and America), **literature** (Franz Kafka & Fyodor Dostoevsky), **Japanese anime**, and **4-3-3 tactical football**.

---

## Visual Tour *(Click Any Plate to Open Live Site)*

<table>
  <tr>
    <td width="33.3%" valign="top">
      <a href="https://ishan-kumar.netlify.app/" target="_blank" rel="noopener noreferrer">
        <img src="docs/screenshots/02-topologies.jpg" alt="Chapter II — Production Architecture Topologies & Matchday 4-3-3" width="100%" />
      </a>
      <br />
      <strong>Ch II · Architecture Topologies</strong><br />
      <sub>5-column vertical hover switcher, live DAG inspection &amp; Matchday 4-3-3 pitch lens.</sub>
    </td>
    <td width="33.3%" valign="top">
      <a href="https://ishan-kumar.netlify.app/" target="_blank" rel="noopener noreferrer">
        <img src="docs/screenshots/03-codebase-spine.jpg" alt="Chapter III — Shipped Codebase Spine" width="100%" />
      </a>
      <br />
      <strong>Ch III · Codebase Spine</strong><br />
      <sub>Fixed-height 3D page-turn archive synced with GitHub via hourly ISR.</sub>
    </td>
    <td width="33.3%" valign="top">
      <a href="https://ishan-kumar.netlify.app/" target="_blank" rel="noopener noreferrer">
        <img src="docs/screenshots/04-hagia-sophia-lenses.jpg" alt="Chapter IV — Hagia Sophia & Cultural Lenses" width="100%" />
      </a>
      <br />
      <strong>Ch IV · History, Literature &amp; Craft</strong><br />
      <sub>Bayer halftone Hagia Sophia, Five Empires skyline &amp; Japanese anime / 4-3-3 plates.</sub>
    </td>
  </tr>
</table>

---

## Chapters & Interactive Architecture

| Chapter | Focus | Key Mechanics |
| :--- | :--- | :--- |
| **I · Portrait & Thesis** | AI Engineer identity & core systems positioning | Sticky `132vh` 3D depth-peel stage (GSAP ScrollTrigger + Lenis), mouse-reactive Canvas2D **4×4 Bayer halftone** portrait shader (`Crimson Ink` / `Hinokami Ember` / `Code Glyphs`), opposing parallax layers |
| **II · Production Architecture Topologies** | Flagship architectures & engineering stack | 5-column full-width vertical hover arena (`Rasputin_Loop`, `Amadeus`, `TicketFlow`, `Emergent Prod RCA`, `Matchday 4-3-3` pitch morph), ±4° 3D cursor tilt, hover/click node inspection, tabbed proof-anchored Stack Observatory |
| **III · Shipped Codebase Spine** | Live GitHub-synced open-source monograph archive | Equal-width `VOL. 01`–`06` book spine rack with hover-glide selection, 3D `rotateY` page-turn spread (`0px` layout shift), hourly GitHub ISR sync |
| **IV · Beyond Code — History, Fiction & Craft** | Worldview, historical perspective, anime & AI craft | Expanding curved-window **Renaissance Arch Reveal**, halftone **Hagia Sophia Palace**, custom Five Empires skyline SVG & 3D plaques (Kafka/Dostoevsky, History, Anime × 4-3-3), 3-panel **Shoji Split Stage** |
| **Chrome & Overlays** | Navigation & structural telemetry | Top Masthead (`EXHIBITION \| TL;DR` brief modal, `ROLES` 3D Renaissance folio drawer, `GitHub`, `CONTACT`, `印 GRID` Blueprint X-Ray Overlay) and magnetic right-edge chapter rail (`I–IV`) |

---

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, hourly ISR `revalidate = 3600`, `devIndicators: false`)
- **UI & Typography:** React `19.3`, TypeScript `5.9`, Tailwind CSS v4, `Cormorant Garamond`, `Shippori Mincho`, `Plus Jakarta Sans`, `JetBrains Mono`
- **Motion & Graphics:** `motion` (Framer Motion v15), `gsap` + `ScrollTrigger`, `lenis`, custom Canvas2D Bayer dithering engine
- **Validation & Tests:** `zod`, `vitest`, `eslint` (`eslint-config-next`)

---

## Local Development & Verification

```bash
npm install
npm run dev       # http://localhost:3000
npm test          # Vitest contract & helper checks
npm run lint      # ESLint check
npm run build     # Production Next.js build
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the component and data layout.

---

## Netlify Deployment Notes

[netlify.toml](netlify.toml) configures `npm run build` with Next.js App Router runtime support (`.next` publish directory, Node `22`).

Optional environment variables in **Netlify Site settings → Environment variables**:

- `GITHUB_TOKEN`: avoids GitHub REST unauthenticated rate limits (`60 req/hr`) during hourly ISR sync for book spine stars and push timestamps.
- `REVALIDATE_SECRET`: authorizes on-demand cache invalidation via `POST /api/revalidate`.
- `PORTFOLIO_REDACT_TERMS`: optional comma-separated terms scrubbed from fetched repository descriptions at ISR time.
