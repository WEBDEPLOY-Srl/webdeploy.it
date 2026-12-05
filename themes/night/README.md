# Night theme preparation

Run `node themes/scripts/prepare-night.mjs` from any checkout. The script builds the current vanilla site into a temporary directory, applies the reviewed navigation, page, metadata and kiosk-switch overrides, copies any referenced theme assets that the vanilla build does not contain, and writes the uncompressed result to `themes/night-site/`.

`themes/night-site/` is generated output. The maintainable inputs are the page fragments, metadata and small kiosk switch CSS file in this directory. The kiosk page keeps its current vanilla hashed stylesheet; the switch override is emitted under the same current build hash with a content-hashed filename.
