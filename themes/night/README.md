# Night theme preparation

From the repository root, install the theme build dependencies with `npm ci --prefix themes --include=dev`, then run `node themes/scripts/prepare-night.mjs`. The script builds the current vanilla site into a temporary directory, applies the reviewed navigation, page, metadata and kiosk-switch overrides, copies any referenced theme assets that the vanilla build does not contain, and writes the uncompressed result to `themes/night-site/`.

The build generates small PNG sprites for displayed artwork under `themes/night-site/assets/pixel/`. The original sources are retained for open-source tool logos, Linux workstation photographs, news and newsletter imagery, the WD logo and the homepage hero.

`themes/night-site/` is generated output. The maintainable inputs are the page fragments, metadata and small kiosk switch CSS file in this directory. The kiosk page keeps its current vanilla hashed stylesheet; the switch override is emitted under the same current build hash with a content-hashed filename.
