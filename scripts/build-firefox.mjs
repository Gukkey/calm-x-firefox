import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist', 'firefox');
const addonId = process.env.FIREFOX_ADDON_ID || 'calm-x@local';
const chromeFontPrefix = 'chrome-extension://__MSG_@@extension_id__/';
const validAddonId = /^(?:[a-zA-Z0-9-._]{0,80}@[a-zA-Z0-9-._]+|\{[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\})$/;

if (!validAddonId.test(addonId)) {
  throw new Error(`Invalid Firefox add-on ID: ${addonId}`);
}

const excluded = new Set(['.git', 'dist', 'node_modules', 'scripts']);
const excludedFiles = new Set(['.gitignore', 'FIREFOX.md', 'README.md']);

async function copyExtension(source, destination, relative = '') {
  await mkdir(destination, { recursive: true });

  for (const entry of await readdir(source, { withFileTypes: true })) {
    const entryRelative = path.join(relative, entry.name);
    const firstSegment = entryRelative.split(path.sep)[0];
    if (excluded.has(firstSegment) || excludedFiles.has(entryRelative)) continue;

    const sourcePath = path.join(source, entry.name);
    const destinationPath = path.join(destination, entry.name);

    if (entry.isDirectory()) await copyExtension(sourcePath, destinationPath, entryRelative);
    else if (entry.isFile()) await copyFile(sourcePath, destinationPath);
  }
}

await rm(output, { recursive: true, force: true });
await copyExtension(root, output);

const manifestPath = path.join(output, 'manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));

manifest.action = {
  ...manifest.action,
  default_area: 'navbar',
};

manifest.browser_specific_settings = {
  ...manifest.browser_specific_settings,
  gecko: {
    ...manifest.browser_specific_settings?.gecko,
    id: addonId,
    strict_min_version: '128.0',
  },
};

await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

const fontsPath = path.join(output, 'fonts.css');
const fonts = await readFile(fontsPath, 'utf8');

if (!fonts.includes(chromeFontPrefix)) {
  throw new Error('fonts.css no longer contains the expected Chrome font URL prefix; update the Firefox build script.');
}

// Firefox resolves URLs in injected content-script CSS relative to the stylesheet.
await writeFile(fontsPath, fonts.replaceAll(chromeFontPrefix, ''));

console.log(`Firefox extension built at ${output}`);
console.log(`Add-on ID: ${addonId}`);
