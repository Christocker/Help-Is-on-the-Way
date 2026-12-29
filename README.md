# Project Kandili

A youth-led mental health first response network for Barangay 176-C, Bagong Silang, Caloocan. Young people can reach out confidentially, book sessions, and get professional care through our partner, Argao Psych. An initiative of the Sangguniang Kabataan of Barangay 176-C.

*Kandili* means to care for, nurture, and protect someone in need.

## Tech Stack

- **Framework**: Next.js 16 (App Router) with TypeScript
- **Styling**: Tailwind CSS v4
- **Database & Auth**: Supabase (PostgreSQL + Row Level Security)
- **Hosting**: Vercel, or a laptop published with Tailscale Funnel

## Getting Started

### Prerequisites

- Node.js 20.9+
- A Supabase project (free tier available at [supabase.com](https://supabase.com))

### Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_SITE_URL=https://your-public-address
```

The `SMTP_*` and `EMAIL_FROM` values are needed for status emails and the contact form. In Supabase, add `https://your-public-address/auth/callback` under Authentication > URL Configuration > Redirect URLs.

### Database Setup

1. Go to your Supabase project's SQL Editor
2. Run the contents of `supabase-schema.sql`
3. Run the contents of `supabase-kandili-migration.sql`

Together these create all tables, indexes, security policies, category data, and the photo storage bucket. If your database already exists, run only the migration.

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Creating an Admin Account

1. Sign up normally through the application
2. In your Supabase SQL Editor, run:

```sql
UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';
```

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
├── lib/                 # Supabase clients, email, session, shared text
└── proxy.ts             # Route protection
```

## Key Features

- **Client**: Registration/login, dashboard, booking workflow (Category → Session → Review), appointment tracking, notifications, profile management
- **Admin**: Dashboard with stats, appointment management (confirm/reschedule/cancel), client list, category & event management
- **Booking**: 3-step guided booking flow with progress indicator and no payment step
- **Security**: Row Level Security (RLS), role-based authorization, protected routes
- **SEO**: Sitemap, robots.txt, Open Graph metadata, semantic HTML
- **Design**: iOS-style glass interface with a tab bar on phones and a floating sidebar on desktop. Motion uses only transform and opacity, and weaker devices get solid bars in place of live blur

## Deployment

This project is configured for Vercel deployment. The repository is connected and automatically deploys on push.

Set the following environment variables in your Vercel project settings:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_SITE_URL`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`

### On a laptop

`npm run build`, then `npm run laptop` serves the site on `127.0.0.1:3100`. See `deploy/` for the systemd services that keep it running and publish it with Tailscale Funnel. `NEXT_PUBLIC_*` values are built in, so rebuild after changing them.

## License

Private project. All rights reserved.
