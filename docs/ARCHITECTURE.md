# Architecture

```
src/
  app/
    page.tsx            public page (server-rendered card + PublicCard)
    admin/page.tsx      login form or dashboard
    api/
      login, logout     admin session cookie
      content           GET/PUT the page content (admin)
      upload            POST an image (admin) -> /api/media/<id>
      media/[id]        serve an uploaded image
      track             count a visit, link tap or language switch (public)
      stats             daily stats for the dashboard (admin)
    globals.css         all styles (themes, dashboard)
  client/
    data.ts             interface strings (en/ar/sv), themes, gifts, icons
    render.ts           pure HTML renderers for the card (server and browser)
    controller.ts       makes a card interactive (tabs, gifts, language, taps)
    effects.ts          bursts, stickers, gift banner and full-screen gifts, stories
    dashboard.ts        the editor, live preview and Stats view
  components/           thin React wrappers that mount the client modules
  lib/
    types.ts            the Content shape
    defaults.ts         placeholder content
    sanitize.ts         validates every save from the dashboard
    links.ts            safe URL, image and link helpers, Spotify track ids
    store.ts            key-value storage: Netlify Blobs, or .data/ files locally
    content.ts          load and save content
    auth.ts, session.ts admin password and signed session cookie
    stats.ts            visit counting and summaries
    media.ts            image type detection
tests/                  Vitest unit tests
```

## Rendering

The card is built from HTML strings by `src/client/render.ts`. The server
renders it on every request (`force-dynamic`), so the page shows instantly,
works without JavaScript and is readable by search engines and link previews.
In the browser, `controller.ts` takes over the same element and re-renders it
when the visitor switches language or tab. The dashboard preview uses the same
renderer, so it always matches the real page.

Every value from content passes through `esc()`, `safeUrl()` (http/https only)
or `safeImg()` (only `/api/media/<id>` or a small inline image) before it lands
in HTML.

## Storage (Netlify Blobs)

Three stores, created automatically on first write:

| Store | Keys | Holds |
| --- | --- | --- |
| `site` | `content` | the page content JSON |
| `media` | random ids | uploaded images, with their type |
| `stats` | `stats/YYYY-MM-DD` | one record per day (UTC) |

When the code is not running on Netlify (local `next dev`, tests) the same
interface writes files under `.data/` instead.

Blobs has no atomic increments, so the visit counter reads, changes and writes
the day's record. Two events in the same instant can lose one count. For a
personal page that is acceptable; a busy site would move stats to a database.

## Security

- **Admin login:** one password from `ADMIN_PASSWORD`, compared in constant
  time, with a short delay after a wrong try. A session is an HMAC-signed
  cookie (`httpOnly`, `secure`, `SameSite=Lax`) valid for 14 days, signed with
  `SESSION_SECRET`.
- **Writes** (`PUT /api/content`, uploads, login, logout) refuse requests whose
  `Origin` is another site.
- **Content** is validated by `sanitizeContent()`: unknown fields dropped, text
  cut to size, ids checked, links limited to 40, only the three money links.
- **Uploads:** up to 5 MB; the type is detected from the file's bytes and must
  be PNG, JPEG, GIF or WebP (never SVG). Images are served with
  `Content-Security-Policy: default-src 'none'` and `nosniff`.
- **Headers** for every page: `X-Frame-Options: DENY`, `nosniff`,
  `Referrer-Policy`, `Permissions-Policy` (see `next.config.mjs`).

## Privacy of stats

No cookies or local IDs for visitors, and no IP addresses stored. A unique
visitor is a hash of IP address, browser and date with a secret salt, so it
cannot be reversed and changes every day. Country comes from Netlify's geo
header. Bots and signed-in admin visits are skipped.

## Checks

`npm run typecheck`, `npm test` and `npm run build` run in GitHub Actions on
every push and pull request (`.github/workflows/ci.yml`).
