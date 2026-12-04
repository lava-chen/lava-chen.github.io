# Lava Chen

Personal academic site and blog about hydrology, machine learning, and agent systems.

## Development

Use Node.js 24 and the pnpm version specified in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
node scripts/verify-export.mjs
```

Write posts in `content/blog/<slug>.md` with `title`, `date`, `tags`, and an optional
`summary` and `draft: true`. Published posts appear in the archive and RSS feed.
Markdown supports tables, code blocks, and LaTeX.

## Deployment

- GitHub Actions builds and verifies the static export on pull requests, `site/**`
  branches, and `main`. The GitHub Pages workflow also serves the existing custom
  domain [lavachen.xyz](https://lavachen.xyz).
- The static export requires no database or private API token. If the repository
  is linked to Vercel in the future, use the same install, build and verification
  commands there. Domain migration is separate from a normal content release.

The academic layout draws on [AstroPaper](https://astro-paper.pages.dev/) while
keeping the original Next.js application and article URLs.
