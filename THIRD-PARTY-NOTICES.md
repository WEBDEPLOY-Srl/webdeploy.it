# Third-party notices

The source code of this repository is licensed under the GNU Affero General
Public License v3.0 only (`AGPL-3.0-only`), see [LICENSE.md](./LICENSE.md). The
WEBDEPLOY and inWD names and logos, photographs, customer imagery and the
written content of the website are © WEBDEPLOY S.R.L., all rights reserved,
see [LICENSES/LicenseRef-WEBDEPLOY-Reserved.txt](./LICENSES/LicenseRef-WEBDEPLOY-Reserved.txt).

Third-party material keeps its own licence. Per-file licensing is declared in
[REUSE.toml](./REUSE.toml) and checked with `reuse lint`. This file lists what
is bundled in the repository or in the built site.

## Fonts

| Font | Files | Licence | Licence text |
|---|---|---|---|
| Cormorant Garamond, © 2015 The Cormorant Project Authors (<https://github.com/CatharsisFonts/Cormorant>) | `themes/static/fonts/cormorant-garamond-*.woff2` | SIL Open Font License 1.1 | `OFL-Cormorant-Garamond.txt` beside the font files; [OFL-1.1.txt](./LICENSES/OFL-1.1.txt) |
| IBM Plex Mono and IBM Plex Sans, © 2017 IBM Corp. | `themes/static/fonts/ibm-plex-*.woff2` | SIL Open Font License 1.1 | `OFL-IBM-Plex-Mono.txt` and `OFL-IBM-Plex-Sans.txt` beside the font files; [OFL-1.1.txt](./LICENSES/OFL-1.1.txt) |
| Space Mono, © 2016 The Space Mono Project Authors (<https://github.com/googlefonts/spacemono>) | `src/static/fonts/space-mono-*.woff2` and identical copies in `themes/static/fonts/` | SIL Open Font License 1.1 | [space-mono-OFL.txt](./src/static/fonts/space-mono-OFL.txt) |
| VT323, © 2011 The VT323 Project Authors (<peter.hull@oikoi.com>) | `src/static/fonts/vt323-*.woff2` and identical copies in `themes/static/fonts/` | SIL Open Font License 1.1 | [vt323-OFL.txt](./src/static/fonts/vt323-OFL.txt) |
| Pixelarticons, © 2019 Gerrit Halfmann (<https://github.com/halfmage/pixelarticons>) | `src/static/fonts/pixelarticons*.woff2` and identical copies in `themes/static/fonts/` | MIT | [pixelarticons-LICENSE.txt](./src/static/fonts/pixelarticons-LICENSE.txt) |

The fonts are subsets in WOFF2 format, served from the site's own host.

## Browser libraries and icon data

| Library | Licence | Notes |
|---|---|---|
| [ALTCHA](https://altcha.org/) 3.6.0 | MIT | The newsletter ships the published minified external custom element, its stylesheet and its SHA worker locally. The included Svelte runtime retains its MIT notice. |
| [Leaflet](https://leafletjs.com/) 1.9.4, © 2010-2023 Volodymyr Agafonkin, © 2010-2011 CloudMade | BSD-2-Clause | Contact map in the vanilla site and theme review build. Its stylesheet and marker images are bundled. |
| [Simple Icons](https://simpleicons.org/) 16.38.0 source data | CC0-1.0 (the icon data) | The vanilla site stores selected paths in `src/partials/marks/`. Brand marks remain with their owners. |
| `simple-icons` npm package 16.38.0 | CC0-1.0 (the icon data) | The theme review build imports path data from this lockfile-pinned package. Brand marks remain with their owners. |
| [Svelte](https://svelte.dev/) 5.57.3 and [SvelteKit](https://svelte.dev/docs/kit) 3.5.0 | MIT | The theme review build includes their browser runtime. |
| [Three.js](https://threejs.org/) 0.187.0 | MIT | The theme review build uses it for the workshop painting. |

The vanilla site’s vendored browser distributions, archive integrity values and file checksums are documented in [the vendor inventory](./src/vendor/README.md).

## Map data

The contact map shows tiles and data from [OpenStreetMap](https://www.openstreetmap.org/copyright),
© OpenStreetMap contributors, available under the Open Database Licence. The map
carries the required attribution. Tiles are requested from `tile.openstreetmap.org`
when a visitor approaches or focuses the map on the contact page.

## Logos and trademarks of other parties

These appear only to identify the products or organisations they belong to.
They are not licensed by WEBDEPLOY S.R.L., are not covered by this repository's
licence, and their use implies no affiliation or endorsement.

- **Simple Icons brand marks**, from the `simple-icons` project: ActualBudget, AFFiNE,
  Alpine Linux, Ansible, Arch Linux, BorgBackup, Caddy, Collabora Online, Debian, Docker,
  Firefox, Forgejo, Grafana, Jitsi, KDE Plasma, Let's Encrypt, Libreoffice, Linux, Listmonk,
  MariaDB, Matomo, Matrix, n8n, Nextcloud, nginx, ntfy, OpenTofu, Ory, Penpot, PostgreSQL,
  Prometheus, Sentry, Temporal, Thunderbird, Trivy, Wayland and WireGuard.
- **BorgBackup logo**, `src/static/images/borgbackup-logo.svg`. Source:
  <https://github.com/borgbackup/borg/blob/master/docs/_static/logo.svg>. Recoloured to the
  WEBDEPLOY palette in 2026, shapes unchanged. Distributed under the BorgBackup licence
  (BSD-3-Clause), reproduced in
  [borgbackup-logo-LICENSE.txt](./src/static/images/borgbackup-logo-LICENSE.txt).
  WEBDEPLOY is not affiliated with and is not endorsed by the BorgBackup project.
- **BorgWarehouse mascot**, `src/partials/marks/borgwarehouse-com.html`. The leftmost paths of
  `public/borgwarehouse-logo-white.svg` in <https://github.com/Ravinou/borgwarehouse>, without
  the wordmark, as an SVG path. Simple Icons has no BorgWarehouse icon.
- **FuriLabs wordmark**, `src/partials/marks/furilabs-com.html`. Traced with potrace from the
  white logo on <https://furilabs.com>. Simple Icons has no FuriLabs icon.
- **linkding logo**, `src/partials/marks/linkding-link.html`. The `assets/logo.svg` of
  <https://github.com/sissbruecker/linkding> as a single colour, traced with potrace.
  Simple Icons has no linkding icon.

### Day/night theme tool marks

The theme prototype has 51 local marks under `themes/static/tool-marks/`. The source map
[`themes/src/lib/assets/toolBrands.json`](./themes/src/lib/assets/toolBrands.json) maps each
asset path to its upstream source URL and, when supplied, its trademark policy and notice.
The dark theme displays reduced-resolution PNG renditions of these marks. Keep the source map with the files. These marks identify the products only; they remain the property
of their owners, and their appearance does not imply affiliation or endorsement.

The inventory covers Actual Budget, AFFiNE, Alpine Linux, Ansible, Arch Linux, BorgBackup,
BorgWarehouse, Caddy, Collabora Online, Debian, Docker, Fail2Ban, Firefox, FluffyChat,
Forgejo, FuriLabs, Grafana, Jitsi Meet, KDE Plasma, Let's Encrypt, LibreOffice, Linux,
linkding, Listmonk, Loki, Mastodon, Matomo, Matrix, MariaDB, NGINX, n8n, Nextcloud, ntfy,
OpenTofu, Ory, Penpot, Planka, PostgreSQL, Prometheus, Postiz, Rauthy, Sentry, Stalwart,
SuperTokens, Suricata, Thunderbird, Trivy, Valkey, Wayland, WireGuard and Woodpecker CI.

- **Ansible**, `themes/static/tool-marks/infra/ansible.svg`: the source map points to the
  official Ansible Logos community asset. The project identifies its logos as trademarked
  and distributes the artwork under CC BY-SA 4.0; see the [official logo repository](https://github.com/ansible/logos)
  and its [trademark guidance](https://github.com/ansible/logos/blob/main/TRADEMARKS.md).
- **Debian**, `themes/static/tool-marks/infra/debian.svg`: the Debian Open Use Logo is
  © 1999 Software in the Public Interest, Inc. and is released under LGPL-3.0-or-later or,
  at the recipient's option, CC BY-SA 3.0. See the [official logo source](https://www.debian.org/logos/)
  and [trademark policy](https://www.debian.org/trademark).
- **BorgBackup**, `themes/static/tool-marks/ops/borgbackup.svg`: sourced from the same
  upstream logo as `src/static/images/borgbackup-logo.svg`; it uses the existing BSD-3-Clause
  notice and is recoloured for the tool tile. The source and copyright details are in the
  [BorgBackup logo licence](./src/static/images/borgbackup-logo-LICENSE.txt).
- **Linux**, `themes/static/tool-marks/infra/linux.svg`: the source map points to the Linux
  kernel documentation asset and records the Linux trademark owner and Tux/SVG artwork credits.
- **Fail2Ban**, `themes/static/tool-marks/ops/fail2ban.svg`: the embedded SVG metadata credits
  Jose Hevia/OpenClipArt and identifies the drawing as public domain; the source map links to
  the [project's publications repository](https://github.com/fail2ban/fail2ban-publications).

The source map also distinguishes the theme's direct upstream files for BorgWarehouse,
FuriLabs and linkding from the separately traced marks already listed above.

If you own one of these marks and want it removed or credited differently, write to
<info@webdeploy.it>.
