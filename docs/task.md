# Salary calculator

Approved scope: public GitHub Pages app, mobile layout and offline installation. Default 2027, optional 2026. Monthly NETO or BRUTO input. Annual vacation workdays and employer health insurance cost. Fixed five-day, eight-hour schedule. Show employer costs and equivalent royalty payment before and after 25% tax, monthly and per productive hour. Optional copyable HR calculation with sources. Named browser-local save, load and delete.

- [x] Verify tax rules and write calculation tests.
- [x] Build calculator, saved entries, HR report and offline app.
- [x] Test calculation, mobile browser flows and offline reload.
- [x] Publish public repository and GitHub Pages; verify live URL.

Verified on 11 December 2026: 12 unit tests, JavaScript syntax checks, static build, and desktop/mobile Chromium browser flows against https://janeksm.github.io/salary-calc/. Browser checks cover save/load/delete, reload persistence, copy, invalid inputs, offline reload and corrupt-storage protection. Viewports: 320, 390, 768 and 1440 pixels. Native iPhone Safari was not tested.
