# Phase 3 — Native Paperback 0.9

The accepted legacy 0.8 build remains at /0.8/ and /0.8-v020/. The new 0.9 build is isolated in native09/ and published to /0.9/stable/. The native sources use different source identifiers to allow side-by-side testing without overwriting installed legacy sources. Reading history does not automatically migrate. Both builds share the same underlying catalog/parser and publisher attribution.

Acceptance on Paperback 0.9: add the new URL, verify both sources are listed as native rather than LEGACY (0.8), install each, search, open details, read the synthetic chapter and an actual Pepper & Carrot episode. Verify the old 0.8 repository remains accessible. The app itself must be tested on a device.

The 0.9 SDK remains prerelease and is pinned to 1.0.0-alpha.89, the version used by Paperback-iOS/extensions-default's 0.9 branch. Reference: https://github.com/Paperback-iOS/extensions-default/tree/0.9.
