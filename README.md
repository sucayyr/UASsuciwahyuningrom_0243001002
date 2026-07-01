# vue suci

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

## Database Migrations

This project uses Prisma Migrate with a baseline migration named `0_init`.

- **Fresh database**: just run `npx prisma migrate deploy` (or `npx prisma migrate dev` locally).
- **Existing database created earlier via `db push`** (i.e. it already has `User`/`LoginRecord` tables from before Migrate was adopted): run `npx prisma migrate resolve --applied 0_init` first, then `npx prisma migrate deploy`. Otherwise the first deploy fails trying to `CREATE` tables that already exist.

Also make sure `TMDB_API_KEY` is set in your `.env` file — the app needs it to talk to the TMDB API.
