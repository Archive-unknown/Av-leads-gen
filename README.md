# MIB AV
Private MIB AV website. The public page layouts are pre-rendered HTML with distinct URLs. The demo uses browser storage with fictional data, not a live database or authentication service. No personal data should be entered.
 
Run python3 build.py to generate the static site. Assets are in dist/assets. Netlify configuration is provided for a future deployment. This demo is intentionally noindex. Before public launch, configure the real domain, storage, Supabase Auth and RLS, verify privacy/legal identity/services, verify the company profiles and update guide content, then enable indexability, sitemap and canonical URLs. No real vacancies are advertised.

## Lead dashboard and newsletter

The owner-only ChatGPT Site preview includes /dashboard/ for managing candidate applications, business enquiries, shortlists, contact drafts, notification preferences, recent alerts, and newsletter opt-ins and drafts. The demo keeps data in local browser storage, including fictional subscriber data. It does NOT send email or share records between browsers. The private Site's hosting-level sign-in protects the preview; it is not a replacement for production admin authentication.

### Live launch checklist (not activated)

- Provision a dedicated MIB AV Supabase project in the approved organisation. Use Google authentication for admin users, explicit server-side admin allowlisting, RLS on all exposed tables and server-side validation/rate limiting for public intake. Do not expose service-role keys or use a client-side admin flag. Keep the owner dashboard inaccessible to unauthorised users even when the public site is launched.
- Store candidate applications, business enquiries, candidate profiles, review statuses, notes and shortlists, subscriber consent, unsubscribe flags, email drafts, and notification events in the shared database. Handle profile access by verified user account rather than browser storage.
- On successful creation of an application or project enquiry, queue one idempotent email notification containing the lead type and a secure dashboard link. Keep email provider secrets on the server. An email failure must not discard a lead. Add retry and delivery-state logging. Set the destination to the owner's approved notification address.
- Configure a verified email sending service and a branded sender domain. Confirm subscriptions, keep newsletter opt-in separate from job enquiries, and include a working unsubscribe mechanism. Send approved weekly editions only; honour UK local time (Europe/London), default Friday at 09:00, and prevent duplicate deliveries. Do not automatically publish unverified news or fictional vacancies.
- Before accepting real leads: verify privacy notice, consent, data retention and access controls; configure domain and Netlify deployment, verify auth and server-side access tests, test both intake types and delivery with authorised test accounts, then enable public indexing.

## Site copy and My Account

Never use em dashes, en dashes or repeated hyphens in visible site copy. Use a full stop, comma or the word "to" for ranges instead. Ordinary single hyphens in compound words are fine. CSS custom-property syntax and other non-visible code are unaffected.

My Account opens at login when no demo session is active. The email verification and Google controls are unavailable until the dedicated Supabase project and its providers are configured. Sign up opens the six-step fictional profile wizard. Completed demo profiles can be reopened locally and logged out of without claiming real authentication. On public launch replace this demo session and browser storage with verified Supabase sessions, user-owned profile records protected by RLS, and authorised administrative access.

### Manufacturer logo sources

The homepage carousel identifies technologies rather than asserting partnerships. Original artwork is stored locally for reliable rendering. Manufacturer marks remain those of their respective owners; review any applicable usage requirements before public launch.

- Extron: https://iconlogovector.com/logo/extron (transparent mark trimmed for the carousel)
- Lightware: https://lightware.com/ (header symbol and wordmark)
- Samsung: https://commons.wikimedia.org/wiki/File:Samsung_wordmark.svg
- Crestron: https://www.crestron.com/ (header logo)
- Q-SYS: https://www.qsys.com/ (header logo)
- Biamp: https://audioxpress.com/news/Biamp-Systems-Announces-Rebranding-to-Mark-40th-Anniversary-Milestone (logo trimmed for carousel)
- Shure: https://commons.wikimedia.org/wiki/File:Shure_Logo_2024.svg
- Logitech: https://commons.wikimedia.org/wiki/File:Logitech_logo.svg
- Microsoft Teams: https://commons.wikimedia.org/wiki/File:Microsoft_Office_Teams_(2025%E2%80%93present).svg

## Supabase database

The initial migration was applied to the dedicated Av-leads-gen Supabase project on 30 December 2026. Seven empty tables are provisioned, with row level security enabled. Authenticated non-anonymous users may access only their own profile; all other tables are intentionally server-only. No real data is being collected. The static preview remains unchanged. Before launch, implement validated server endpoints, explicit admin authorization, verified email and Google sign-in, private profile photo storage, consent-aware analytics, and the notification/newsletter delivery service. Keep service-role credentials on the server. Do not collect real personal data until the complete flow has been tested.

## GitHub Pages test

The public repository contains a fictional-data-only demo. The GitHub Pages build is mirrored in both the branch root and `docs/`, configured for the repository path `/Av-leads-gen/`. In repository Settings > Pages, select Deploy from a branch, main, and either / (root) or /docs, then Save. The expected site URL is https://archive-unknown.github.io/Av-leads-gen/ after deployment. The dashboard is a public demo, not an authenticated admin area. No real personal information should be submitted. The Supabase migration is provisioned but the demo does not connect to it. Run `python3 build.py && python3 prepare_pages.py` to refresh both builds.

The MIB AV mobile home screen icon and app name are configured through the web app manifest and Apple touch icon. The installed shortcut uses the lightning bolt and dark background.
