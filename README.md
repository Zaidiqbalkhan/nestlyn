# Nestlyn — Real Estate Listings & Lead Manager

A complete, working real-estate platform that any agency can rebrand with its own name, colours, listings and agents. Buyers browse homes, search and filter, save favorites, estimate monthly payments and send inquiries — and every inquiry lands in the agency's lead pipeline, where it is tracked from first message to closed deal.

The demo ships as **Nestlyn Estates**, a fictional sample agency with sample properties, agents and leads, so you can experience the whole product immediately. All names, prices and contact details are sample data.

**Live demo:** https://nestlyn-zaidiqbalkhan.netlify.app/

![Nestlyn homepage](docs/screenshot-home.png)

![Nestlyn agency dashboard](docs/screenshot-dashboard.png)

## Features

**Buyer side**
- Hero search with Buy / Rent tabs (the pattern used by Compass and Sotheby's International Realty)
- Listing grid with photo-first cards: price, beds / baths / area, neighbourhood, save-to-favorites, listing agent
- Search + filters: city, property type, price band, minimum bedrooms, and five sort orders — with a friendly empty state
- Property detail pages: photo gallery with thumbnails, key facts, amenities, view counter, similar homes
- Sticky agent card with an inquiry form (validated) — the "instant lead card" pattern
- Favorites that persist in the browser after reload
- Mortgage / EMI calculator with live sliders (price, down payment, rate, term), principal-vs-interest breakdown, and the option to start from any listed home's price

**Agency side**
- Dashboard: active listings, new leads, total views, deals closed — all updating live as data changes
- Lead pipeline: New → Contacted → Visit Scheduled → Closed, with status filters, search and delete
- Add-listing form with validation and cover-photo picker; new listings appear on the public homepage instantly
- Mark listings sold / rented (and reactivate); status reflects everywhere
- One-click reset back to the original sample data

## Run it locally (2 minutes)

**Prerequisites:** [Node.js](https://nodejs.org) 20 or newer (includes npm). Nothing else — no database, no API keys, no backend.

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173). Explore, send an inquiry from any listing, then open **Agency → Leads** to see it arrive.

### Production build

```bash
npm run build     # type-checks, then builds into dist/
npm run preview   # serves the production build locally
```

The `dist/` folder is a fully static site — it can be hosted on Netlify, Vercel, GitHub Pages, or any web server. Property photos are bundled in `public/images/`, so the site works completely offline once built.

## Run it with Docker

If you prefer containers (no Node.js install needed):

```bash
docker compose up --build
```

Then open http://localhost:8080. Stop it with `docker compose down`.

The image is a two-stage build: Node compiles the site, then nginx serves the static files (see `Dockerfile`, `docker-compose.yml`, `nginx.conf`).

## Tech stack

| Layer | Choice | Version |
| --- | --- | --- |
| UI | React | 19.3.1 |
| Language | TypeScript | 7.0.2 |
| Build tool | Vite | 8.4.4 |
| Styling | Tailwind CSS | 4.3.5 |
| Icons | Lucide (`lucide-react`) | 1.93.0 |
| Fonts | Playfair Display (headings) + Inter (UI), via Fontsource | 5.3.x |

## Design notes

The design follows professional real-estate conventions rather than a generic dashboard template:

- **Premium agency identity** (Sotheby's / Christie's / Fine & Country pattern): deep navy with a restrained brass accent, serif display headings, generous whitespace, photography doing the talking. Navy signals trust; gold is used sparingly as an accent, never as a background wash.
- **Hero search first** (Compass pattern): Buy/Rent tabs and one search box over a full-width property photo — the single most important action on the page.
- **Listing card as a decision surface** (Zillow / Redfin pattern): large photo, status badge, prominent price, exactly three facts (beds, baths, area), a save button that works without login, and the listing agent on the card.
- **Progressive filters**: the four filters buyers actually use (city, type, price, beds) in one toolbar above the results, plus sort.
- **Detail page structured like a decision**: gallery first, price and three facts above the fold, then description, amenities, monthly-payment estimate, and a sticky agent + inquiry card that never scrolls away.
- **Agency side designed like a CRM, not a portal**: dense tables, status pills, pipeline bars and live summary numbers.
- One disciplined icon set (Lucide, consistent stroke), hairline borders, no decorative gradients or glass effects.

## How data works in this demo — honest limits

- There is **no backend and no database** in this demo. Seed data lives in `src/lib.ts`; anything you change (favorites, leads, new listings, sold status, view counts) is stored in your browser's `localStorage` under the key `nestlyn-state-v1`. Clearing site data, or pressing **Reset sample data** on the dashboard, restores the original set.
- Because storage is per-browser, two people opening the site see independent copies. Inquiries do not send email — they create leads in the local pipeline so the full flow can be experienced.
- Agent phone numbers/emails and all listings are fictional sample data. Property photos are royalty-free images from Unsplash, bundled locally.

## Taking it live for a real agency

The front end is structured so a real backend drops in cleanly:

- **Database:** PostgreSQL (e.g. Supabase or Neon) with Prisma ORM. Core tables: `properties`, `agents`, `leads`, `favorites` (plus `users` for buyer accounts and `agencies` for multi-tenant branding).
- **Photos:** upload to Cloudinary or Supabase Storage; store URLs on the property row (the add-listing photo picker becomes a file upload).
- **Auth:** agency staff sign in to the back office; buyers optionally create accounts to sync favorites across devices.
- **Notifications:** email/WhatsApp alert to the agent when a new lead arrives; the lead pipeline already models the workflow.
- **Rebranding:** agency name, logo, navy/brass palette and fonts are centralised in `src/App.tsx` and the `@theme` tokens in `src/index.css` — a rebrand is a small, contained change.

## Project structure

```
src/
  lib.ts              Types, formatting helpers, seed data
  store.tsx           App state + localStorage persistence + toasts
  components/         PropertyCard, shared UI (avatars, pills, fields, toasts)
  views/              Home, Detail, Favorites, Calculator, Agency (dashboard/leads/add)
  App.tsx             Header, footer, view routing
public/images/        Bundled property photography (works offline)
Dockerfile            Two-stage production image (Node build → nginx)
docker-compose.yml    One-command local run on port 8080
```

---

Built by **Zaid Iqbal Khan** — portfolio: https://zaidiqbalkhan.netlify.app/ · LinkedIn: https://www.linkedin.com/in/zaid-iqbal-khan/

If this project helped you, a star on the repository is appreciated.

© Zaid Iqbal Khan. All rights reserved.
