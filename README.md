# TaskFlow Agency

A production-ready, full-stack project and task management web application built for **TaskFlow Agency**, a 12-person digital marketing agency managing campaigns and deliverables for multiple clients.

- **Live Production App:** [https://taskflow-agency-psi.vercel.app](https://taskflow-agency-psi.vercel.app)
- **Hosted Stack:** Vercel (`iad1`) + Supabase PostgreSQL (`us-east-1`, Prisma ORM v6)

## Features

- **Secure Authentication & RBAC**
  - Email/password **Sign Up** and **Log In** with client- and server-side Zod validation, `bcryptjs` password hashing (cost 12), and `HttpOnly` signed JWT cookies (`jose`).
  - Role-based access control enforced on **both UI and REST API endpoints** (unauthorized mutations or restricted resource reads return `403 Forbidden`).
  - **Manager (Admin):** Full access to all client projects and tasks; create, edit, and delete projects; manage project members; create, edit, reassign, and delete any task; view agency-wide KPIs and filter across all 12 specialists.
  - **Employee:** Access to assigned client projects and personal tasks; create tasks inside assigned projects; edit and move their own assigned tasks across `To Do → In Progress → Review → Done`; restricted from deleting projects, modifying/deleting teammates' tasks, or accessing unassigned projects.
- **Real-Time Dashboard (`/dashboard`)**
  - Live PostgreSQL-backed KPI cards: **Total Tasks**, **In Progress**, **In Review**, **Completed**, and **Overdue** highlights.
  - Active client project cards with real-time completion progress bars and team avatars.
  - Searchable, filterable task overview (Status, Priority, Project, Assignee) with quick task creation.
- **Task Management (`/tasks`)**
  - Full CRUD via slide-over drawer and delete confirmation dialogs.
  - Toggle between a **4-column Kanban Board** (`To Do`, `In Progress`, `Review`, `Done` with drag-and-drop and inline status controls) and a **Structured List View** (table on desktop, stacked cards on mobile).
  - Priorities (`Low`, `Medium`, `High`, `Urgent`), due date indicators (overdue / due soon / scheduled), and toast feedback.
- **Client Projects & Dedicated Project Details (`/projects` & `/projects/[id]`)**
  - Project name, client name, industry metadata, project brief, live progress bar (`Done` vs. total tasks), assigned team members list, and a project-scoped Kanban/List task workspace.
- **Agency Team Directory (`/team`)**
  - Read-only roster of all 12 TaskFlow Agency specialists with titles, departments, roles, contact links, and active workload counts.
- **About & Contact (`/about`)**
  - Agency overview, official email (`mailto:contact@taskflowagency.com`), and external LinkedIn and Instagram links (also available in sidebar and page footers).

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling & Icons:** Tailwind CSS v4 + Lucide React
- **Database & ORM:** PostgreSQL + Prisma ORM v6
- **Authentication & Validation:** `bcryptjs`, `jose` (HS256 JWT), `zod`
- **Deployment Target:** Vercel + Managed PostgreSQL (Supabase, Neon, Vercel Postgres, or Railway)

## Demo Credentials

Pre-seeded by `prisma/seed.ts` and available via one-click fill buttons on `/login`:

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Manager (Admin)** | Elena Vance | `manager@taskflowagency.com` | `Manager123!` |
| **Employee** | Maya Lin | `employee@taskflowagency.com` | `Employee123!` |

The seed script also creates **10 additional specialists** (12 total), **4 client marketing projects** (*Q1 Paid Ads Campaign*, *Website SEO Overhaul*, *Social Media Rebrand*, *Retention & Lifecycle Launch*), and **18 sample tasks** distributed across all 4 statuses, priorities, and deadlines.

## Project Structure

```text
taskflow-agency/
├── prisma/
│   ├── schema.prisma          # PostgreSQL schema (User, Project, ProjectMember, Task)
│   ├── migrations/            # Versioned Prisma SQL migrations
│   └── seed.ts                # Idempotent seed script (12 users, 4 projects, 18 tasks)
├── scripts/
│   └── local-pg.mjs           # Optional dev-only local PostgreSQL runner
├── src/
│   ├── middleware.ts          # Edge JWT guard for protected pages
│   ├── lib/                   # Prisma client, auth, RBAC, queries, Zod schemas, types
│   ├── components/            # AppShell, TaskWorkspace, TaskDrawer, ProjectModal, UI primitives
│   └── app/
│       ├── (auth)/            # /login, /signup
│       ├── (app)/             # /dashboard, /projects, /projects/[id], /tasks, /team
│       ├── about/             # /about (works signed in or signed out)
│       └── api/               # REST API routes with Zod validation & RBAC checks
├── .env.example
└── package.json
```

## Local Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Set the required variables in `.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/taskflow?schema=public"
DIRECT_URL="postgresql://postgres:postgres@localhost:5432/taskflow?schema=public"
JWT_SECRET="replace-with-a-strong-random-secret-key-at-least-32-chars"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

> **No local PostgreSQL installed?** You can start the included dev-only embedded PostgreSQL server in a separate terminal:
> ```bash
> npm run db:local
> ```
> Then set both `DATABASE_URL` and `DIRECT_URL` to `"postgresql://postgres:postgres@127.0.0.1:5433/taskflow?schema=public"` in `.env`.

### 3. Run Database Migrations & Seed

```bash
npx prisma migrate deploy
npm run db:seed
```

*(For schema development changes, use `npm run db:migrate` to create and apply a new migration.)*

### 4. Start the Application

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) and sign in with either demo account.

