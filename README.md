# Next Drizzle Blog Platform

A full-stack blogging starter built with:

- Next.js App Router (`next@16`)
- Drizzle ORM + Neon Postgres
- Auth.js (`next-auth@5 beta`) with Google and GitHub OAuth
- shadcn-style UI primitives
- Zustand for optimistic likes state

## Features

- OAuth sign-in (Google + GitHub)
- Post CRUD (create, edit, delete)
- Image upload for posts (stored at `public/uploads`)
- Like/unlike posts
- Comment on posts
- Share button (Web Share API + clipboard fallback)
- Author dashboard

## 1. Environment variables

Copy `.env.example` to `.env.local` and fill values:

```bash
DATABASE_URL=
AUTH_SECRET=
AUTH_URL=http://localhost:3000
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
AUTH_GITHUB_ID=
AUTH_GITHUB_SECRET=
```

## 2. Run database setup

Generate SQL migrations or push directly:

```bash
npm run db:generate
npm run db:push
```

## 3. Start development server

```bash
npm run dev
```

Open `http://localhost:3000`.

## Notes

- Upload route limits image size to 5MB and accepts png/jpeg/webp/gif.
- Build and lint are passing in this project state.
