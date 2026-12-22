# Butchxrz Paperback Extensions

Independent extensions for Paperback 0.8 on iOS. This project is not affiliated with Paperback.

## Status

Development preview, v0.1.0. The first source, **Paperback Smoke Test**, uses original synthetic test pages only. It is not a real manga catalog.

## Development

Use Node.js 22. Run `npm install` once, then `npm run check`, `npm test` and `npm run bundle`. The latter creates the static output in `bundles/`. Use `npm run serve` for local device testing. The initial dependency versions are pinned; commit a generated package-lock.json after a successful clean installation.

## Publishing

The GitHub Actions workflow builds and validates the registry, then deploys GitHub Pages from main. Set Settings > Pages > Source to **GitHub Actions** once. Expected registry base URL after successful deployment:

`https://butchxrz.github.io/paperback-extensions/0.8/`

Do not use the URL until the deployment succeeds. Add it in Paperback under Settings > Extensions > Add repository.

## Layout

- `src/SmokeTest/`: synthetic source and catalog.
- `scripts/`: generated PNG assets and registry verification.
- `tests/`: automated smoke tests.
- `docs/`: acceptance criteria and planned source development.

Only add sources for content that the upstream service authorizes for access. No secrets or personal credentials belong in this repository. Paperback 0.9 uses a different API and will require a separate build target.

## References

- https://github.com/Paperback-iOS/extensions-default/tree/0.8
- https://github.com/Paperback-iOS/paperback-toolchain
