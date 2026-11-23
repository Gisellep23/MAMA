# MAMA — One platform. Every chapter.

MAMA is a women's health and motherhood platform. This repository is the **Phase 1 + MAMA AI** build:

- Accounts with email confirmation and password reset (Supabase Auth)
- Onboarding by chapter: tracking her cycle, trying to conceive, pregnant, or postpartum
- Family profiles for any number of children, from pregnancy to the teen years
- An adaptive dashboard: her chapter (cycle estimates, pregnancy week, postpartum week), her family, what's coming up, and a private mood check-in
- A family plan (appointments, school, to-dos, self-care)
- **MAMA AI**: streaming answers that use only the context she switches on, a daily limit on MAMA Free, crisis support lines, and a clear "education, not diagnosis" boundary
- Privacy foundations: row-level security on every table, data export, and full account deletion
- Installable web app (manifest + icon), mobile-first layout

Stack: Next.js 15 (App Router) · Supabase (Postgres, Auth) · OpenAI API · deploys on Vercel.

> **Status:** written without being run. Package installs were not available where it was built. Date/cycle/pregnancy logic has passing tests (`npm test`) and the code passed a type check against stand-in library types. Expect a short round of fixes on the first `npm run build`.

## Run it locally

1. **Install** (Node 22.6 or newer):
   ```bash
   npm install
   ```
2. **Create a Supabase project** at supabase.com.
3. **Create the database:** Supabase → SQL Editor → paste `supabase/migrations/0001_init.sql` → Run.
4. **Point auth emails at the app.** Supabase → Authentication:
   - URL Configuration → Site URL: `http://localhost:3000` (your real domain later). Add `http://localhost:3000/**` and your production URL to Redirect URLs.
   - Email Templates → *Confirm signup*: make the link
     `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/onboarding`
   - Email Templates → *Reset password*: make the link
     `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset`
5. **Environment:** copy `.env.example` to `.env.local` and fill in the Supabase URL, anon key and service-role key (Project Settings → API), your OpenAI key, and `OPENAI_MODEL`.
6. **Start:**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000, create an account, confirm the email, and finish onboarding.

## Deploy on Vercel

Import the GitHub repo in Vercel, add the same environment variables (set `NEXT_PUBLIC_SITE_URL` to your production URL), deploy, then add the production URL to Supabase's Site URL and Redirect URLs.

## How it's organized

```
app/
  page.tsx                 Public homepage
  (auth)/                  Sign up, log in, forgot/reset password (+ server actions)
  auth/confirm, signout    Email-link handler and sign-out
  onboarding/              Chapter + family setup
  (app)/                   Signed-in area: dashboard, ai, family, plan, settings
  api/ai/route.ts          MAMA AI (streams from OpenAI, saves the conversation)
  api/account/export       Data export (JSON download)
lib/
  chapters.ts              Pure cycle / pregnancy / child-stage logic (+ tests)
  ai/prompt.ts             MAMA AI system prompt and consent-aware context
  ai/crisis.ts             Crisis phrase check that shows support lines
  supabase/                Server, middleware and admin (service-role) clients
  data.ts                  loadMe(): signed-in user, profile, children, today
supabase/migrations/       Database schema with row-level security
```

## MAMA AI safety design

- **Consent first.** The model only sees the context she has switched on (chapter, children, plan, food preferences, mood). Settings live on the MAMA AI page.
- **Education, not diagnosis.** The system prompt forbids diagnoses, doses and treatment decisions, keeps cycle estimates from being used as contraception, and judges pregnancy questions by pregnancy norms.
- **Emergencies and crisis.** The prompt names emergency signs that must lead with "call 911 or your provider". Separately, the app detects crisis phrases and shows the National Maternal Mental Health Hotline and 988 next to the answer, without waiting for the model.
- **Never paywalled.** The free-tier message limit never hides safety information or support lines.

Before launch, have clinicians review the prompt and the health copy, and test the model against a red-team list of risky questions.

## Not in this build yet

Cycle day logging and calendar, TTC tools, pregnancy tools (kick counter, contraction timer, birth plan), baby tracker, Mom Village, MAMA MOVE, wearables, Stripe billing, Spanish. The working prototype has designs for most of these.

## Before launch

- Have a lawyer review the privacy notice. Reproductive health data is sensitive: in the US, consumer health apps can fall under the FTC Health Breach Notification Rule and state laws such as Washington's My Health My Data Act.
- Check the data-processing and retention terms of your AI provider for health-related content.
- Enable Supabase point-in-time backups and turn on leaked-password protection in Auth settings.
