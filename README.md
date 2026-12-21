# Elevate (Frontend)

Frontend for **Elevate**, a learning-platform web app for creating and sharing structured learning paths (courses, roadmaps, and lessons).

This repository currently contains an early-stage UI scaffold with a landing page, OAuth login entry, and an authenticated app shell/dashboard placeholder.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** (development/build tooling)
- **React Router** (client-side routing)
- **Tailwind CSS v4** + Radix-based UI primitives (shadcn-style structure)
- **Axios** (API client)
- **Lucide React** (icons)

## Current Features

- **Landing page** (`/`)
  - Product intro, feature highlights, and CTAs
- **Login page** (`/login`)
  - Google and GitHub OAuth login buttons
- **App shell / dashboard** (`/dashboard`)
  - Sidebar layout with navigation and a dashboard placeholder
- **Auth bootstrap**
  - Fetches the current user profile on app load
  - Exposes auth state/actions through React context (`useAuth`)

## Getting Started

### Prerequisites

- **Node.js** (LTS recommended)
- **npm**

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root (or update the existing one):

```bash
VITE_API_URL=http://localhost:3000
```

`VITE_API_URL` should point to the Elevate backend API.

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
  auth/         # Auth provider (session bootstrap + login/logout actions)
  components/   # App components and UI primitives
  context/      # React context definitions
  hooks/        # Reusable hooks (e.g., useAuth)
  layouts/      # Route layouts (AuthLayout, AppLayout)
  lib/          # Utilities (Axios client, helpers)
  pages/        # Route pages (Landing, Login, Dashboard)
  types/        # Shared TypeScript types
```

## Routing Overview

- `/` → Landing page
- `/login` → Login page (wrapped by `AuthLayout`)
- `/dashboard` → Dashboard page (wrapped by `AppLayout`)

## Auth Notes (Current Implementation)

The frontend currently uses `VITE_API_URL` for backend auth/API calls:

- `GET /user/profile` — fetch current user on app load
- Redirect to `/auth/google/login` — Google OAuth login
- Redirect to `/auth/github/login` — GitHub OAuth login
- `POST /auth/signout` — logout

Implementation details:

- Axios is configured with `withCredentials: true`
- Requests include a `Bearer` token from `localStorage` if `access_token` is present
- A `401` API response triggers a redirect to `/login`

> Note: This is an early implementation and may change as backend auth contracts are finalized.

## Project Status

This is an initial frontend scaffold. Core product areas (course browsing, course creation/management, account flows, and real dashboard data) are still in progress.

## License

TBD
