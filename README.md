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

## Editions

| Edition | Tag | What it is |
| :--- | :--- | :--- |
| **3D** (current) | [`v3.0.0-3d`](https://github.com/Allmight-456/Crimson_Monograph_Portfolio/tree/v3.0.0-3d) | Real-time three.js scenes: painted marble bust, paper gallery, service-block topologies, bookshelf, Hagia Sophia |
| **2D** | [`v2.0.0-2d`](https://github.com/Allmight-456/Crimson_Monograph_Portfolio/tree/v2.0.0-2d) | The original flat edition: halftone portrait, SVG diagrams and static plates |

---

## Visual Tour *(Click Any Plate to Open Live Site)*

<table>
  <tr>
    <td width="33.3%" valign="top">
      <a href="https://ishan-kumar.netlify.app/" target="_blank" rel="noopener noreferrer">
        <img src="docs/screenshots/02-topologies.jpg" alt="Chapter II — architecture topologies as glowing service blocks on a marble pitch" width="100%" />
      </a>
      <br />
      <strong>Ch II · Architecture Topologies</strong><br />
      <sub>Each system as service blocks on a marble pitch (databases, gates, locks, racks): drag to turn, pick one, or switch to 4-3-3.</sub>
    </td>
    <td width="33.3%" valign="top">
      <a href="https://ishan-kumar.netlify.app/" target="_blank" rel="noopener noreferrer">
        <img src="docs/screenshots/03-codebase-spine.jpg" alt="Chapter III — thirteen repositories as bound volumes" width="100%" />
      </a>
      <br />
      <strong>Ch III · The Shipped Archive</strong><br />
      <sub>Thirteen repositories, each with its own cover. Pull a spine and the book opens.</sub>
    </td>
    <td width="33.3%" valign="top">
      <a href="https://ishan-kumar.netlify.app/" target="_blank" rel="noopener noreferrer">
        <img src="docs/screenshots/04-hagia-sophia-lenses.jpg" alt="Chapter IV — Hagia Sophia & Cultural Lenses" width="100%" />
      </a>
      <br />
      <strong>Ch IV · History, Literature &amp; Craft</strong><br />
      <sub>Hagia Sophia, built in code and assembled course by course as you scroll.</sub>
    </td>
  </tr>
</table>

---

## Chapters & Interactive Architecture

| Chapter | Focus | Key Mechanics |
| :--- | :--- | :--- |
| **I · Opening** | Identity and thesis | One continuous camera move over a `460svh` track, always pulling back: a still life around a painted marble bust of Ishan (colour over stone, as Roman workshops did it), a football drawn as a neural network and a book whose pages compute softmax temperature and a KV cache live; then back through a hall hung with ten AI papers, until Chapter II's service blocks rise from the floor. A pre-rendered still covers the load |
| **II · Production Architecture Topologies** | Flagship architectures and engineering stack | Four systems (`Rasputin_Loop`, `Amadeus`, `TicketFlow`, `Emergent Prod RCA`) as lacquer, brass and light: each service is a shape that says what it does, on a marble pitch with pulsing links; a 4-3-3 view passes a ball along the real edges; tabbed Stack Observatory |
| **III · The Shipped Archive** | Open-source work, GitHub-synced | Curved shelf of 13 volumes with covers printed at runtime from `src/content/archive.ts`; drag, arrow keys or timeline; the chosen book opens with bending pages; hourly GitHub ISR |
| **IV · Beyond Code — History, Fiction & Craft** | Worldview, history, anime and AI craft | Procedural 3D **Hagia Sophia** that assembles on scroll and turns on drag, Five Empires skyline, plaques, 3-panel **Shoji Split Stage** |
| **Chrome & Overlays** | Navigation & structural telemetry | Top Masthead (`EXHIBITION \| TL;DR` one-page brief, `ROLES` sheet, `GitHub`, `CONTACT`, `印 GRID` Blueprint X-Ray Overlay) and magnetic right-edge chapter rail (`I–IV`) |

---

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, hourly ISR `revalidate = 3600`, `devIndicators: false`)
- **UI & Typography:** React `19.3`, TypeScript `5.9`, Tailwind CSS v4, `Cormorant Garamond`, `Shippori Mincho`, `Plus Jakarta Sans`, `JetBrains Mono`
- **3D:** `three` (plain, no wrapper), loaded per chapter as it nears the viewport; pauses off screen, lowers resolution on slow GPUs, respects reduced motion, and falls back to 2D without WebGL. Asset credits: [`public/models/CREDITS.md`](public/models/CREDITS.md)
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
