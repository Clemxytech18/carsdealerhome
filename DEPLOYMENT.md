# Deployment handoff

## Prepared

- GitHub target: `Clemxytech18/carsdealerhome`, production branch `main`.
- Vercel configuration: Vite, Node 22, `npm ci`, `npm run build`, output `dist`, deep-link rewrites, and standard response headers.
- Browser-public Supabase URL and publishable key are included as defaults. This key is intended for browser bundles and **cannot administer the database**. No service-role key, account token, `.env.local`, or database password is committed.
- GitHub Actions validates the build and the 18 domain/database tests and four migration-runner safety checks on pushes to main and pull requests.
- Database and storage migrations are in `supabase/migrations`. The core migration passes local PostgreSQL RLS/lifecycle checks.

## Hosted state last verified

Verified on **2026-12-08**:

- All five migrations are applied and recorded: initial schema, image storage, confirmed-dealer bootstrap, inventory provenance, and the remaining three video tours (2026-12-11).
- Seven application tables have RLS enabled. Public inventory returns HTTP 200; the inventory contains five cars with 56 uploaded gallery images.
- Anonymous requests cannot read customer bookings/garage data or the private admin table.
- `car-images` is public for viewing, with dealer-only writes and a 10 MB JPEG/PNG/WebP upload limit.
- Hosted SQL smoke tests passed for guest booking privacy, customer isolation, dealer-only ownership approval, mileage progression, and service completion/history. Fixture counts before and after match: everything rolled back.
- Email/password signup and confirmation are enabled. Local auth/reset redirects are configured. Site URL remains `http://localhost:3000` because no website deployment has been requested.
- No dealer account exists yet. Register and confirm **clement@clemxytech.com** in the app; the database will activate the first dealer admin after confirmation. No password was generated or stored.
- Custom SMTP is not configured. Real customer email delivery and actual dealer image uploads remain unverified.

## Current publishing scope

The site source and Vercel configuration are pushed to GitHub. The user has explicitly requested **no Vercel deployment**. Do not create a Vercel project, start a deployment, or configure a production domain in this task. Vercel instructions below are for a future user-initiated deployment only.

## Supabase administration

Run `python3 scripts/setup_supabase.py --check` to inspect the existing project, then `python3 scripts/setup_supabase.py` to apply pending migrations and verify tables, RLS and Storage. The command reads `SUPABASE_ACCESS_TOKEN` from the process environment or prompts without echo; it never writes the credential to disk or accepts it in arguments. It refuses to overwrite application tables without recognised migration history. A token has not been committed or embedded in this script.

The project API and Management API are now reachable from this environment. The Management API token is supplied by the secure environment binding; it has not been embedded in source.

## Future user-initiated deployment

1. Import the existing GitHub repository into the intended Vercel team, use `main`, and keep the included Vite/Node 22 configuration. If already linked, reuse the existing project.
2. Set Supabase Authentication Site URL to the **actual** production URL and add exact `/auth` and `/dashboard` production redirects. Retain only trusted development redirects.
3. Configure production SMTP. Register and confirm the designated dealer email, then open `/admin`.
4. Review the five uploaded vehicles. Confirm estimated prices, current mileage, actual equipment and condition. Venza reference imagery is labelled; see ASSETS.md.
5. Verify real browser signup, confirmation/reset email, sign-in, image upload, guest booking, dealer confirmation, ownership claims, mileage updates, and servicing against the deployed app.

No Vercel project or deployment has been created by this task.

## AI and launch requirements

The concierge currently uses explicitly labelled guided catalogue mode. AI mode requires a server-side provider key in **Supabase Edge Function secrets**, deployment of `car-concierge`, a `SITE_ORIGIN` matching the actual production URL, and a generated `CHAT_RATE_SALT`; see README.md. Do not put provider secrets in Vercel `VITE_` variables or GitHub source. Enable the AI frontend flag only after the endpoint works. Production SMTP, CAPTCHA/anti-abuse controls, final privacy wording, verified vehicle condition/pricing/mileage, and video playback checks remain launch requirements.
