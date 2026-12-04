# GenValue Labs

**Practical AI solutions built for your team, not slide decks.**

GenValue Labs designs, prototypes, and ships **custom AI workflows**, **autonomous agents**, and **executive bootcamps** for product teams and operators. We help you pick the right model for each step, wire it into the tools you already use, and ship with guardrails your security team can sign off on.

**Contact:** [genvaluelabs@gmail.com](mailto:genvaluelabs@gmail.com) · New Haven · Remote worldwide

**Repository (canonical):** [github.com/genvaluelabs-a11y/genvaluelabs](https://github.com/genvaluelabs-a11y/genvaluelabs)

```bash
git clone https://github.com/genvaluelabs-a11y/genvaluelabs.git
cd genvaluelabs
bun install && bun run dev
```

Contributions: fork [sujithputta02/genvaluelabs](https://github.com/sujithputta02/genvaluelabs), branch, then open a pull request into `genvaluelabs-a11y/genvaluelabs` (`main`).

---

## What this site is

This repository powers the **GenValue Labs** marketing experience: the landing page, inquiry flows, and interactive companion that explains how Labs works.

| Area | What visitors see |
| --- | --- |
| **Hero** | Positioning, CTAs, and a live **AI Solutions** demo (Nova / Forge / Sentry lanes) |
| **Showcase** | Selected deployments and product-style walkthroughs |
| **Capabilities** | Internal copilots, document intelligence, customer workflows, ops automation |
| **Process** | Discover → Architect → Ship & Enable |
| **Inquire** | Bootcamp and live-demo lead capture |
| **FAQ** | Solutions, security, bootcamps, timeline |
| **Companion** | Three Lottie mascots in the bottom-right; tap or switch tabs for a guided tour |
| **Contact** | `/contact` — demo and bootcamp forms |
| **Legal** | `/privacy-policy`, `/terms-of-service` |

**Preview mascots only:** `/mascots` (noindex) — hover and segment playback for Nova, Forge, Sentry.

---

## The Labs agents (mascots)

| Agent | Role | What they represent on the site |
| --- | --- | --- |
| **Nova** | Thinks & discovers | Mapping workflows and choosing the right AI for each task |
| **Forge** | Builds & creates | Agents, integrations, and automations your team runs on |
| **Sentry** | Protects & ensures | Data boundaries, evals, and compliance before anything ships |

Animations are **Lottie** (canvas player, no Rive runtime). Source art lives under `design/rive/genvalue-mascots/`; JSON is built with:

```bash
node design/lottie/build-mascots.mjs
```

See [`design/lottie/README.md`](design/lottie/README.md) for markers (`idle`, `hoverIn`, `hoverLoop`, `hoverOut`) and tuning.

---

## Tech stack (Labs UI)

| Layer | Choice |
| --- | --- |
| Framework | [Next.js](https://nextjs.org) (App Router), React, TypeScript |
| Styling | Tailwind CSS v4 (`@theme` in `src/app/globals.css`) |
| Motion | Framer Motion (respects `prefers-reduced-motion`) |
| Mascots | `lottie-web` light canvas renderer |
| Fonts | DM Sans (UI), Space Grotesk / Kalam where used in Labs chrome |

Key copy and mascot data: [`src/lib/constants.ts`](src/lib/constants.ts) (`LABS`, `LABS_MASCOTS`).

---

## Local development

**Prerequisites:** [Bun](https://bun.sh) or Node.js 20+

```bash
bun install
cp .env.example .env.local   # fill only what your features need
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) for the Labs home page.

```bash
bun run build
bun run start
bun run lint
```

### Production (Vercel + Render)

Full checklist: **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)**

- **Vercel** — root Next.js app; set Brevo env vars for `/contact` and Labs inquiry API.
- **Render** — `backend/` via `render.yaml`; set `FRONTEND_URL`, `DATABASE_URL`, Firebase, Brevo, Cloudinary.

---

## Project layout (Labs-focused)

```
src/
  app/
    page.tsx              # Labs landing
    contact/              # Lead forms
    mascots/              # Mascot preview
  components/
    sections/labs/        # Hero, showcase, capabilities, FAQ, companion, …
    layout/               # Labs navbar, footer, mascots animation
  lib/constants.ts        # LABS + LABS_MASCOTS
public/animations/mascots/   # nova.json, forge.json, sentry.json
design/lottie/               # Converter + README
design/rive/genvalue-mascots/ # RML source for mascots
```

---

## Brand

- **Name:** GenValue Labs  
- **Tagline:** Practical AI solutions built for your team, not slide decks  
- **Primary CTA:** Work with Labs → `#inquire`  
- **Accent palette:** Navy `#0D1B2A`, blue `#2563EB`, emerald `#10B981`, gold `#F59E0B`, Labs cream `#FFF5EB`

---

<<<<<<< HEAD
© GenValue Labs
=======
© GenValue Labs
>>>>>>> labs-upstream/main
