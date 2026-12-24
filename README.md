# Sunrise Property

A luxury real estate site for Dubai, Los Angeles and Miami: public listings with search, filters and maps, a contact inbox, and an admin panel where agents and admins manage properties.

## Stack

| Area     | Tools                                                                                         |
| -------- | --------------------------------------------------------------------------------------------- |
| Monorepo | pnpm workspaces, Turborepo                                                                    |
| Web      | Next.js 16 (App Router, React Compiler), React 19, TypeScript, Tailwind CSS 4, shadcn/ui      |
| Data     | TanStack Query (client), Server Components with cached `fetch` (public pages), Zustand (auth) |
| Forms    | React Hook Form with the same Zod schemas the API validates with                              |
| API      | Express 5, Mongoose 9, TypeScript run directly by Node's type stripping (no build step)       |
| Auth     | JWT access token plus an httpOnly refresh-token cookie, rotated on refresh                    |
| Quality  | ESLint, Prettier, `node:test`, GitHub Actions                                                 |

## Layout

```
apps/web         Next.js frontend
apps/api         Express API
packages/shared  Zod schemas and response types shared by both apps
```

The browser only talks to the web app. Next.js proxies `/api/*` to the API, which keeps the auth cookies first-party. Public pages (home, listings, locations, contact) are rendered on the server for SEO. The admin panel at `/admin` is client-rendered behind a sign-in check.

## Getting started

Requires Node.js 24+ and pnpm 10.

```sh
pnpm install
cp apps/api/.env.example apps/api/.env       # then fill in MongoDB and JWT secrets
cp apps/web/.env.example apps/web/.env.local
pnpm create-admin                            # creates the first admin from ADMIN_* in apps/api/.env
pnpm dev                                     # web on http://localhost:3000, API on http://localhost:3402
```

`ALLOWED_ORIGINS` in `apps/api/.env` must include the web app's origin (`http://localhost:3000` locally).

## Scripts

Run from the repository root:

| Script                              | What it does                                  |
| ----------------------------------- | --------------------------------------------- |
| `pnpm dev`                          | Both apps in watch mode                       |
| `pnpm build`                        | Production build of the web app               |
| `pnpm start`                        | Starts the API                                |
| `pnpm lint` / `pnpm typecheck`      | ESLint / TypeScript across the workspace      |
| `pnpm test`                         | API and web tests (`node:test`)               |
| `pnpm format` / `pnpm format:check` | Prettier write / check                        |
| `pnpm create-admin`                 | Creates the admin user (skipped if it exists) |

CI runs `format:check`, then `lint`, `typecheck`, `test` and `build` on every push to `main` and every pull request.

## Deployment

- **Web (Vercel):** Root Directory `apps/web`. Set `API_ORIGIN` to the API's public URL. It is read at build time for the `/api` proxy. Set `SITE_URL` to the site's public address (e.g. `https://example.com`), used in link previews and the sitemap; without it the Vercel production domain is used.
- **API (Render):** Root Directory `apps/api`, build `corepack enable && pnpm install --frozen-lockfile`, start `node src/server.ts`, Node 24. Set the variables from `apps/api/.env.example`, with `TRUST_PROXY_HOPS=2` and the site's domain in `ALLOWED_ORIGINS`.

## License

This project is licensed under the MIT License. it is.
