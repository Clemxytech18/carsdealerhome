# Deployment handoff

## Prepared

- GitHub target: `Clemxytech18/carsdealerhome`, production branch `main`.
- Vercel configuration: Vite, Node 22, `npm ci`, `npm run build`, output `dist`, deep-link rewrites, and standard response headers.
- Browser-public Supabase URL and publishable key are included as defaults. This key is intended for browser bundles and **cannot administer the database**. No service-role key, account token, `.env.local`, or database password is committed.
- GitHub Actions validates the build and the 15 domain/database tests on pushes to main and pull requests.
- Database and storage migrations are in `supabase/migrations`. The core migration passes local PostgreSQL RLS/lifecycle checks.

## Hosted state last verified

The public Supabase API is reachable. Email/password signup is enabled. Requesting `public.cars` returns `PGRST205` (table missing). The migrations have **not** been applied remotely. Supabase/Vercel account authentication is required for the steps below; the site is not established as live by a source push alone.

## Current publishing scope

The site source and Vercel configuration are pushed to GitHub. The user has explicitly requested **no Vercel deployment**. Do not create a Vercel project, start a deployment, or configure a production domain in this task. Vercel instructions below are for a future user-initiated deployment only.

## Supabase administration

Run `python3 scripts/setup_supabase.py --check` to inspect the existing project, then `python3 scripts/setup_supabase.py` to apply pending migrations and verify tables, RLS and Storage. The command reads `SUPABASE_ACCESS_TOKEN` from the process environment or prompts without echo; it never writes the credential to disk or accepts it in arguments. It refuses to overwrite application tables without recognised migration history. A token has not been committed or embedded in this script.

The cloud currently allows the project API hostname but still blocks `api.supabase.com`. The Management API domain must be allowed before this command can run here.

## Future deployment through the shared browser

1. Allow `supabase.com`, `api.supabase.com`, `vercel.com`, and `api.vercel.com` in the running cloud's Internet settings. Allow `chatgpt.com` for the shared browser control service. The requested additions are saved in the environment draft, not automatically applied to the running machine. Keep the project's `qfbimmkymgdpwwtorekq.supabase.co` allowance.
2. Sign into Supabase in the shared browser. Open the existing project, then SQL Editor. Run `202612080001_initial.sql`, then `202612080002_storage.sql`. These are first-run migrations: do not rerun after success, and do not reset an existing database.
3. In Vercel, import the existing GitHub repository into the intended team, use `main`, and deploy with the included configuration. No paid upgrade or new subscription is required by the source configuration. If the repository is already linked, use its existing project.
4. Set Supabase Authentication Site URL to the **actual** Vercel production URL. Add exact production `/auth` and `/dashboard` redirects. Add trusted local redirects only if needed for development.
5. The dealer should register and confirm their email. Grant admin only to the verified intended account using the SQL in README.md. Do not weaken RLS, disable email verification, or set a frontend admin flag.
6. Add actual cars, real gallery photos, and confirmed prices through `/admin`. Photos currently in the repository are expressly illustrative and require replacement or licensing before a customer launch.
7. Verify deployed deep links, signup, sign-in, public booking, dealer viewing/confirmation, ownership approval, image upload, mileage updates, and service completion against the hosted project.

## AI and launch requirements

The concierge currently uses explicitly labelled guided catalogue mode. AI mode requires a server-side provider key in **Supabase Edge Function secrets**, deployment of `car-concierge`, a `SITE_ORIGIN` matching the actual production URL, and a generated `CHAT_RATE_SALT`; see README.md. Do not put provider secrets in Vercel `VITE_` variables or GitHub source. Enable the AI frontend flag only after the endpoint works. Production SMTP, CAPTCHA/anti-abuse controls, final privacy wording, actual vehicle assets, and video playback checks remain launch requirements.
