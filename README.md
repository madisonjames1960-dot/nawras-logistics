# Nawras Logistics

Public logistics website with package tracking, a customer portal and a staff
dashboard. Built with TanStack Start (React 19). Data, sign-in and file storage
run on Supabase. Hosted on Vercel.

## What's where

- Public site: `/`, `/services`, `/track?number=NB-XXXXXXXX`, `/contact` …
- Customer portal: `/portal` (sign up at `/register`).
- Staff dashboard: `/ops` (admins and staff only).
  - **Shipments**: create, edit, and record each movement (status, location, facility).
    Every movement shows on the public tracking page straight away.
  - **Print label**: on a shipment page. Prints a label with the tracking number and a
    QR code that opens the tracking page. **Copy code** and **Copy tracking link** sit beside it.
  - **Team**: add staff. You get a one-time sign-up link to send them.
  - **Settings**: company name, support email, phone, WhatsApp, address, hours.

## Local development

```bash
npm install
cp .env.example .env   # fill in the Supabase values
npm run dev
```

## Database

`supabase/migrations/0001_init.sql` creates every table, with row level security on
and no public access: the browser only signs in, and all data goes through the
server functions in `src/lib/*-fns.js` using the service role key on the server.
`supabase/seed.sql` holds the demo data.

## Deploying on Vercel

1. Import this GitHub repo in Vercel (framework preset: Other; build command `npm run build`).
2. Connect the Supabase integration to the project, or add the variables from `.env.example`.
3. Deploy.

## Going live with your own domain, email and phone

1. **Domain**: Vercel > Project > Settings > Domains > add it and follow the DNS steps.
   Then set `SITE_URL=https://yourdomain.com` in Vercel and redeploy.
2. **Supabase sign-in URLs**: Supabase > Authentication > URL Configuration.
   Set Site URL to your domain and add `https://yourdomain.com/**` to Redirect URLs.
3. **Email sending** (password resets, sign-up confirmations): Supabase >
   Authentication > Emails > SMTP settings, with your mail provider's details.
   After that you can set `REQUIRE_EMAIL_CONFIRMATION=true` if you want it.
4. **Support email, phone, WhatsApp** shown on the site: staff dashboard > Settings.

## Making someone an admin

The first admin is set in the database:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

After that, admins manage everyone else from the Team page.
