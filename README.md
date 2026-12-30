# Motorcycle Parts & Accessories

Catalogue and quote-request website. Next.js App Router (JavaScript), Tailwind, Supabase, transactional email.

## 1. Supabase
1. Create a project at supabase.com.
2. In the SQL editor, run `supabase/migrations/001_schema.sql`, then `002_storage.sql`, then `003_save_product.sql`, once each, in order.
3. Authentication settings: turn **off** public sign-ups. Set Site URL to your domain and add `https://YOUR-DOMAIN/auth/callback` to the redirect URLs.
4. Authentication > Email templates. Set the link in each:
   - Reset password: `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery`
   - Invite user: `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=invite`
5. Authentication > Users > Add user (your email and password). Then run:
```sql
insert into admin_users (user_id, role)
select id, 'super_admin' from profiles where email = 'YOUR-EMAIL';
```

## 2. Email
Create an account with Resend (or Postmark / SendGrid) and **verify a domain you own**. You cannot send from a gmail.com address. Put the key and `EMAIL_FROM` (for example `quotes@yourdomain.com`) in the environment. Notifications can still be delivered *to* motorcyclepart@gmail.com.

## 3. Run
```bash
cp .env.example .env.local   # fill it in
npm install
npm run dev
```

## 4. Deploy (for example Vercel)
Import the repository, add every variable from `.env.example`, set `NEXT_PUBLIC_SITE_URL` to the real domain, deploy. The database must be set up first, because the build reads from it.

The rate limiter trusts the `x-real-ip` header. Vercel sets it. On another host, make sure your proxy overwrites it.

## 5. First content
In `/admin`: fill in **Settings** (WhatsApp, Messenger, logo, hero photo), create categories and brands, upload your Facebook photos in **Photo library**, select the photos for one part, choose **New product from selection**, then publish. Check the default privacy policy and terms and replace them with your own wording.

## Tests
- `npm test`: unit and quote-flow tests.
- `npm run test:e2e`: browser tests, desktop and mobile. Needs `npx playwright install chromium`, a **test** Supabase project and `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD`.
- `supabase/tests/`: security and database tests for a throwaway local Postgres (`stubs.sql`, the migrations, then `database.test.sql`). Never run them on the live database.

## Layout
`app/(site)` public pages, `app/admin` dashboard and server actions, `app/api` quote and search, `components`, `lib`, `supabase`.
`seo`, `redirects` and the other simple content types share one editor, configured in `lib/admin/resources.js`.
