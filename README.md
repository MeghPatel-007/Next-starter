# @meghpatel-007/next-starter

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://next-starter-one-indol.vercel.app/)
[![npm version](https://img.shields.io/npm/v/@meghpatel-007/next-starter?style=for-the-badge&logo=npm&color=CB3837)](https://www.npmjs.com/package/@meghpatel-007/next-starter)

**Live Demo:** [next-starter-one-indol.vercel.app](https://next-starter-one-indol.vercel.app/) · **npm Package:** [@meghpatel-007/next-starter](https://www.npmjs.com/package/@meghpatel-007/next-starter)

```bash
npx @meghpatel-007/next-starter my-app
```

Creates a complete, independently installable Next.js 16 project: app router, dashboard pages, auth page layouts, theme customizer, landing page, and a full shadcn/ui component set.

## Screenshots

Light and dark dashboards, plus landing-page previews (hosted in the repo):

- [Dark dashboard](https://github.com/MeghPatel-007/Next-starter/raw/main/template/public/dashboard.png)
- [Light dashboard](https://github.com/MeghPatel-007/Next-starter/raw/main/template/public/dashboard-light.png)
- [Dashboard 2](https://github.com/MeghPatel-007/Next-starter/raw/main/template/public/dashboard-dark.png)

## Requirements

- Node.js **20.12 or newer** (`node --version`)
- Optional: Git for repo initialization, and npm/pnpm/Bun for dependency installation

## Usage

```bash
# npm
npx @meghpatel-007/next-starter my-app

# pnpm
pnpm dlx @meghpatel-007/next-starter my-app

# Bun
bunx @meghpatel-007/next-starter my-app
```

Interactive setup asks three questions when not passed as flags:

1. Whether to install dependencies (default: yes).
2. Which package manager to use — npm, pnpm, or Bun. Your choice is pre-selected when it matches the runner (`npx` → npm, `pnpm dlx` → pnpm, `bunx` → Bun).
3. Whether to initialize a Git repository (default: yes, `git init` only — no auto commit).

Non-interactive use:

```bash
npx @meghpatel-007/next-starter my-app --no-install --no-git
npx @meghpatel-007/next-starter my-app --install --pm pnpm --git
```

Full options:

```text
--pm <npm|pnpm|bun>       install dependencies with this package manager
--install / --no-install  install template dependencies
--git / --no-git          initialize a Git repository
--version, -v
--help, -h
```

Project names must be valid npm package names (lowercase, no spaces, no leading dot/underscore, scoped names like `@acme/my-app` are allowed). Invalid names are rejected with a reason; they are never silently rewritten.

## Destination rules

- The project is created inside your current working directory.
- An existing non-empty directory is **never** overwritten or deleted.
- Interrupted runs leave partial files behind; delete the folder yourself to retry.

## Generated project structure

```text
my-app/
├── src/
│   ├── app/                 # App Router: landing, (auth), (dashboard) route groups
│   ├── components/          # shadcn/ui components, theme customizer, app sidebar
│   ├── components/ui/       # shadcn primitives (button, chart, dialog, …)
│   ├── config/              # site branding (src/config/site.ts) + theme data
│   ├── contexts/ hooks/ lib/ types/ utils/
│   └── proxy.ts             # middleware-style proxy (redirects /login, /register, /auth/*)
├── public/                  # demo images and favicon
├── components.json          # shadcn/ui configuration
├── next.config.ts · tsconfig.json · eslint.config.mjs · postcss.config.mjs
├── package.json             # renamed to your project name; template deps intact
└── .gitignore
```

## Development commands (inside the generated project)

```bash
npm run dev        # or: pnpm dev / bun dev
npm run build      # production build (Next.js 16 + Turbopack)
npm run start      # serve the production build
npm run lint       # ESLint
```

## What's included

- **Dashboards**: two dashboard layouts with charts, data tables, and stat cards
- **Pages**: tasks, users, calendar, chat, mail, settings (account/appearance/billing/connections/notifications), pricing, FAQs
- **Auth pages**: three sign-in, sign-up, and forgot-password layouts plus error pages (forbidden, not-found, unauthorized, maintenance)
- **Landing page**: hero, features, pricing, testimonials, FAQ, contact, CTA
- **Theme system**: dark/light mode, sidebar themes, a theme customizer with preset palettes

All dashboard/chat/mail/user data behind these pages is **local JSON mock data** — no backend, no real authentication, and the sign-in/sign-up pages are layout demos only, not working integrations.

## Technology stack

- Next.js 16 (App Router, Turbopack), React 19.3
- Tailwind CSS 4 · shadcn/ui (base-nova style) · lucide-react icons
- TypeScript, ESLint, PostCSS
- @tanstack/react-table, recharts, react-hook-form + zod, @dnd-kit, zustand

## Customization

- Brand name, repo links and description: edit `src/config/site.ts` in the generated project.
- Colors/typography: `src/app/globals.css` and the theme presets in `src/utils/*-theme-presets.ts`.
- Sidebar items: `src/contexts/sidebar-config.ts`.
- Layouts and page content: `src/app/**` — plain React code, no hidden generators.

## License and attribution

MIT. The template derives from [shadcn-dashboard-landing-template](https://github.com/shadcnstore/shadcn-dashboard-landing-template) by ShadcnStore (MIT, © 2025); the CLI tooling and template modifications are © 2026 Megh Patel. The upstream [License.md](https://github.com/shadcnstore/shadcn-dashboard-landing-template/blob/main/License.md) is preserved in each generated project.

## Contributing

Issues and pull requests are welcome at the [repository](https://github.com/MeghPatel-007/Next-starter). For local development: `npm test` runs the package verification suite (CLI startup, name/destination validation, a full scaffold into a temp folder, tarball inspection, and a packed-tarball run).

## Known limitations

- Windows, macOS, and Linux are supported; the template itself is tested on Windows 11 with Node 24.
- Git initialization requires the `git` CLI on `PATH`.
- The bundled Bun/pnpm/npm lockfiles are deliberately absent — the first install in your project produces its own lockfile.
- Demo integrations (chat, mail, notifications, reports) run entirely on mock data.
