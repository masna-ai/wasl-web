# wasl-web

The public website for Wasl, meant for `waslhq.com`. Plain HTML, CSS and JavaScript; the build needs only Node 18 or
newer and installs nothing.

```bash
npm run dev      # build, serve http://localhost:4173 and rebuild on changes
npm run build    # write the site to dist/
npm run check    # check links in dist/; add "-- --docs ../wasl/wasl-docs" to check documentation links too
```

## Where things are

| Path | Holds |
|---|---|
| `src/pages/` | One file per page. It starts with the page's title and description |
| `src/layout.html` | The header, footer and metadata every page shares |
| `src/styles.css`, `src/app.js` | Styles; menu, copy buttons and forms |
| `src/public/` | Files copied as they are: logos, images, `config.js` |
| `src/compose.yaml` | The Developer Edition file people download. Published only after the release |
| `scripts/site.mjs` | Documentation address, release switch and redirects from old addresses |

`src/public/config.js` holds the lead form's address and the Google Analytics ID. Analytics load on `waslhq.com` only.

## Brand

Wasl Blue `#2E6BFF`, Midnight `#111827` and white. The logo files come from `docs/brand` in the Wasl repository.

## What the site may claim

Every statement must be true of the current release. Check it against the documentation, mark Preview features as
Preview, and do not say Wasl is open source: the Developer Edition is free to use, its source is private.

## Release day

Until the release, the Developers page collects email addresses instead of offering a download. To open the download:

1. Make the `wasl-studio` and `wasl-gateway` images on `ghcr.io/waslhq` public, and pull them without signing in.
2. Copy `developer-edition/compose.yaml` from the release tag to `src/compose.yaml`.
3. Add the reviewed license terms as `src/pages/terms.html`. The build refuses a release without it.
4. Set `released` to `true` in `scripts/site.mjs`.
5. Run `npm run build` and `npm run check`, then follow the page yourself on a clean computer.

To see that version before then, run `WASL_WEB_RELEASED=true npm run dev`. Its link to the terms is missing until step 3.

## Deploy

A push to `main` runs `.github/workflows/deploy-pages.yml`. `waslhq.com` currently shows the `wasl-teaser` repository's
site; GitHub Pages gives a domain to one repository at a time, so remove it there before adding it here.
