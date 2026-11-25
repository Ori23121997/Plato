# Privacy compliance (Israel)

Internal notes on how Plato meets the Israeli Protection of Privacy Law, 1981, as amended by Amendment 13 (in force since 14 Aug 2025), and the Data Security Regulations, 2017. This is a checklist, not legal advice. Before charging money or passing a few thousand users, have an Israeli privacy lawyer read it once.

## What applies to Plato and what doesn't

| Rule | Applies? | Status |
|---|---|---|
| **Notice when collecting data** (sec. 11): purpose, required vs optional, what happens if you refuse, who receives it, who the controller is, the right to review and correct | Yes | Done: in-app privacy page, `docs/privacy.html`, consent line on sign-up |
| **Consent** (informed, for this purpose only) | Yes | Done: "by continuing you accept the privacy policy" link on the welcome, sign-up and complete-profile screens |
| **Sensitive information** (Amendment 13 counts health data as "information of special sensitivity"; weight and height may be read as health data) | Probably | Done: weight and height are optional, asked on their own screens with "not required" and the purpose. They are deleted with the account; there is no single-measurement delete in the app yet, so a request by email is handled by deleting the rows in the dashboard |
| **Register the database** with the Privacy Protection Authority | No | Since Amendment 13, only databases over 10,000 people whose main purpose is passing data to others, and public bodies, must register |
| **Appoint a privacy officer (DPO)** | No | Only for public bodies, data brokers, and large-scale processing of sensitive data as a core activity |
| **Right to review and correct** (sec. 13–14; correction or deletion of wrong or outdated data) | Yes | Done: edit in the app, CSV export, delete account (more than the law asks). Answer email requests within 30 days |
| **Data security regulations** | Yes | Done in code (see below). Keep this file up to date as the database definitions document (regulation 2) |
| **Report serious breaches** to the Privacy Protection Authority | Strictly required only for medium and high security levels; Plato is run by one person, so it is lighter. Report anyway if it's serious | Procedure below |
| **Transfer abroad** (2001 transfer regulations): the servers are outside Israel | Yes | Two things are needed: a legal ground (the servers are in an EU-covered country, or the user agreed, which the sign-up consent covers) **and** the provider's written commitment to protect the data and not pass it on (regulation 3). Sign the Supabase DPA (below) |
| **Spam law** (Communications Law sec. 30A) | No | The app sends no marketing email. Account emails (confirmation, password reset) are allowed |

## Steps for you (free)
1. **Sign the Supabase DPA before the public launch** (the privacy page already says Supabase is bound to protect the data): Supabase dashboard → Organization → Legal Documents → Data Processing Addendum. Keep the PDF. This is the written commitment the transfer regulations and regulation 15 (outsourcing) ask for.
2. **Check the server region:** Supabase → Project Settings → General → Region. An EU region (e.g. Frankfurt) is the simplest, because Israeli rules allow transfers to countries covered by EU data protection. If it's in the US, the DPA from step 1 is what makes the transfer allowed. Write the region here: `____`.
3. **Controller name:** the privacy page says "an independent developer". The notice duty asks for the controller's identity. Before the public launch, decide whether to add your full name (or a business name, if you open one) to the "who is responsible" section in `src/strings/he.ts` and `docs/privacy.html`.
4. **Answer privacy emails** at plato.gymapp@gmail.com within 30 days.

## Database definitions (regulation 2)
- **Name:** Plato users. **Controller:** the developer. **Contact:** plato.gymapp@gmail.com.
- **Purpose:** running a personal workout tracker: storing a user's own plans, workouts and body measurements and syncing them between that user's devices. No other use.
- **Data:** account (email, full name, username, birth date, optional gender, level), optional body measurements (weight, height), optional profile photo, workout plans, workouts, sets, notes.
- **People with access:** the developer only (Supabase dashboard). No employees.
- **Systems:** Supabase (Postgres, Auth, Storage) as processor; the iPhone app stores a copy of the user's own data on their phone.
- **Transfers:** Supabase servers outside Israel (region above). Google / Apple sign-in pass name, email and (Google) the profile picture link to us. No other recipients.
- **Main risks and how they're handled:**
  - One user reading another's data: Row Level Security on every table (`0001_init.sql`), tested by policy.
  - Stolen admin access: use a strong unique password and two-factor login on Supabase, GitHub and the Gmail account.
  - Leaked keys: only the public anon key is in the app. The service-role key is never in the repo or the app.
  - Data loss: the free plan has no automatic backups. Export monthly (`docs/LAUNCH.md`, notes), and delete backups older than 3 months: the privacy policy promises that.
  - Profile photos: the `avatars` bucket is public by link. Paths contain the random user id, so they can't be guessed, and since `0005` nobody can list other users' photos.
  - Sign-up details are also copied into the login record (Supabase Auth metadata) at sign-up. It is deleted with the account.
- **Security level:** a database run by one person, with one person who has access. Review this file once a year, and whenever a new kind of data is collected.

## If there is a breach
1. Stop it: rotate the Supabase keys and passwords, turn off the affected feature.
2. Write down what happened, when, which data and how many users.
3. If it's serious (for example health data, or many users' data exposed), report it to the Privacy Protection Authority right away through its online form on gov.il, and email the affected users.
4. Fix the cause and note it here.

## When to look again
- Adding analytics, crash reports (Sentry), ads, or any new outside service: add it to "who receives data" on the privacy page first. Sentry must not send names, emails or body measurements.
- Charging money, or passing 10,000 users.
- Collecting a new kind of data (photos of the body, heart rate, location).
