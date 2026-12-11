# Clemxod Auto

A responsive React + TypeScript dealership application for **Clemxod Auto, Sheridan, Wyoming, USA**. USD pricing, public vehicle search, photo galleries, YouTube tours, saved cars, service enquiries, customer accounts, My Garage, and a dealer workspace.

## Run locally

Production is pinned to Node 22.x; npm is required. Use the existing checkout; a Git worktree is unnecessary.

```sh
cd /workspace/carsdealerhome
npm ci --cache /tmp/carsdealer-npm
test -f .env.local || cp .env.example .env.local
# Add the Supabase browser publishable key to .env.local.
npm run dev -- --port 3000
```

The supplied browser-public project URL and publishable key are configured as project defaults in `src/lib/supabase.ts`, so a Vercel Git import works without extra build-time variables. You can override them using `.env.local` or Vercel environment variables. An ignored `.env.local` also exists in this cloud checkout. It is not a database administration credential. Never put a service-role key or AI key in any `VITE_` variable. Restart Vite after changing environment variables.

```sh
npm run build
npm test             # 8 domain checks + 10 local PostgreSQL permission/lifecycle checks
python3 -m unittest discover -s scripts -p 'test_*.py' # 4 migration safety checks
npm run test:e2e     # 24 desktop/mobile browser checks; start dev server first
```

Browser tests use system Chromium (`/usr/bin/chromium`). Change the executablePath in `playwright.config.ts` if your local browser lives elsewhere. Database checks run in PGlite with Supabase-style auth roles; they validate core SQL and RLS locally, not the hosted Supabase environment or managed Storage.

## Connect Supabase

Project: `https://qfbimmkymgdpwwtorekq.supabase.co`.

The initial four migrations were applied on **2026-12-08**; the additional three-car video update (`202612110001`) was applied on **2026-12-11**. Seven application tables, RLS, migration history, and the public `car-images` bucket are verified. Do not rerun the initial SQL files manually.

1. `python3 scripts/setup_supabase.py --check` inspects the existing project. Running without `--check` applies only pending recorded migrations and verifies schema/Storage. It requires a Management API token from a secure environment variable or hidden prompt; no credentials belong in GitHub source.
2. Email/password signup and email confirmation are enabled. Local `/auth` and `/dashboard` redirects for `localhost:3000` and `127.0.0.1:3000` are configured. The Site URL remains `http://localhost:3000`; when you deploy later, set it to the actual production URL and add exact production redirects.
3. Register through the app as **clement@clemxytech.com**, choose your own password, and confirm your email. The first-admin database trigger activates this pre-authorised email **only after confirmation and only while no admin exists**. Other emails and unconfirmed users cannot obtain the role this way. No dealer account or password was created by this task.
4. Sign in and open `/admin`. Add the real vehicle details and upload the actual photos. Authorisation comes from the private `admin_users` table; the frontend cannot assign its own role.
5. Custom SMTP is **not configured**. Supabase's built-in email service is restricted and not suitable for production customer email. Configure an SMTP provider in Supabase Authentication before testing customer confirmation/reset email delivery at launch. Do not disable email confirmation to work around delivery problems.
6. Hosted transactional testing passed for anonymous booking privacy, customer data isolation, dealer-only ownership approval, mileage updates, and service completion/history. `tests/hosted-smoke.sql` creates fixtures and rolls them all back. Public HTTP checks verified that live inventory is accessible, anonymous customer-record queries expose no rows, and the private admin table is denied. Real browser signup/email delivery and dealer photo uploads still need testing with the actual dealer account.

The live database contains the five uploaded vehicles and 56 verified gallery images. Prices are explicitly labelled estimates. Mileage is transcribed from three dashboard photos; two readings remain unknown. The offline fallback uses this same uploaded catalogue, never the former invented sample cars. Availability should be reconfirmed with the dealer when offline. No fake accounts, booking successes, or ownership records are created. See ASSETS.md for photo and price provenance.

### Customer lifecycle

