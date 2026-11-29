# calm x firefox

A fork of [lauriparonen/calm-x](https://github.com/lauriparonen/calm-x) since it does not have firefox extension support.

## Install in Firefox or Zen Browser

1. Install Node.js 20 or newer.
2. Clone this repository and run:
   ```sh
   node scripts/build-firefox.mjs
   ```
3. Open `about:debugging#/runtime/this-firefox` in Firefox or Zen.
4. Click **Load Temporary Add-on…**
5. Select `dist/firefox/manifest.json`.

After changing extension files, rebuild and reload the temporary add-on from the same debugging page. Temporary add-ons are removed when the browser restarts, so load them again after restarting.
