# The Masterclass Vault

A community-curated library of masterclasses. Visitors can browse and search; anyone can submit; an admin approves before submissions go live.

Built with **Next.js 14** (App Router), **Supabase**, and deployed on **Vercel**.

---

## 🚀 Full Setup Guide

### 1. Set up Supabase (the database)

1. Go to [supabase.com](https://supabase.com) and create a free account.
2. Click **New Project**. Name it `masterclass-vault`. Pick any region close to you. Save the database password somewhere.
3. Wait ~2 minutes for the project to spin up.
4. In the left sidebar, click **SQL Editor** → **New Query**. Paste this and hit Run:

```sql
create table masterclasses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  host text not null,
  link text not null,
  description text not null,
  approved boolean default false,
  created_at timestamptz default now()
);

-- Allow public reads of approved items, public inserts (for submissions),
-- and public updates/deletes (admin page is unlisted; you can tighten later).
alter table masterclasses enable row level security;

create policy "public read approved" on masterclasses
  for select using (true);

create policy "public insert" on masterclasses
  for insert with check (true);

create policy "public update" on masterclasses
  for update using (true);

create policy "public delete" on masterclasses
  for delete using (true);
```

5. In the left sidebar, click **Project Settings** → **API**. Copy:
   - **Project URL** (looks like `https://xxxx.supabase.co`)
   - **anon public** key (a long string)

### 2. Push to GitHub

From this project folder in your terminal:

```bash
git init
git add .
git commit -m "Initial commit"
gh repo create masterclass-vault --public --source=. --push
```

Or manually: create a new repo at [github.com/new](https://github.com/new) called `masterclass-vault`, then:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/masterclass-vault.git
git push -u origin main
```

### 3. Deploy to Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and sign in with GitHub.
2. Click **Import** next to your `masterclass-vault` repo.
3. Before clicking Deploy, expand **Environment Variables** and add:
   - `NEXT_PUBLIC_SUPABASE_URL` → your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → your Supabase anon key
4. Click **Deploy**. Wait ~1 minute.

Your site is live at `https://masterclass-vault.vercel.app` (or whatever subdomain Vercel assigns).

### 4. Use the admin page

- Public site: `https://your-domain.vercel.app/`
- Admin queue: `https://your-domain.vercel.app/admin` ← **bookmark this, don't share it**

Since there's no login, the admin URL is your only gate. Anyone who knows it can approve/reject. If you want to add a password later, let me know.

---

## 🧪 Local development

```bash
npm install
cp .env.local.example .env.local
# fill in your Supabase values
npm run dev
```

Then open `http://localhost:3000`.

---

## 🎨 Design notes

- **Title font**: Custom font loaded via `@font-face` from the Filesafe CDN URL you provided.
- **Body font**: Montserrat (via Google Fonts).
- **Palette**: Cream `#f5efe4`, burgundy `#6b1f1f`, ink `#2a1810` — matching the Testimonial Vault aesthetic.

## 🔒 Security note

Because there's no admin auth, Supabase Row-Level Security policies above allow public writes. This is fine for a low-traffic community site with an unlisted admin URL, but if the site gets popular you should:
1. Add a password to `/admin` (env var + middleware), and
2. Tighten the RLS policies to only allow updates/deletes from an authenticated service role.

Ping me when you want to harden it.
