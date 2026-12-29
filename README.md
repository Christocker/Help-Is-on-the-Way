# Project Kandili

A youth-led mental health first response network for Barangay 176-C, Bagong Silang, Caloocan. Young people can reach out confidentially, book sessions, and get professional care through our partner, Argao Psych. An initiative of the Sangguniang Kabataan of Barangay 176-C.

*Kandili* means to care for, nurture, and protect someone in need.

## Tech Stack

- **Framework**: Next.js 16 (App Router) with TypeScript
- **Styling**: Tailwind CSS v4
- **Database & Auth**: PostgreSQL with Row Level Security, running on the laptop
- **Hosting**: a laptop, published with Tailscale Funnel

## Getting Started

You need Node.js 22 and Docker.

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run db:up                # starts the database and creates the tables
npm run dev
```

To make someone an admin after they sign up:

```bash
docker exec -it kandili-db-1 psql -U postgres -c "UPDATE profiles SET role = 'admin' WHERE email = 'person@example.com'"
```

## Where the data lives

Everything is on the laptop. Nothing is sent to Supabase; the site only uses its open-source sign-in program and client library.

| What | Where |
| --- | --- |
| Accounts and bookings | Docker volume `kandili_data` (never run `docker compose down -v`, which deletes it) |
| Photos | `~/.local/share/kandili/photos` |
| Daily backups, kept for 1 year | `~/Kandili-Backups` |

Back up now with `npm run db:backup`. Put a backup back with `bash database/restore.sh ~/Kandili-Backups/2026-12-30`.

`supabase-*.sql` are from the old hosted database and are kept only for reference. `database/schema.sql` replaces them.

## Project Structure

```
design/logo/             # Original logo artwork
public/brand/            # Logo files used by the site
src/
├── app/
│   ├── (public)/        # Home, about, how it works, FAQ, resources, contact
│   ├── (auth)/          # Client pages: dashboard, book, appointments, profile...
│   ├── admin/           # Admin pages, with every change in actions.ts
│   ├── auth/            # Sign-in actions and email link callback
│   └── globals.css      # Colors, glass, motion
├── components/          # ui/, layout/, admin/, auth/
├── lib/                 # Database clients, email, session, shared text
└── proxy.ts             # Route protection
```

## Key Features

- **Client**: Registration/login, dashboard, booking workflow (Category → Session → Review), appointment tracking, notifications, profile management
- **Admin**: Dashboard with stats, appointment management (confirm/reschedule/cancel), client list, category & event management
- **Booking**: 3-step guided booking flow with progress indicator and no payment step
- **Security**: Row Level Security (RLS), role-based authorization, protected routes
- **SEO**: Sitemap, robots.txt, Open Graph metadata, semantic HTML
- **Design**: iOS-style glass interface with a tab bar on phones and a floating sidebar on desktop. Motion uses only transform and opacity, and weaker devices get solid bars in place of live blur

## Hosting

See [deploy/README.md](deploy/README.md).

## License

Private project. All rights reserved.
