# Backup service page — short design

Approved 2026-11-14. Branch: `feature/homepage-services-hero`.

- **Intent:** explain inWD's encrypted backups on webdeploy.it, with a call to action to inwd.org.
- **Page:** `/services/backup`, Linux-page template. Opening with the recoloured BorgBackup logo and
  its licence credit; sections: encrypted before it leaves your machines (BorgBackup, deduplicated);
  open source, no lock-in; access you decide; restores tested every month (owner-confirmed);
  part of inWD with "Visit inwd.org" CTA; magenta contact band.
- **Wiring:** fifth row on `/services` between inWD and Kiosk; "Backups" in the header Services menu;
  homepage backup section links to `/services/backup` instead of `/contacts`.
- **Anti-goals:** no prices or quota figures (inwd.org does not publish them yet), no claims beyond
  what webdeploy.it already says plus the monthly restore test.
- **Approaches:** reuse the existing service-page template (chosen); a section on the inWD row of
  `/services` only (rejected: user asked for a page).
- **Release:** it.ts mirrored, 1.38.0, changelog.
