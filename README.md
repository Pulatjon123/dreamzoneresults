# DreamZone — Natijalar devori (Student Achievement Platform)

Frontend prototype: React 18 + TypeScript + Vite + Tailwind CSS + Framer Motion + Recharts + React Router + Lucide.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build → dist/
```

> **All students, scores, stories, teachers and milestones are FICTIONAL DEMO DATA** and are labelled
> "DEMO" everywhere they appear. Replace them with verified, consented records before launch.

## Pages

| Route | Page |
|---|---|
| `/` | Home — hero, live counters, featured 6, testimonials, registration CTA |
| `/results` | Wall of Fame — search, year / exam / score-range / teacher filters, sort, load-more (state kept in the URL) |
| `/students/:slug` | Student profile — score comparison, story, certificate, video, lead form, 1080×1920 story-card PNG |
| `/find-similar` | "Menga o‘xshash o‘quvchini top" — IELTS matching tool |
| `/timeline` | Timeline 2023 → today, counts computed from data |
| `/statistics` | Transparent statistics dashboard (all computed from the dataset) |
| `/contact` | Contact, map, registration + "Natijamni olib tashlash" removal request |
| `/admin` | Admin panel (bottom-right "Admin" button): students, teachers, timeline, form inbox, settings, backup |

## Where things live

```
src/config/brand.ts         ← centre name, phone, Telegram, address (all PLACEHOLDERS — edit here)
src/data/students.ts        ← DEMO seed data (15 records; 1 without consent, 1 unverified)
src/data/timeline.ts        ← DEMO milestones
src/data/store.tsx           ← site data store used by pages + admin (browser localStorage in the prototype)
src/data/repository.ts      ← interfaces for the future database adapter
src/pages/admin/            ← admin panel
src/lib/stats.ts            ← every statistic on the site
src/lib/matching.ts         ← "find a student like me" algorithm
src/lib/storyCard.ts        ← canvas story-card generator
src/lib/leads.ts            ← form submission boundary (currently simulated — nothing is sent)
supabase/schema.sql         ← proposed tables + row-level security for the real backend
```

## Trust & privacy rules built in

- Only records with `hasConsent = true` are returned by the repository — they never reach any page, chart or count.
- `isVerified` drives the "Tasdiqlangan" / "Tekshirilmoqda" badges.
- `isDemo` shows a DEMO badge on cards, profiles, story cards, and a notice on every data page.
- No phone numbers or private details are stored on student records.
- Demo records show no certificate image (no fabricated certificates).
- Statistics show average, median, gains and results below 6.5 — not only the top scores.

## Admin panel (prototype)

Open it with the **Admin** button in the bottom-right corner (or go to `/admin`). You can add/edit/delete results with photo and certificate upload, mark results verified, publish/hide them by consent, manage teachers and the timeline, read registration and removal requests from the site forms, edit contact details, export/import a JSON backup, and remove all demo records in one click.

> **Not secure, not shared.** Data is saved only in the current browser's localStorage. There is no login yet: anyone who opens /admin can edit *their own browser's copy*, and visitors never see it. Before launch the store must be connected to a database with real staff login (step 1 and 3 below).

## Going to production

1. **Backend**: create a Supabase project, apply `supabase/schema.sql`, add `SupabaseStudentRepository`
   (sketch in `repository.ts`) and swap it in. The public site reads the `public_students` view only.
2. **Leads**: replace `submitLead` with a call to a server endpoint (Edge Function / Telegram bot) that re-validates and
   rate-limits. Never put bot tokens or service keys in frontend code.
3. **Admin dashboard**: a separate, authenticated app (Supabase Auth + RLS `staff` role) for adding/editing students,
   uploading photos/certificates to Storage, toggling verified/consent, deleting records and handling removal requests.
   Frontend checks or localStorage are **not** security — all writes must be enforced by the database policies.
4. **SEO**: this is a client-rendered SPA with per-route titles. For indexable student profiles, pre-render routes
   or migrate the pages to Next.js App Router (`generateStaticParams` + `generateMetadata`). The components port as-is.
5. **Hosting**: configure SPA fallback (all routes → `index.html`).

## Admin accounts (Supabase mode)

- Logins without `@` are stored in Supabase Auth as `<login>@dreamzone.local`.
- `public.staff` lists who may use `/admin`. Exactly one row has `is_owner = true` (the founder).
- Only the owner sees **Adminlar** and can add/remove admins. That goes through the `manage-admins`
  Edge Function (`supabase/functions/manage-admins`), which re-checks the owner on the server.
- First owner setup (once): create the user in the Supabase dashboard, then run
  `insert into public.staff (user_id, is_owner, login) select id, true, '<login>' from auth.users where email = '<login>@dreamzone.local';`
