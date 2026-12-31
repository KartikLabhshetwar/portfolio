# Portfolio: guide for Claude

Personal portfolio. Astro 6 (Cloudflare Workers SSR for the HTML pages, prerender for `/llms*.txt` and assets), Tailwind v4, React 19 islands, Keystatic CMS. Canonical domain: **kartiklabhshetwar.com** (set once in `astro.config.mjs` → `site`; `robots.txt`, the sitemap, and `/llms.txt` all derive from it).

## Package manager: pnpm: NOT npm or bun

The lockfile is `pnpm-lock.yaml` and the version is pinned in `package.json` → `packageManager`. Never run `npm install` or `bun install` here (it creates a competing lockfile and confuses Cloudflare's deploy detection).

- Install: `pnpm install`
- Dev (site + `/keystatic`): `pnpm dev` (<http://localhost:4321>)
- Build: `pnpm build`
- Test (vitest): `pnpm test`
- Type-check: `pnpm check`
- Deploy to Cloudflare: `pnpm exec wrangler deploy` (or `make deploy`)

`make help` lists everything. pnpm v10 skips dependency build scripts by default: the ones this project needs (`workerd`, `esbuild`, `sharp`, `@tailwindcss/oxide`) are allow-listed in `package.json` → `pnpm.onlyBuiltDependencies`. `workerd` runs the Cloudflare prerender during `astro build`, so don't remove it.

## Stack & layout

- `src/data/*.ts`: profile, experience, projects (plain TS, not content collections).
- `src/content/blog/<slug>/index.mdoc`: blog posts (Markdoc collection), editable via Keystatic at `/keystatic`.
- `src/components/NewsletterSubscribe.astro`: plain link to the newsletter on Substack, configured by `profile.newsletterUrl` in `src/data/profile.ts`. Subscriptions and publishing are managed on Substack.
- `src/lib/redis.ts`: shared Redis connection for article view counts.
- `src/lib/env.ts`: `resolveEnv<T>()`, the one place that reads runtime secrets from `cloudflare:workers` with a `process.env` fallback.
- `src/lib/accept.ts` + `src/middleware.ts`: Accept negotiation. Pure RFC 9110 parser with a thin middleware shell over it.
- `src/lib/page-markdown.ts`: the Markdown representation of every HTML page (and the 404 body), built from the same data the pages render.
- `src/lib/structured-data.ts`: the schema.org JSON-LD `@graph` injected by `Base.astro`.
- `src/pages/llms.txt.ts`: **generated** `/llms.txt`; edit the data, not the output.

## Conventions

- **Type:** Geist for UI, headings, and article body; system monospace only for code.
- **Projects:** action-led, verb-first descriptions + an optional `impact` metric (downloads/DAU/"Latest").
- **Link preview card:** `pnpm og` redraws `public/kartik-labhshetwar.png` from `profile.ts` (needs local Google Chrome). The build does not run it, so run it and commit the image after changing the name, role, or tagline.
- **Newsletter:** `/newsletter` and article subscription links send readers to `profile.newsletterUrl` on Substack. The site does not collect emails or send newsletters. Publish and manage subscribers in Substack; no newsletter API keys or sending scripts are needed.
- **Agent-readiness (don't regress these):** every HTML page serves Markdown from the same URL when the request sends `Accept: text/markdown` (<https://acceptmarkdown.com>), with `Vary: Accept` on every response and `406` when nothing acceptable can be produced. That negotiation happens in `src/middleware.ts`, and **Astro middleware only runs for on-demand routes**: so the eight page routes plus `src/pages/404.astro` carry `export const prerender = false`. Removing that line silently drops the page out of negotiation. Add a page → add its route to `pageMarkdown()` too, plus the 404's link list and `/llms.txt`. A 404 also answers in Markdown for any client that never named `text/html` (curl, crawlers), which is what makes the recovery body reachable without a custom Accept header.
- **Sitemap:** `@astrojs/sitemap` can't see on-demand *dynamic* routes, so blog URLs come from `customPages` in `astro.config.mjs`, read straight from `src/content/blog/`. Static on-demand routes (`/`, `/about`, `/work`, `/blog`, `/contact`, `/privacy`) it still finds on its own.
- **Trust anchors:** `/about`, `/contact`, `/privacy` are the pages agents check before recommending a site, so each needs real content (500+ characters) in the raw HTML. They are linked from the footer and ⌘K, deliberately not from the top nav. `/privacy` describes what the code actually does: update it when a processor (Substack, Upstash, Cloudflare) is added or dropped, and update the shared `policyUpdated` date in `src/data/policies.ts`.
- **Commits:** conventional style (`feat:`, `fix:`…), no AI attribution footer. Default branch is `main`; work happens on feature branches.

## Env vars (`.env` locally, Cloudflare dashboard in prod: see `.env.example`)

- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`: article view counts (runtime, via `cloudflare:workers` env).
- `MUX_TOKEN_ID` / `MUX_TOKEN_SECRET`: in `.env` but **unused by any code** (leftover). Safe to delete unless a Mux feature is planned.

Never log secret values. There are no `console.*` statements anywhere in `src/`: keep it that way; if you must debug a secret, log only `Boolean(value)` and remove it before committing. `scripts/` is exempt: those are CLIs and are expected to print.

## Don't commit

`.env`, `.agents/`, `.claude/`, `skills-lock.json` (all gitignored: agent tooling, not project files).
