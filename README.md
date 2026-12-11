# Salary Shift

A mobile calculator for Latvian salary and royalty income at the same employer cost.

Open [Salary Shift](https://janeksm.github.io/salary-calc/). Choose NETO or BRUTO and enter the monthly salary, vacation workdays and annual employer insurance cost. Expand **Show calculation** to copy the formulas and tax sources for HR.

Use a name and **Save** to keep a calculation in this browser. **Load** restores the inputs. **Delete** removes an entry after confirmation. The app does not upload salary data. Clearing browser data removes saved entries. Devices do not sync.

Add the site to your phone home screen. After the first complete online load, the app works offline. Close all app tabs and reopen online to activate a downloaded update.

## Run locally

Use Node.js 24 or newer. No runtime packages are required. Run `npm ci` to install browser-test and formatting tools when needed.

```sh
npm test
npm start
```

Open http://127.0.0.1:4173.

## Publish

Enable GitHub Pages with GitHub Actions as its source. Push to `main`. The workflow runs the tests and publishes the static app files.

## Calculation scope

The app assumes a Latvian non-pensioner employee with a submitted tax book, no dependants, and a steady salary for all 12 months. It supports 2026 and 2027, from the full-time minimum salary to the EUR 105,300 annual taxable employment-pay ceiling. It includes taxable insurance excess, averaged over 12 months. It does not model sick leave, bonuses, other income or exact vacation dates.

The royalty comparison uses the 25% withholding regime for eligible authors who have not registered economic activity. Employment and royalty contracts have different eligibility and social-protection rules. The app does not determine whether work qualifies for a royalty contract.

Rates, formulas, dates and source links are included in the HR report. Calendar hours include weekday public holidays and shortened pre-holiday days. Optional transferred workdays are not modelled.
