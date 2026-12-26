# Math Guru PK — Supabase Setup Guide

Follow these exact steps to connect your **Math Guru PK** website to your **Supabase** project.

## 1. Create or Open Your Supabase Project
1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard) and sign in.
2. Open your existing project (or click **New project** and wait for it to finish provisioning).

## 2. Open SQL Editor
1. In the left sidebar of your Supabase Dashboard, click **SQL Editor**.
2. Click **+ New query**.

## 3. Run `schema.sql`
1. Open the file `supabase/schema.sql` in this project.
2. Copy the **entire** SQL content.
3. Paste it into the Supabase **SQL Editor**.
4. Click **Run** (or press `Ctrl + Enter` / `Cmd + Enter`).
5. Confirm you see **Success. No rows returned**.

This creates all 6 tables (`admin_users`, `classes`, `chapters`, `exercises`, `study_materials`, `comments`), foreign keys, indexes, the `is_admin()` helper function, and all Row Level Security (RLS) policies.

## 4. Run `seed.sql`
1. In the Supabase **SQL Editor**, click **+ New query**.
2. Copy the contents of `supabase/seed.sql`.
3. Paste and click **Run**.
4. This safely inserts **Class 9** and **Class 10** (safe to run multiple times without creating duplicates).

## 5. Create an Admin User (Manual & Secure)
1. In the Supabase Dashboard left sidebar, click **Authentication** → **Users**.
2. Click **Add user** → **Create new user**.
3. Enter your **Admin Email** and a strong **Password**.
4. Check **Auto Confirm User** so the account is immediately active.
5. Click **Create user**.

## 6. Copy the Admin User's UUID
1. On the **Authentication → Users** list, locate the user you just created.
2. Copy its **User UID** (looks like `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`).

## 7. Authorize the Admin User in `admin_users`
1. Open **SQL Editor** → **+ New query**.
2. Paste and run the following query (replace `PASTE-YOUR-USER-UUID-HERE` with the copied UUID):

```sql
insert into public.admin_users (user_id)
values ('PASTE-YOUR-USER-UUID-HERE')
on conflict (user_id) do nothing;
```

Only users whose Auth UUID exists inside `public.admin_users` can log into the Admin Dashboard or modify database records.

## 8. Configure Environment Variables
1. In Supabase Dashboard, go to **Project Settings** → **API**.
2. Copy:
   - **Project URL**
   - **anon / public** key (**never** copy or expose the `service_role` key in frontend code!)
3. Create a `.env` file locally (or configure environment variables in **AI Studio → Settings → Secrets**, **Vercel**, or **Netlify**):

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

> Make sure `.env` stays listed in `.gitignore` so secrets are never committed to GitHub.

## 9. Test Admin Login
1. Open the website and scroll to the very bottom of the footer.
2. Click the discreet **Admin Login** link.
3. Sign in with the email and password of the user you added to `public.admin_users`.
4. You should enter the **Admin Dashboard** with full access to Manage Classes, Chapters, Exercises, Study Materials (Google Drive PDFs & YouTube Videos), and Comments.
5. **Unauthorized test**: Create a second user in Authentication → Users *without* adding their UUID to `admin_users`. Logging in with that account will immediately sign them out and display: `"You are not authorized to access the admin panel."`

## 10. Verify RLS Policies
Run these quick checks in the Supabase **SQL Editor** or browser console:
- As an unauthenticated visitor (`anon`):
  - Reading `classes`, `chapters`, `exercises`, and `study_materials` only returns rows where `is_published = true` (and parent records are published).
  - Reading `comments` only returns rows where `status = 'approved'`.
  - Inserting a comment only works when `status = 'pending'`.
  - Attempting to `insert`, `update`, or `delete` classes/chapters/exercises/materials is rejected by PostgreSQL RLS.
  - Reading `admin_users` returns zero rows / permission denied.
- As a non-admin authenticated user:
  - Reading `admin_users` returns only their own row (empty if not authorized).
  - Attempting any write to curriculum tables or comment moderation fails under RLS.
- As an authorized admin (UUID in `admin_users`):
  - Full CRUD on `classes`, `chapters`, `exercises`, `study_materials`, and `comments` succeeds immediately.
  - Inserting/updating/deleting `admin_users` from the client remains blocked (admin assignment is only possible via Supabase Dashboard / SQL Editor).
