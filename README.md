# Wonderhow

A Next.js landing page for Wonderhow’s technical consulting business. The contact form stores inquiries in Supabase.

## Run locally

With Node.js 22 or newer installed, run:

```powershell
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The landing page renders before Supabase is configured.

## Run a local Supabase stack

Start Docker Desktop with its Linux container engine running. On Windows, set up WSL 2 if your Docker installation uses that backend. Run these commands in the project directory:

```powershell
npm ci
npm run supabase:local
npm run dev
```

The setup command starts local Supabase, applies the repository migrations to the local database on first startup, and writes the loopback connection to `.env.development.local`. Next.js uses that file for `npm run dev`. Run the app on port 3000 for the configured Auth redirects.

- App [localhost:3000](http://localhost:3000)
- Supabase Studio [127.0.0.1:54323](http://127.0.0.1:54323)
- Local confirmation and password-reset inbox [127.0.0.1:54324](http://127.0.0.1:54324)

Sign up with a local test address at [localhost:3000/admin](http://localhost:3000/admin). Open the confirmation email in the local inbox using the same browser, then follow step 4 under **Admin dashboard rollout** using local Studio to approve the test account. The new database has the sample job and its application schema. Hosted accounts, applications, and uploaded banners are separate.

Use `npx supabase migration up --local` to apply later migrations to a running local database and `npx supabase stop` to stop the stack.

## Connect Supabase

1. Open your Supabase project and run [the inquiry migration](supabase/migrations/20261219000000_create_contact_inquiries.sql) in the SQL Editor once.
2. Copy `.env.example` to `.env.local`. Set `SUPABASE_URL` to your project URL and `SUPABASE_SECRET_KEY` to a secret API key from your project. Keep the key in server environment variables.
3. Restart the app, submit a test inquiry, and confirm the row appears in the Supabase Table Editor under `contact_inquiries`. Inquiries are stored in the table and can be reviewed there.

Use the same two environment variables on your hosting platform. Run `npm run build` to create a production build and `npm start` to preview it locally.

## Careers

Open [localhost:3000/careers](http://localhost:3000/careers). Manage listings and job banners in the Jobs tab after enabling the dashboard. The included listing is a sample, and its submissions are marked `is_sample` in the database. Before the dashboard rollout, the public careers page uses the bundled sample listing.

Run [the job applications migration](supabase/migrations/20261219000001_create_job_applications.sql) once for each Supabase project. Review submissions in the `job_applications` table in the Supabase Table Editor.

## Admin dashboard rollout

1. In a test Supabase project, apply the contact, applications, and [admin dashboard migration](supabase/migrations/20261219000002_admin_dashboard.sql) in order. For the existing Wonderhow project, apply only the new admin migration after testing. The migration preserves existing applications and seeds the existing sample role.
2. In Supabase Auth, enable email/password signup and email confirmation. Set the Site URL to the public site origin and allowlist `/admin/confirm` and `/admin/reset` on each local or deployed origin. Set the app's `APP_URL` to the origin you are currently testing or deploying. Set `SUPABASE_PUBLISHABLE_KEY` only after the migration is installed. Keep the existing `SUPABASE_SECRET_KEY` in server environment variables.
3. The default Supabase templates work when opened in the same browser that initiated signup or recovery. Configure custom SMTP to deliver mail to addresses outside the Supabase project's allowed team recipients. When using custom **Confirm signup** and **Reset password** templates, set their primary link to `{{ .RedirectTo }}?token_hash={{ .TokenHash }}`. The supplied redirect already includes the correct confirmation or reset path.

4. Restart Next.js, open `/admin`, and sign up using the intended first admin’s email. Follow the confirmation link until the app shows **Awaiting approval**. In the Supabase Auth Users table, confirm the email is verified and copy that user’s UUID. Run this once in the Supabase SQL Editor after replacing the UUID.

   ```sql
   begin;
   lock table public.admin_access in share row exclusive mode;
   update public.admin_access
   set status = 'approved', updated_at = now()
   where user_id = 'REPLACE_WITH_VERIFIED_USER_UUID'::uuid
     and status = 'pending'
     and not exists (select 1 from public.admin_access where status = 'approved')
   returning user_id, status;
   commit;
   ```

5. Refresh `/admin`. The first admin can approve further requests from the Users tab. Check that a pending account cannot open Applications, then test password reset, job publishing and archiving, and application review in the test project.
