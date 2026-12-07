# AI Career Companion

An AI-powered career companion platform initially targeting students and fresh graduates in Pakistan, designed for seamless international expansion.

---

## Technology Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **Library:** [React](https://react.dev/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Linting & Code Quality:** [ESLint](https://eslint.org/)
- **Database / Auth (Planned):** Supabase
- **Deployment Target:** Vercel

---

## Project Structure

```text
career-platform/
├── docs/                     # Product and architecture documentation
├── public/                   # Static assets (images, icons, etc.)
├── src/
│   ├── app/                  # Next.js App Router (pages, layouts, route handlers)
│   ├── components/           # Reusable UI and layout components
│   │   ├── ui/               # Base primitive UI components (buttons, inputs, modals)
│   │   ├── layout/           # Shared layout components (navbar, footer, sidebar)
│   │   └── shared/           # Composed reusable components across features
│   ├── lib/                  # Core modules, utilities, and integrations
│   │   ├── supabase/         # Supabase client and database utilities
│   │   ├── ai/               # AI service clients and prompt pipelines
│   │   ├── cv/               # CV parsing and building logic
│   │   ├── subscriptions/    # Billing and subscription management
│   │   └── permissions/      # Role-based access control and authorization
│   ├── types/                # Shared TypeScript type definitions and interfaces
│   ├── config/               # Application-level configuration and constants
│   └── hooks/                # Custom React hooks
├── tests/                    # Unit, integration, and E2E test suites
├── .env.example              # Environment variables template
├── .gitignore                # Git ignore patterns
├── eslint.config.mjs         # ESLint configuration
├── next.config.ts            # Next.js configuration
├── package.json              # Project scripts and dependencies
├── README.md                 # Project documentation
└── tsconfig.json             # TypeScript configuration
```

---

## Getting Started

### Prerequisites

- **Node.js**: v18.18.0 or newer (v20+ recommended)
- **Package Manager**: `npm` (or `pnpm` / `yarn`)

### Installation

Clone the repository and install dependencies:

```bash
npm install
```

### Environment Configuration

Copy the example environment configuration:

```bash
cp .env.example .env.local
```

### Development Server

Run the development server locally:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## Available Development Commands

| Command | Description |
|---|---|
| `npm run dev` | Starts the Next.js development server with hot-reloading at `localhost:3000` |
| `npm run build` | Builds the production-ready application bundle |
| `npm run start` | Starts the production server using the built bundle |
| `npm run lint` | Runs ESLint to check for code quality and style issues |

---

## Current Status

- Initial project foundation initialized with Next.js App Router, TypeScript, and Tailwind CSS.
- Clean and modular folder structure established.
- Ready for subsequent phases (database configuration, authentication, and core domain features).