## Useful Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Generate Prisma Client and run production Next.js build |
| `npm run start` | Start production Next.js server |
| `npm run typecheck` | Run TypeScript strict type check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint (`next lint`) |
| `npm run db:local` | Start optional local dev PostgreSQL server on port `5433` |
| `npm run db:deploy` | Apply committed Prisma migrations (`prisma migrate deploy`) |
| `npm run db:seed` | Populate/update the 12 employees, 4 client projects, and 18 tasks |

## Deploying to Production (Vercel + Managed PostgreSQL)

1. **Provision PostgreSQL:** Create a managed PostgreSQL database on **Supabase**, **Neon**, **Vercel Postgres**, or **Railway**. For Supabase on Vercel (IPv4 serverless functions), use the **Supavisor shared pooler**:
   - `DATABASE_URL` — Transaction pooler (port `6543`) with `?pgbouncer=true&connection_limit=1&sslmode=require`
   - `DIRECT_URL` — Session pooler (port `5432`) with `?sslmode=require` (used by Prisma Migrate)
2. **Import to Vercel:** Connect your Git repository to Vercel (or deploy via Vercel CLI / MCP).
3. **Configure Environment Variables in Vercel:**
   - `DATABASE_URL` — Pooled PostgreSQL connection string (`sensitive`).
   - `DIRECT_URL` — Direct / Session-mode PostgreSQL connection string for migrations (`sensitive`).
   - `JWT_SECRET` — A cryptographically random string (at least 32 characters, e.g., `openssl rand -hex 32`).
   - `NEXT_PUBLIC_APP_URL` — Your deployed production URL without a trailing slash (e.g., `https://taskflow-agency-psi.vercel.app`).
4. **Build Settings:** Vercel runs `npm run build`, which automatically executes `prisma generate && next build`.
5. **Run Migrations & Seed Against Production Database:**
   - **macOS / Linux:**
     ```bash
     DATABASE_URL="your-pooled-url" DIRECT_URL="your-direct-url" npx prisma migrate deploy
     DATABASE_URL="your-pooled-url" DIRECT_URL="your-direct-url" npm run db:seed
     ```
   - **Windows PowerShell (process-scoped, without modifying `.env`):**
     ```powershell
     $env:DATABASE_URL="your-pooled-url"
     $env:DIRECT_URL="your-direct-url"
     npx prisma migrate deploy
     npm run db:seed
     Remove-Item Env:DATABASE_URL, Env:DIRECT_URL
     ```

## Scope

In accordance with project requirements, this workspace intentionally focuses on core agency project and task management and does **not** include native mobile apps, video calling/WebRTC, payment/invoicing gateways, or real-time chat/messaging.
