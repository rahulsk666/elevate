# Elevate (Frontend)

Frontend for **Elevate**, a personal learning-plan copilot. Generate a course preview from a goal or job target, confirm it into your library, then search and ask a cited tutor.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** (development/build tooling)
- **React Router** (client-side routing)
- **Tailwind CSS v4** + Radix-based UI primitives (shadcn-style structure)
- **Axios** (API client)
- **Zustand** (auth/session state)
- **TanStack Query** (server state)
- **Lucide React** (icons)

## Current Features

- **Landing page** (`/`)
  - Product intro, feature highlights, and CTAs
- **Login page** (`/login`)
  - Email or username plus password, with Google and GitHub OAuth
- **Signup and recovery** (`/signup`, `/verify-email`, `/forgot-password`, `/reset-password`)
  - Password signup, email verification, and password reset
- **OAuth callbacks** (`/auth/google/callback`, `/auth/github/callback`)
  - Exchanges the provider `code` with the Elevate API
- **App shell / dashboard** (`/dashboard`)
  - Protected sidebar layout
  - Course cards plus planner, career, search, and tutor entry points
- **Courses** (`/courses`, `/courses/:courseId`, `/lessons/:lessonId`)
  - Library search, course workspace, and lesson view
- **Plan** (`/plan`)
  - Suggestions, generate preview, edit draft, confirm or discard
- **Career** (`/career`)
  - **Resume**: build and maintain one or more master resumes (upload PDF/DOCX, generate from profile, or structured builder), pick a primary master, edit raw LaTeX, compile to PDF via the backend, and download.
  - **Tailor to JD**: paste a job description or role and generate a tailored copy of your master resume via Gemini — the master is never overwritten.
  - **Gap targets**: analyze a job target against your primary master resume to surface skill gaps, then plan from a target.
- **Search** (`/search`) and **Tutor** (`/tutor`)
- **Account** (`/account`)
  - User profile, username, password, learner profile, and skill proficiency

## Getting Started

### Prerequisites

- **Node.js** (LTS recommended)
- **npm**
- Elevate backend running on `http://localhost:3000`

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root (or update the existing one):

```bash
VITE_API_URL=http://localhost:3000/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id
VITE_GOOGLE_REDIRECT_URI=http://localhost:5173/auth/google/callback
VITE_GITHUB_CLIENT_ID=your_github_client_id
VITE_GITHUB_REDIRECT_URI=http://localhost:5173/auth/github/callback
```

`VITE_API_URL` should point to the Elevate backend API, including the `/api` prefix.

The backend `OAUTH_CALLBACK_URL` must match `VITE_GOOGLE_REDIRECT_URI`. Google token exchange requires the same redirect URI that started the login.

### Production (Vercel)

Set these Vercel environment variables. Do not commit production values.

```bash
VITE_API_URL=https://<render-app>/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id
VITE_GOOGLE_REDIRECT_URI=https://<vercel-app>/auth/google/callback
VITE_GITHUB_CLIENT_ID=your_github_client_id
VITE_GITHUB_REDIRECT_URI=https://<vercel-app>/auth/github/callback
```

`vercel.json` rewrites client routes to `index.html` so `/auth/google/callback` and `/auth/github/callback` work on refresh. Add the production redirect URIs in the Google and GitHub OAuth consoles. Keep the localhost URIs for local login.

## CI/CD

GitHub Actions:

- Pull requests and `develop`/`main` pushes run lint and build.
- Pushes to `main` deploy production with the Vercel CLI: `vercel pull`, `vercel build --prod`, then `vercel deploy --prebuilt --prod`.
- Production `VITE_*` values stay on the Vercel project. The workflow does not commit or print them.

Vercel project:

- Leave Vercel Git production auto-deploy off so GitHub Actions owns the production release.
- Keep Git preview deployments on if you want a preview URL for each pull request.

Required GitHub secrets for production:

- `VERCEL_TOKEN` — Vercel account token
- `VERCEL_ORG_ID` — from `.vercel/project.json` after `vercel link`
- `VERCEL_PROJECT_ID` — from `.vercel/project.json` after `vercel link`

`develop` is for PRs/CI. `main` is production.

### 3. Run the development server

```bash
npm run dev
```

Vite will print the local URL (typically `http://localhost:5173`).

## Available Scripts

- `npm run dev` — Start the Vite dev server
- `npm run build` — Type-check and build for production
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run ESLint

## Project Structure

```text
src/
  api/          # Typed API calls and query keys
  auth/         # Session bootstrap and route guard
  components/   # App components and UI primitives
  hooks/        # Reusable hooks (useAuth, useCourses, useProfile)
  layouts/      # Route layouts (AuthLayout, AppLayout)
  lib/          # Axios client, Query client, token helpers
  pages/        # Route pages
  stores/       # Zustand stores
  types/        # Shared TypeScript types
```

## Routing Overview

- `/` → Landing page
- `/login` → Login page (wrapped by `AuthLayout`)
- `/signup` → Password signup
- `/verify-email` → Email verification from the signup link
- `/forgot-password` → Request a password reset link
- `/reset-password` → Set a new password from the reset link
- `/auth/google/callback` → Google OAuth callback
- `/auth/github/callback` → GitHub OAuth callback
- `/dashboard` → Protected dashboard (wrapped by `AppLayout`)
- `/courses` → Course library
- `/courses/:courseId` → Course workspace
- `/lessons/:lessonId` → Lesson view
- `/plan` → AI planner and suggestions
- `/career` → Resume builder, JD tailoring, gap analysis
- `/search` → Hybrid lesson search
- `/tutor` → Cited tutor
- `/account` → User and learner profile

## Auth Notes

The frontend talks to the Nest API with JWT Bearer tokens:

- Password signup uses `POST /auth/signup` and does not create a session until the email is verified
- `POST /auth/login` accepts an email or username plus password
- `POST /auth/verify-email`, `POST /auth/resend-verification`, `POST /auth/forgot-password`, and `POST /auth/reset-password` handle email links
- Google/GitHub login starts at the provider, then `POST /auth/google/login` or `POST /auth/github/login` with `{ code }`
- `GET /user/profile` restores the current user on app load
- `POST /auth/refresh` rotates tokens when an access token expires
- `POST /auth/password` sets or changes the current user password
- `POST /auth/signout` logs the user out

Implementation details:

- Access and refresh tokens are stored in `localStorage`
- Axios attaches `Authorization: Bearer <access_token>`
- A `401` on a protected route tries refresh once, then redirects to `/login`
- Session state lives in Zustand; profile and course data live in TanStack Query

## Project Status

Auth, planner, career, search, tutor, account, and the course workspace are wired to the Elevate API. Generate stays a preview until Confirm writes the course tree.

## License

TBD
