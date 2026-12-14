# Themes

All four themes show the same content: the same links, name, bio, photo and
money buttons. A theme only changes the look and adds its own feature. The
themes are inspired by the apps' styles; they use no logos or artwork from
those apps (icons are original SVGs and emoji).

| Id | Name | Its own feature |
| --- | --- | --- |
| `tt` | TikTok style | Profile page with counters, links as a 3-column grid, and a Gifts tab. Tap a gift to select it, tap again to send. Small gifts float up; big ones play full screen. Sending the same gift again builds an x2, x3 combo on the side banner. |
| `jw` | Jawaker style | Card-game lobby: profile capsule with level, coin and fez counters, round shortcuts with a countdown to midnight, an auto-rotating promo carousel, Links/Emotes tabs with stickers and quick messages, a prize carousel for money links, and a bottom bar. |
| `ig` | IG style | Profile with gradient story ring and highlight circles that open as full-screen stories. |
| `sp` | Spotify style | Dark profile with an equalizer around the photo and an "anthem" card with Spotify's own player. |

The counters in the TikTok and Jawaker themes (views, coins, level) are for fun.
The TikTok profile counters can be edited in the dashboard.

## Where the code is

- Markup: `card()` in `src/client/render.ts` picks `tiktokHTML`, `lobbyHTML`
  or the shared hero layout (IG and Spotify).
- Styles: `src/app/globals.css`, each theme under `.t-<id>`.
- Gifts: `GIFTS` in `src/client/data.ts`, animations in `src/client/effects.ts`.
- Dashboard swatches: `THEMES` in `src/client/data.ts`.

## Adding a theme

1. Add the id to `THEME_IDS` in `src/lib/types.ts`.
2. Add it to `THEMES` in `src/client/data.ts` (name and three swatch colours).
3. Add its styles under `.t-<id>` in `globals.css`, and, if it needs its own
   layout, a branch in `card()`.
4. Run `npm test`: the render test checks every theme in every language.

## Animations

Every effect checks `motion()`: false when the admin turned animations off or
the visitor's device asks for reduced motion. Then gifts show briefly without
movement and stickers become a short message.