- Customers can browse and save favourites without login. Favourites persist on this device only.
- Sign up, select a purchased vehicle, and submit an invoice/purchase reference.
- The dealer verifies the claim in `/admin` → ownership. The server creates the garage entry and marks the vehicle sold; customers cannot approve themselves or take another customer's vehicle.
- Customers enter odometer readings. Reminders use the recorded next service date or a 10,000 km interval; this is an application default, not a manufacturer-specific schedule or live telemetry.
- `/admin` → servicing records completed work, mileage, and next service date. The customer can see service history and request future appointments.
- Requests require confirmation. Changing a status does **not** email the customer automatically; the dealer must contact them directly. Guest bookings remain guest requests even if that email later registers.

### Guided and AI concierge

The floating concierge is operational without an AI key. It transparently labels itself as a **guided shopping assistant**, filters catalogue matches by budget/brand/body/fuel, provides dealer contact details, and directs visitors to booking forms. It never confirms bookings or invents live inventory.

An optional AI endpoint is implemented at `supabase/functions/car-concierge/index.ts`. To enable it:

```sh
supabase secrets set OPENAI_API_KEY=... SITE_ORIGIN=https://your-production-domain CHAT_RATE_SALT=...
supabase functions deploy car-concierge --project-ref qfbimmkymgdpwwtorekq
```

Enter secret values securely in Supabase function settings or your local CLI; do not send them in chat or commit them. Set `VITE_AI_CONCIERGE_ENABLED=true` only after testing deployment, then rebuild. Default model: `gpt-4.1-mini`. Server-side inventory lookup, message limits, origin checks, a hashed-client hourly limit (20), and a global daily limit (200) bound usage. The function supports anonymous shopping; `verify_jwt=false` is intentional. Browser origin checks are not user authentication. Add stronger anti-abuse controls/CAPTCHA and appropriate provider billing limits for a public launch.

### Public booking abuse prevention

The database validates dates and limits requests to 5 per email per hour. This is basic abuse protection, not protection against distributed spam with rotating addresses. Add server-side CAPTCHA verification before a public launch. No card processing, financing, or checkout is included; accessories are enquiries.

## Routes

`/`, `/cars`, `/cars/:id`, `/saved`, `/accessories`, `/services`, `/about`, `/contact`, `/book`, `/auth`, `/dashboard`, `/admin`, `/privacy`, `/terms`.

SPA fallback files are included for Netlify (`public/_redirects`) and Vercel (`vercel.json`). Deploy the `dist` build and set public build-time variables on the host. No site has been published by this task.

## Remaining launch requirements

- Register/confirm the dealer account and verify real email delivery and dealer image uploads.
- Confirm estimated asking prices, current odometers, title history, equipment and condition; see `ASSETS.md`.
- Review Venza reference-image use, approve the privacy/terms copy and data retention policy, add CAPTCHA, and test actual YouTube playback.
- Configure SMTP, deployment domain and authentication redirect URLs.
- Optionally deploy/configure the AI endpoint. It has not been deployed or tested against an AI provider.

Files here live in the cloud checkout `/workspace/carsdealerhome`. This task does not mount or modify a folder on your personal computer. See `DEPLOYMENT.md` for publishing status and remaining account access requirements.

## Branding and homepage tours

The site uses deep navy (`#10243c`), warm gold (`#b99755`) and ivory (`#f7f6f2`) across public pages, accounts, dealer tools and chat. `src/theme.css` owns the brand treatment.

`VideoCarousel.tsx` replaces the homepage still image with all five supplied YouTube tours. Previous/next arrows, direct slide selection and left/right keyboard navigation wrap between the BMW and Venza. Only the active iframe exists. Each player requests muted inline autoplay and loops using `loop=1` plus `playlist=VIDEO_ID`; native controls allow sound/pause/fullscreen. A blocked network shows the car poster, a YouTube link and retry control. Browser or publisher restrictions can still prevent autoplay/playback. Automated tests validate controls, URL parameters and blocked-network recovery, not actual third-party playback permissions. All five detail pages use the same catalogue video mappings as the hero. The carousel also handles live inventory changes and an empty tour catalogue.
