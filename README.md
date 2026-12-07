# Career Companion

An AI-powered career development platform, built initially for students and fresh graduates in Pakistan, with plans for international expansion.

## Product Overview

Career Companion helps individuals create and improve professional CVs through an AI-assisted platform.

- **Target audience:** Students and fresh graduates initially
- **Initial market:** Pakistan
- **Language:** English
- **Business model:** Freemium (free and paid plans)
- **Account types:** Individual users only

## Current MVP Scope

The agreed MVP includes:

1. User authentication and account management
2. User profile and profile completion
3. CV builder
4. CV upload and management
5. AI-powered CV analysis and writing assistance
6. Multiple CV templates
7. PDF export
8. Subscription and payment functionality
9. Admin dashboard

### Explicitly Out of Scope

Do not add these features to the MVP unless explicitly approved:

- Interview preparation
- Job listings or job discovery
- Career roadmaps and skill-gap analysis
- AI career mentor or chatbot
- LMS or course marketplace
- Recruiter or company accounts
- Mobile applications

## Technology Stack

| Area | Technology |
|---|---|
| Framework | Next.js 16.4.6 |
| UI | React 19.3.0 |
| Language | TypeScript |
| Styling | Tailwind CSS 4.3.3 |
| Authentication and database | Supabase |
| AI integration | Google Gemini API |
| PDF extraction | unpdf |
| DOCX extraction | mammoth |
| Package manager | npm |

## Application Architecture

The application uses the Next.js App Router.

- `src/app/` — Application routes and API endpoints
- `src/components/` — Reusable UI components
- `src/lib/` — Shared utilities, integrations and application logic
- `src/proxy.ts` — Next.js request/proxy handling
- `public/` — Static assets
- `supabase/` — Database migrations and Supabase-related files, where present

Follow the existing folder structure and coding conventions. Do not introduce a new architecture without a clear requirement.

## Implemented Functionality

### Authentication

Supabase email/password authentication is implemented.

Available routes:

- `/signup`
- `/login`
- `/forgot-password`
- `/reset-password`
- `/auth/callback`

Email verification and password recovery flows have been configured. Resend is used as the custom SMTP provider.

### Dashboard and Profile

The authenticated dashboard is implemented.

Profile functionality includes:

- Profile information and professional headline
- Avatar upload
- Employment status
- Experience level
- Skills
- Career interests
- Education history
- Profile completion tracking

Profile route:

- `/dashboard/profile`

The profile data uses the Supabase `profiles` table and a separate `profile_educations` table.

Known profile fields include `headline`, `avatar_url`, `employment_status`, `experience_level`, `skills` and `career_interests`.

### CV Builder

The existing CV Builder has been developed separately from the Resumv experiment.

Known routes:

- `/dashboard/cv-builder`
- `/dashboard/cv-builder/new`
- `/dashboard/cv-builder/[id]`

Existing CV functionality includes:

- CV creation and management
- CV upload
- CV editing
- Modern, Professional and Minimal template options
- CV preview
- Save, duplicate and delete operations
- Browser-based PDF printing/export
- AI writing assistance integration

### CV API Routes

- `GET /api/cvs`
- `POST /api/cvs`
- `/api/cvs/upload`
- `/api/cvs/[id]` — GET, PATCH and DELETE
- `/api/cvs/[id]/duplicate`
- `/api/ai/cv`

CV processing supports PDF and DOCX extraction through `unpdf` and `mammoth`, with Gemini used for AI functionality.

## Resumv Integration — Experimental

A separate Resumv-based CV builder experiment has been introduced.

The experiment is intended to bring a more advanced resume editing experience into Career Companion.

Important boundaries:

- The existing CV Builder must remain intact.
- The Resumv implementation must remain isolated while being integrated and tested.
- The experimental implementation must not replace existing CV functionality prematurely.
- Its current localStorage-based draft handling must be assessed before connecting it to Supabase.
- Any additional dependencies, components, aliases or configuration changes must be verified against the actual code.
- Do not assume the experiment is production-ready.

Experimental route:

- `/dashboard/cv-builder-experiment`

The next development priority is to complete and test this integration, then decide how it should connect to the existing CV and Supabase data models.

## Supabase

Supabase is already configured for authentication and application data.

Known database tables include:

- `profiles`
- `profile_educations`
- CV-related tables, including `cvs` and `cv_uploads`

Row Level Security is enabled on the profiles table. Preserve appropriate user-level access restrictions when changing database policies or adding tables.

Before creating a migration, inspect the existing schema and migrations to avoid duplicate tables, columns or policies.

## Environment Variables

Keep secrets in `.env.local`. Never commit environment values or API keys.

Required integrations:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — use the exact key variable expected by the existing Supabase client configuration.
- `GEMINI_API_KEY`

Do not expose, print, or place secret values in source code, documentation or Git commits.

## Development Commands

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

Create production build:

```bash
npm run build
```

Run production server:

```bash
npm run start
```

Run lint:

```bash
npm run lint
```

## Development Guidelines

1. Read this README before starting a development task.
2. Treat the existing code as the source of truth for implementation details.
3. Inspect only the files relevant to the requested task instead of repeatedly reviewing the entire codebase.
4. Preserve working functionality.
5. Do not remove or replace existing features without approval.
6. Do not create unnecessary documentation, planning files, test directories or reports.
7. Do not introduce dependencies without checking whether existing packages can solve the requirement.
8. Follow existing TypeScript, React, Tailwind and Supabase conventions.
9. Validate changes with relevant linting, builds and functional checks.
10. Update this README when architecture, implemented features, routes, APIs, database schema, dependencies or development status materially change.

## Current Development Priority

**Complete the Resumv CV Builder integration.**

Work incrementally:

1. Inspect the existing experimental implementation and identify what is currently functional.
2. Resolve integration issues without changing the existing CV Builder.
3. Verify the editor, templates, editing experience and PDF export.
4. Determine and implement Supabase persistence.
5. Test the complete user workflow.
6. Update this README to reflect verified functionality.

Do not start unrelated MVP modules until the current priority is completed or explicitly changed.
