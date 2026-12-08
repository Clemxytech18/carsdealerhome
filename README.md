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
npm test             # 7 domain checks + 8 local PostgreSQL permission/lifecycle checks
python3 -m unittest discover -s scripts -p 'test_*.py' # 4 migration safety checks
npm run test:e2e     # 16 desktop/mobile browser checks; start dev server first
```

Browser tests use system Chromium (`/usr/bin/chromium`). Change the executablePath in `playwright.config.ts` if your local browser lives elsewhere. Database checks run in PGlite with Supabase-style auth roles; they validate core SQL and RLS locally, not the hosted Supabase environment or managed Storage.

## Connect Supabase

Project: `https://qfbimmkymgdpwwtorekq.supabase.co`.

1. Use `python3 scripts/setup_supabase.py --check` to inspect and `python3 scripts/setup_supabase.py` to apply migrations through the Management API (requires its domain allowed and an admin token via a hidden prompt or secure environment). Alternatively, in Supabase SQL Editor, run `supabase/migrations/202612080001_initial.sql`, then `202612080002_storage.sql`. Alternatively, authenticate the Supabase CLI and run `supabase link --project-ref qfbimmkymgdpwwtorekq`, then `supabase db push`. These migrations have **not** been applied to the hosted project by this task.
2. In Authentication → URL configuration, set the production Site URL and allow the local and production `/auth` and `/dashboard` redirect URLs. Enable email/password login. Configure production SMTP for reliable confirmation/reset mail.
3. Sign up with the intended dealer email and confirm it. In SQL Editor, grant admin access using the actual auth user UUID:

```sql
insert into public.admin_users(user_id)
select id from auth.users where lower(email) = 'clement@clemxytech.com'
on conflict do nothing;
```

4. Sign in and open `/admin`. Add the real vehicle details and upload the actual photos. **Admin status is never granted by the email string in the frontend**; only the private `admin_users` table authorises it.
5. Configure the environment network allowlist for `qfbimmkymgdpwwtorekq.supabase.co` to allow live verification from this cloud. The cloud now allows that project hostname. Its public API responds, email signup is enabled, and the database currently reports that `public.cars` is missing. No credentials are missing for public API requests, but the public key cannot apply migrations.
6. Test a real account, confirmation email, public booking, dealer booking status change, ownership claim and approval, mileage update, service completion, and cross-account data isolation against hosted Supabase before launch.

The database starts empty. Live inventory returning zero rows shows an empty showroom. The application uses clearly labelled samples only when no browser key is configured or the live inventory request fails. No fake account, fake booking success, or sample ownership is created.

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

- Apply migrations and verify the hosted auth/database/Storage flows.
- Supply actual car assets and all five verified vehicle specifications; see `ASSETS.md`.
- Replace or license illustrative photography, approve the privacy/terms copy and data retention policy, add CAPTCHA, and test actual YouTube playback.
- Configure SMTP, deployment domain and authentication redirect URLs.
- Optionally deploy/configure the AI endpoint. It has not been deployed or tested against an AI provider.

Files here live in the cloud checkout `/workspace/carsdealerhome`. This task does not mount or modify a folder on your personal computer. See `DEPLOYMENT.md` for publishing status and remaining account access requirements.
