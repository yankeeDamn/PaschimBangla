# BanglaTrack

BanglaTrack is a West Bengal civic atlas built with Next.js App Router, TypeScript, Tailwind CSS, Drizzle ORM and PostgreSQL. Citizens can find a district administration, police jurisdiction, station or elected representative, then pin their own case records to the map. Super Admins maintain the public directory and action guides.

## Run in a Codespace or locally

Use Node.js 22.13 or later. Use a PostgreSQL database dedicated to BanglaTrack. In the Neon console, select the intended development branch and copy its pooled and direct connection strings from **Connect**.

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env`. Set `DATABASE_URL` to the pooled Neon connection and `DATABASE_URL_UNPOOLED` to the direct connection for the same database. Keep the SSL settings from Neon.
3. Set `SEED_ADMIN_PASSWORD` and `SEED_CUSTOMER_PASSWORD` to two different private passwords of at least 14 characters. These values are needed when the accounts are first created.
4. Run `npm run db:migrate`, then `npm run db:seed`.
5. Run `npm run dev` and open port **3000**. In a Codespace, use the **Ports** panel and **Open in Browser**. If a reverse proxy rewrites the host, set `APP_ORIGIN` to the browser-facing origin including the scheme and restart the app.

| Account      | Email                  | Workspace  |
| ------------ | ---------------------- | ---------- |
| Super Admin  | admin@banglatrack.in   | /admin     |
| Demo citizen | citizen@banglatrack.in | /dashboard |
| New citizen  | Register at /register  | /dashboard |

A repeat seed fills missing starter records and preserves existing values and passwords. The initial seed is atomic. For a hosted installation, use HTTPS, use `npm run build` and `npm start`, and restrict the seed credentials to the setup environment. Database-backed sessions require no separate session secret. Behind a proxy that overwrites a client-IP header, `TRUSTED_CLIENT_IP_HEADER` enables an additional IP-based login and registration limit.

## Try the citizen workspace

1. Sign in as a citizen and search **731224**. Selecting **Rampurhat** focuses Birbhum and opens its station in **Police & Thanas**.
2. Open **What to do & tracker**, choose a guide and tick a step. Select **Track this on the map**, enter a reference, choose the station and set the follow-up date.
3. Select **Save tracker**. District badges show active and due counts. Zoom in to select a station pin. Stations without coordinates are included in the district count.
4. Open **My trackers** to see records from all districts. Open a record, mark it **Resolved**, and see its active pin count fall. Follow-ups become due on the selected date in Asia/Kolkata.
5. Use the official links to file with the relevant authority. Tracker status and notes are entered by the citizen. Reminders appear inside BanglaTrack.

## Verified lawyers and consultations

In the signed-in district atlas, toggle **Advocates** or search by name, court or practice area. Choose **Verified Lawyers → Book Consultation**. An attached tracker shares its title and reference number with the advocate. **My trackers → Consultations** shows requests, confirmations, completions and cancellations. It refreshes every 15 seconds while visible and on returning to the window.

Advocates submit their Bar Council enrolment and pin their chamber at `/lawyers/register`. A Super Admin reviews the application in **Lawyer Approvals**. Once verified, advocates manage availability and consultations at `/lawyers/dashboard`.

Drizzle migration `0002_lawyer_directory` adds the tables. The normal seed creates the supplied Rampurhat listing for Advocate Suraj Lala, leaving unspecified enrolment, contact details and fee blank. When he applies, verify his identity and select **Link existing listing** to attach his account to the listing and its existing requests. Repeat seeds preserve subsequent edits.

## Maintain the directory

Use the Super Admin navigation for the state record, districts, police jurisdictions, police stations, assembly seats and guides. Each station belongs to a jurisdiction in the same district. District deletion cascades through directory entries. PostgreSQL protects districts with citizen cases. Removing a station detaches its pin while preserving the case and district. Saved cases retain a snapshot of their guide, including step numbers and instructions.

**Bulk import** accepts UTF-8 CSV with headers or a JSON array, up to 500 rows and 1 MiB per file. Choose the record type, download an example, upload or paste the file, then select **Validate and preview**. Inspect each row and select **Save** to commit the batch. Any invalid row prevents the entire save. A concurrent change to a reviewed entry requires another preview. An omitted column keeps its existing value. A JSON null clears an optional value. In CSV, blank cells are skipped. Use JSON strings inside CSV cells for list fields such as checklist steps.

| Record type         | Import lookup columns                          |
| ------------------- | ---------------------------------------------- |
| State               | Singleton                                      |
| District            | slug                                           |
| Police jurisdiction | district_slug, jurisdiction_name               |
| Police station      | district_slug, jurisdiction_name, station_name |
| Assembly seat       | constituency_no                                |
| Action guide        | category                                       |

An existing numeric `district_id` or `jurisdiction_id` can also identify a parent. For an insertion, include the required fields shown by the corresponding editor. For example, a transfer list can update the name on an existing station using only its lookup columns and `officer_in_charge`.

## Starter coverage and sources

All 23 districts have a selectable boundary, division, headquarters and official directory link. Birbhum, Paschim Bardhaman and Kolkata also have administration contacts, police leadership, nine sample stations between them and all 31 of their assembly constituencies. Three guides cover FIR/GD, UPI/cyber fraud and RTI. Directory fields can be updated after transfers, elections or changes to official procedures. Source links and the boundary licence are in [Data sources](docs/data-sources.md).

## Project layout

| Path                                                       | Purpose                                                                       |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------- |
| src/db/schema.ts, src/db/index.ts                          | Tables, relations, constraints and pooled connection                          |
| drizzle/, src/db/migrate.ts, src/db/seed.ts                | Versioned migrations, direct-connection migrator and starter directory        |
| src/proxy.ts, src/lib/access.ts, src/lib/session.ts        | Page routing, API role checks and server-side sessions                        |
| src/app/api/auth/, src/app/api/map/, src/app/api/trackers/ | Registration, sign-in, protected map data and owner-scoped tracker operations |
| src/app/api/admin/, src/lib/imports.ts                     | Directory management and transactional CSV/JSON import                        |
| src/app/dashboard/, src/app/admin/, src/components/        | Citizen map, mobile sheet and management console                              |
| src/data/west-bengal.geo.json                              | District polygons and their original feature keys                             |

## Verify

Run `npm run typecheck`, `npm test` and `npm run build`. To include the PostgreSQL integration test, set `TEST_DATABASE_URL` to a migrated and seeded disposable database before running `npm test`. GitHub Actions creates a PostgreSQL 16 service, migrates, seeds twice and runs the checks on pushes and pull requests.
