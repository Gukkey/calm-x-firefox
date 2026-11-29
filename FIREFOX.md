# Firefox development build

This fork keeps the root extension files identical to upstream. A small build script creates a Firefox-compatible copy in `dist/firefox/`, so pulling upstream changes does not require resolving conflicts in the extension's JavaScript, CSS, or manifest.

## Requirements

- Node.js 20 or newer
- Firefox 128 or newer

Firefox 128 is the minimum because the extension uses a `world: "MAIN"` content script to filter X's notification count from the tab title.

## Build

```sh
node scripts/build-firefox.mjs
```

The script:

- Copies the extension and bundled fonts into `dist/firefox/`.
- Rewrites the content-script font URLs to Firefox-compatible relative paths.
- Adds a stable local add-on ID and the minimum Firefox version.
- Places the toolbar action in Firefox's navbar.

The default local add-on ID is `calm-x@local`. To override it, set `FIREFOX_ADDON_ID` before running the build. Choose a unique ID before publishing to AMO.

## Load in Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on**.
3. Select `dist/firefox/manifest.json`.

After changing or pulling extension source files, rerun the build and reload the temporary add-on from the same page.

## Lint

```sh
npx --yes web-ext lint --source-dir dist/firefox
```

## Firefox test checklist

- The toolbar button opens the settings popup.
- The **Calm** item opens the embedded settings panel, and Escape closes it.
- Notification counts disappear from the tab title without an update loop or page freeze.
- Bell, chat badge, notification filters, metric hiding, and sidebar controls work.
- Serif, sans-serif, and monospace themes load their bundled fonts.
- Light and dark Calm themes stay coherent when Firefox/Zen uses the opposite system theme; X default follows the native X theme.
- Settings update live and persist after reloading the extension and restarting Firefox.
- Reset restores defaults, and Alt+Shift+M temporarily reveals hidden metrics.
- X and Twitter pages work across SPA navigation and back/forward navigation.
- No extension errors appear in the browser console.

## Notes

- The existing `chrome.*` callback APIs are supported by Firefox, so upstream runtime code does not need a polyfill or namespace rewrite.
- The root extension remains loadable in Chrome.
- Firefox stores extension settings separately from Chrome; existing Chrome settings do not transfer automatically.
- Firefox does not support the Badging API, so installed-app icon badges are unavailable. The existing feature detection prevents errors.
- AMO publishing is not part of this local build. A future signed release will need a permanent add-on ID, the required data-collection declaration, and AMO signing. Until then, `web-ext lint` reports one expected data-collection warning.
