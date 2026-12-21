# Elevate (Frontend)

Frontend for **Elevate**, a learning-platform web app for creating and sharing structured learning paths (courses, roadmaps, and lessons).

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
  - Google and GitHub OAuth login
- **OAuth callbacks** (`/auth/google/callback`, `/auth/github/callback`)
  - Exchanges the provider `code` with the Elevate API
- **App shell / dashboard** (`/dashboard`)
  - Protected sidebar layout
  - Lists the signed-in user's courses from `GET /course`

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
- `/auth/google/callback` → Google OAuth callback
- `/auth/github/callback` → GitHub OAuth callback
- `/dashboard` → Protected dashboard (wrapped by `AppLayout`)

## Auth Notes

The frontend talks to the Nest API with JWT Bearer tokens:

- Google/GitHub login starts at the provider, then `POST /auth/google/login` or `POST /auth/github/login` with `{ code }`
- `GET /user/profile` restores the current user on app load
- `POST /auth/refresh` rotates tokens when an access token expires
- `POST /auth/signout` logs the user out

Implementation details:

- Access and refresh tokens are stored in `localStorage`
- Axios attaches `Authorization: Bearer <access_token>`
- A `401` on a protected route tries refresh once, then redirects to `/login`
- Session state lives in Zustand; profile and course data live in TanStack Query

## Project Status

Auth, session restore, and the dashboard course list are wired to the backend. Course creation/management, account flows, and planner features are still in progress.

## License

TBD
