# Delta V

The website of Delta V: career roadmaps, a link to DeltaV Lab, upcoming live courses, college workshops and verifiable certificates for ECE and EEE students. Live at [www.deltav.in](https://www.deltav.in).

Built with Next.js (App Router), React, TypeScript and Tailwind CSS. Supabase holds the data and sign-in, Razorpay takes payments, Resend sends email, and Vercel hosts it.

## Run it on your computer

You need Node.js 22.18 or newer and a Supabase project for development. Do not use the live one.

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill it in. [INTERN_SETUP.md](INTERN_SETUP.md) explains where each value comes from.
3. Set up the database: on a **new, empty** project, run `supabase_schema.sql`, then every file in `supabase/migrations` in name order. Never run `supabase_schema.sql` on a live project.
4. `npm run dev`, then open http://localhost:3000

## Checks

| Command | What it does | Time |
|---|---|---|
| `npm run lint` | Code style and common mistakes | seconds |
| `npm run typecheck` | Types | seconds |
| `npm test` | Rules, content, and database security on a throwaway Postgres | about 1 second |
| `npm run test:app` | Starts the site against fake services and tests payments, refunds, bookings, certificates and every public page | about 30 seconds |

None of them need keys, and none can reach a real service. Stop `npm run dev` before `npm run test:app`: only one copy of the site can run from this folder. GitHub runs all of them on every pull request.

## Where things are

| Path | What is there |
|---|---|
| `src/app` | Pages, and the API under `src/app/api` |
| `src/proxy.ts` | Sends visitors away from `/admin` and `/dashboard` |
| `src/lib/data/catalog.ts` | The built-in courses |
| `src/app/workshops/[slug]/page.tsx` | Workshop content |
| `src/data` | Roadmaps and their topics |
| `src/lib/validations` | Rules for everything people submit |
| `supabase/migrations` | Database changes, in order |
| `tests` | Automated tests |

## Common jobs

- **Start selling a course:** Admin > Courses > Schedule cohort. Until a batch is open, the course shows as "Upcoming" with a "Notify Me" form and no price. It shows a price and "Enroll" only while a batch is set to enrolling, has not ended and has seats left. To stop selling, close the batch.
- **Change the contact email:** `CONTACT_EMAIL` in `src/lib/site.ts`.
- **Add a course:** Admin > Courses > New Course. It gets a page and joins the course list and sitemap once published.
- **Add a syllabus:** fill in `learnItems` and `syllabus` for the course in `src/lib/data/catalog.ts`. Sections with nothing in them stay hidden.
- **Add roadmap resources:** put a real `https://` link in `src/data/skills/registry.ts`. Entries with `#` as the link are hidden. Do not run `generate_roadmaps.js` afterwards: it overwrites that file.
- **Change the database:** add a new file to `supabase/migrations` that is safe to run twice. `npm test` picks it up.

## Going live

Vercel deploys `main`. If a change includes a new migration, run it on the live database **before** merging.
