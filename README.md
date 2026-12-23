# Butchxrz Paperback Extensions

Independent extensions for Paperback 0.8 and native 0.9 on iOS. This project is not affiliated with Paperback.

## Status

Development preview, v0.6.0. **Paperback Smoke Test** remains available. **Pepper & Carrot** is the first external source, a freely licensed webcomic in English. Its official episode index is queried at runtime; no comic pages are hosted by this repository.

## Development

Use Node.js 22. Run `npm ci`, then `npm run check`, `npm test` and `npm run bundle`. The latter creates the static output in `bundles/`. Use `npm run serve` for local device testing. Both dependency lockfiles are committed. CI uses npm ci for reproducible installations.

## Publishing

The GitHub Actions workflow builds and validates the registry, then deploys GitHub Pages from main. Set Settings > Pages > Source to **GitHub Actions** once. Expected registry base URL after successful deployment:

`https://butchxrz.github.io/paperback-extensions/0.8/`

Do not use the URL until the deployment succeeds. Add it in Paperback under Settings > Extensions > Add repository.

## Layout

- `src/SmokeTest/`: synthetic source and catalog.
- `src/PepperCarrot/`: official Pepper&Carrot API integration.
- `scripts/`: generated PNG assets and registry verification.
- `tests/`: automated smoke tests.
- `docs/`: acceptance criteria and planned source development.

Only add sources for content that the upstream service authorizes for access. No secrets or personal credentials belong in this repository. Paperback 0.9 is built separately in native09/ with its own pinned SDK. Native source identifiers differ from legacy identifiers to allow non-destructive testing; reading history is not migrated.

## References

- https://github.com/Paperback-iOS/extensions-default/tree/0.8
- https://github.com/Paperback-iOS/paperback-toolchain

## Pepper&Carrot attribution

Art and story by David Revoy, with translation, proofreading and other contributors credited on the original episode pages and credits artwork. Original artwork is unmodified, CC BY 4.0: https://creativecommons.org/licenses/by/4.0/. Original source and contributor credits: https://www.peppercarrot.com/en/webcomics/index.html. API: https://www.peppercarrot.com/go/documentation/130_API.html. This independent extension is not endorsed by the creator.

## Native Paperback 0.9

Install: `https://butchxrz.github.io/paperback-extensions/0.9/stable/` after successful deployment. The legacy URLs remain unchanged. For local native development use Node.js 24: `cd native09`, `npm ci`, `npm run check`, `npm test`, `npm run bundle`. Shared catalog/parser and icons are copied from the 0.8 project during preparation; modify the canonical files under root `src/`. See docs/phase-3.md.

## Komga Demo Library (0.9)

Read-only client for the publicly documented Komga demonstration server. No user login required; uses only the official public demonstration credentials. This is a sample library, not a commercial manga catalogue. The API supplies search, genre filtering, recent additions/updates and chapter pages. No personal credentials or mirrored comic files. See https://komga.org/docs/introduction/ and docs/phase-4.md.

### v0.4.1 hotfix

Encode Komga genre identifiers with reversible Paperback-safe percent encoding, preserving original labels and API filter values. Includes regression tests for multiword genres, punctuation, and Unicode. Existing manga and chapter IDs are unchanged.

## MangaDex (0.9)

Independent noncommercial source using the documented MangaDex API. English, safe-rated titles only. Credits are retained in chapter titles/version. No image hosting, ads or paid access. Removal requests: open a repository issue with the MangaDex group ID and proof of authority; the maintained removal list is checked at runtime. See docs/phase-5.md. MangaKatana remains under investigation; no public integration permission was verified.

## v0.6.0 — MangaDex improvements

Data saver toggle in extension settings (off by default); four Discover sections; bounded short-lived metadata cache and coalesced requests; Retry-After cooldown; removal list checked for search, discovery, details and reading even when metadata is cached. Existing source IDs are unchanged. See docs/phase-6.md.
