# Salary calculator

Approved scope: public GitHub Pages app, mobile layout and offline installation. Default 2027, optional 2026. Monthly NETO or BRUTO input. Annual vacation workdays and employer health insurance cost. Fixed five-day, eight-hour schedule. Show employer costs and equivalent royalty payment before and after 25% tax, monthly and per productive hour. Optional copyable HR calculation with sources. Named browser-local save, load and delete.

- [x] Verify tax rules and write calculation tests.
- [x] Build calculator, saved entries, HR report and offline app.
- [x] Test calculation, mobile browser flows and offline reload.
- [x] Publish public repository and GitHub Pages; verify live URL.

Verified on 11 December 2026: 12 unit tests, JavaScript syntax checks, static build, and desktop/mobile Chromium browser flows against https://janeksm.github.io/salary-calc/. Browser checks cover save/load/delete, reload persistence, copy, invalid inputs, offline reload and corrupt-storage protection. Viewports: 320, 390, 768 and 1440 pixels. Native iPhone Safari was not tested.

## Latvian and English interface

- [x] Make Latvian the default; add a persistent English switch.
- [x] Translate UI, errors, saved-entry controls and HR report; preserve saved calculations.
- [x] Verify both languages, mobile layout and offline operation; publish the update.

- [x] Set annual employer insurance to EUR 500 as a labelled planning estimate, with a source in README.
- [x] Support EUR 10,000 BRUTO and higher NETO inputs; include the annual employer solidarity-tax refund. Personal annual tax settlement remains outside the monthly take-home estimate and is stated in both languages.

Local verification: 18 unit tests and headless Chrome tests passed, including live input changes at EUR 10,000 BRUTO, both languages, saved values, copied reports, offline reload and 320/390/768/1440-pixel layouts.

Published and verified on 12 December 2026: both headless Chrome suites passed against the live GitHub Pages URL, including EUR 10,000 BRUTO edits, language persistence, saved calculations and offline language switching.
