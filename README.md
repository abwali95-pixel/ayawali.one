# ayawali.one

A link-in-bio page made as a gift. Visitors see a profile, social and contact
links and send-money buttons in one of four app-inspired themes, in English,
Arabic (right to left) or Swedish. One admin edits everything from a dashboard
and sees visit stats.

- **Public page:** `/`
- **Dashboard:** `/admin` (password protected)

Built with Next.js (App Router) and TypeScript, hosted on Netlify, with content,
images and stats kept in Netlify Blobs. No database to run, no cookies for
visitors, no ad trackers.

## Quick start (on your computer)

Needs Node.js 22.

```bash
npm install
cp .env.example .env.local   # then set ADMIN_PASSWORD and SESSION_SECRET
npm run dev                  # http://localhost:3000 and /admin
```

Locally, content, uploads and stats are saved as files in `.data/` (ignored by
git), so nothing needs setting up.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with live reload |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests (Vitest) |
| `npm run check` | Typecheck and tests together |

## Deploy to Netlify with the ayawali.one domain

1. In Netlify, **Add new site → Import an existing project** and pick this
   GitHub repository. Netlify reads `netlify.toml`; the build command is
   `npm run build` and it applies its Next.js runtime by itself.
2. In **Site configuration → Environment variables**, add:
   - `ADMIN_PASSWORD`: the dashboard password. Use a long one.
   - `SESSION_SECRET`: a long random string, for example the output of
     `openssl rand -base64 32`. Changing it signs everyone out.
3. Deploy. Netlify Blobs is turned on automatically; there is nothing to create.
4. In **Domain management**, add `ayawali.one` (and `www.ayawali.one`), then
   follow Netlify's steps to point the domain's DNS at Netlify. HTTPS is issued
   automatically.
5. Open `https://ayawali.one/admin`, sign in, edit, and press **Save changes**.

Every push to `main` deploys again. Content, images and stats live in Blobs,
not in git, so deploys never overwrite what the admin saved.

## Documentation

- [docs/ADMIN_GUIDE.md](docs/ADMIN_GUIDE.md): using the dashboard (for the page owner)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the code fits together, storage, security
- [docs/THEMES.md](docs/THEMES.md): the four themes and how to add or change one
