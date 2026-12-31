# PAM Tiles Park · PAM Elegante · website

A showroom website for PAM Tiles Park (Kothamangalam, Cheruvattoor, Adimali, Mala) and PAM Elegante (Pala), Kerala. Visitors discover surfaces online, then enquire on WhatsApp or visit the showroom. There are no online prices and no checkout.

Built with Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, Motion, Lucide, Zod, React Hook Form and Supabase (optional).

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # calculator, WhatsApp encoding and perspective math
npm run typecheck
npm run lint
npm run build && npm start
```

No environment variables are needed for the demo. Copy `.env.example` to `.env.local` to configure the site URL and Supabase.

## What is real and what is a placeholder

| Content | Status | Where to change it |
|---|---|---|
| Business name, GSTIN, registered address, phones, map location | From the public-source research dossier, **not yet confirmed by PAM** | `src/data/business.ts` (set `verified: true` once confirmed) |
| Branches (Kothamangalam, Cheruvattoor, Adimali, Mala, Pala) | From the 2022 PAM channel branch list and map listings, **2026 status unconfirmed** | `src/data/business.ts` → `branches` (`show`, `verified`) |
| Opening hours | Not found in public sources; the site says so | `src/data/business.ts` → `hours` |
| WhatsApp number | Uses 80866 00657 from the PAM channel, **confirm it is on WhatsApp** | `src/data/business.ts` → `phone.whatsapp` |
| Logo | Neutral placeholder mark (`public/logo/pam-mark.svg`) | Replace `public/logo/mark-*.png`, `mark-mono-412.webp`; set `logoIsPlaceholder: false` |
| Brands (Kajaria, RAK Ceramics, Somany, Johnson, Essco; Franke Faber hidden) | "Named in public dealer listings" only. No logos, no authorisation claims | `src/data/brands.ts` (`relationship`, `logo`, `show`) |
| Sanitaryware catalogue | Bundled Jaquar customer-guide data, labelled as a reference catalogue | `src/data/sanitaryware.json` or the admin |
| Featured person (homepage portrait) | Hidden; no PAM person confirmed | `src/data/business.ts` → `featuredPerson` |
| Products | **17 illustrative samples**, `isDemo: true`, labelled "Sample". No brands, codes, prices or specs | `src/data/demo-products.ts`, or the admin once Supabase is on |
| Photography | Unsplash (free commercial licence) and Kerala/Chettinad heritage photos from Wikimedia Commons (CC BY-SA, self hosted in `public/kerala`, credited on `/credits`). Illustrative, not PAM projects | `src/data/images.ts`, `src/data/credits.ts` |
| Showroom photos | None yet. Sections say "Showroom photography to follow" | `src/data/business.ts` → `showroomPhotos` |
| Customer reviews | None. The homepage section is hidden until reviews are added | `src/data/reviews.ts` (verified reviews with consent only) |
| Instagram | Hidden until a real handle is given | `src/data/business.ts` → `social.instagram` |
| Privacy and terms | Drafts for the owner to review | `src/app/privacy`, `src/app/terms` |

The admin overview (`/admin`) shows a live "Before publishing" checklist built from these flags.

## Features

- **Homepage**: hero, studio intro, explore by space, word by word tagline, collections, tools, inspiration gallery with lightbox, brands, reviews, showroom with map.
- **Catalogue** `/collections`: search, collection, space, finish, size and brand filters, sorting, filters kept in the URL, mobile filter sheet, empty state. Detail pages at `/collections/[slug]` with related surfaces and an enquiry bar on phones.
- **WhatsApp enquiries**: general, product, showroom visit, bulk or commercial, and quotation. Visitors review the exact message before WhatsApp opens. Messages are built in `src/lib/whatsapp/messages.ts` and URL encoded with `encodeURIComponent`.
- **Tile calculator** `/tile-calculator`: mm, cm, m and ft, mixed units allowed, wastage allowance, rounding guarded against floating point error, quotation hand off. Formula and tests in `src/lib/calculations/`.
- **My Space** `/my-space`: **a prototype, labelled as one.** The visitor outlines the floor by hand; the tile pattern is projected onto it with a perspective transform (CSS `matrix3d`) in the browser, keeping the room's shadows. Photos never leave the device. Side by side comparison, save and quotation. Automatic floor detection can be added later behind the `SurfaceDetector` interface in `src/lib/visualizer/detector.ts`.
- **Saved surfaces** `/wishlist`: stored in the browser, sent to the showroom in one message.
- **Admin** `/admin`: see below.
- SEO metadata, Open Graph image, sitemap, robots, JSON-LD (store and FAQ), custom 404 and error pages, skip link, focus styles, reduced motion support.

## Admin and Supabase

Without Supabase the admin is a **read only demo**: it shows the sample catalogue, the setup steps and the publishing checklist. No data is stored, and enquiries go straight to WhatsApp.

To switch it on:

1. Create a Supabase project (Mumbai region is closest).
2. Apply `supabase/migrations/20250101000000_init.sql`, then `supabase/seed.sql`. This creates the tables (products, product images, categories, brands, inspiration, homepage banners, featured collections, enquiries, staff), the `surfaces` storage bucket and Row Level Security policies.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel **before building**. The site only ever uses the anon key; the database rules decide what each request can do. Never add the service role key.
4. Create staff in Supabase (Authentication → Users, invite only) and insert each user id into `public.staff`. There is no public sign up.
5. Add real products in `/admin/products`, publish them, then set `CATALOGUE_SOURCE=supabase` so the public site reads from the database.

Working today with Supabase: staff sign in, products (create, edit, publish, delete, image upload), and the enquiry log with status updates. Categories, brands, inspiration and homepage banners have tables and access rules, but are edited in the Supabase table editor for now; the public site reads them from `src/data`.

Security notes: `/admin` is protected by the proxy (`src/proxy.ts`), by a server side staff check on every page and action (`src/lib/supabase/auth.ts`) and by RLS in the database. `/api/enquiries` validates input with Zod, checks the origin, limits payload size, uses a honeypot and a small in memory rate limit (per server instance; use a shared store such as Upstash if abuse appears).

## Deploying to Vercel

1. Push to a Git repository and import it in Vercel.
2. Set `NEXT_PUBLIC_SITE_URL` to the final domain (used for canonical links, Open Graph and product links in WhatsApp messages).
3. Optionally add the Supabase variables above.

## Project layout

```
src/
  app/            routes (home, collections, inspiration, showroom, about, my-space,
                  tile-calculator, wishlist, admin, api/enquiries, privacy, terms)
  components/     UI grouped by feature (hero, home, products, collections, enquiry,
                  visualizer, calculator, admin, navigation, footer, ui)
  data/           the single place for business info, products, images, brands, reviews
  lib/            catalogue access, WhatsApp messages, calculations, perspective math,
                  validation, Supabase clients
  types/          shared types
supabase/         migrations and seed data
scripts/          QA helpers (screenshots, responsive sweep, end to end flows)
```

## QA scripts

These need a running server and a Chromium binary (`CHROMIUM_PATH`):

- `node scripts/qa.mjs`: every route at 360, 390, 430, 768, 1024 and 1440 px. Reports horizontal overflow, clipped buttons, missing alt text, small touch targets and console errors.
- `node scripts/flows.mjs`: enquiries, catalogue filters, wishlist, calculator, mobile menu, lightbox and My Space.

## Credits

- Photography: [Unsplash](https://unsplash.com/license), illustrative only.
- Fonts: Playfair Display, Inter and Space Grotesk (SIL Open Font License), self hosted. Aurora shader adapted from the Revolq site (uses `ogl`).
