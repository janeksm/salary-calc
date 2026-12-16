# Salary Shift

Convert a Latvian employee’s total company cost into royalty income.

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

The app assumes a Latvian non-pensioner employee with a submitted tax book, no dependants, and a steady salary for all 12 months. It supports 2026 and 2027, from the full-time minimum salary, including salaries above EUR 105,300 per year. Employer costs include the annual solidarity-tax refund. Payroll NETO is before the personal annual income-tax settlement; royalty NETO deducts only 25% withholding. It includes taxable insurance excess, averaged over 12 months. It does not model sick leave, bonuses, other income or exact vacation dates.

The input is a normal contractual monthly salary. Full annual employer cost includes the 12 salary payments, employer taxes and insurance; paid vacation, weekday holidays and shortened hours are included once in those salary payments. The royalty hourly rate is this full annual cost divided by expected worked hours after time off. Invoices are paid only for worked hours. The rate therefore funds the equivalent total employment cost, including paid leave. Monthly figures average the annual invoices over 12 months and deduct 25% tax. With identical company costs, fewer worked hours increase the required hourly rate while the annual and monthly-average budget stay the same.

The royalty comparison uses the 25% withholding regime for eligible authors who have not registered economic activity. Employment and royalty contracts have different eligibility and social-protection rules. The app does not determine whether work qualifies for a royalty contract.

Rates, formulas, dates and source links are included in the HR report. Calendar hours include weekday public holidays and shortened pre-holiday days. Optional transferred workdays are not modelled.

The interface defaults to Latvian. Use **English** in the header to switch languages; the browser remembers the choice. The copied HR report follows the selected language. Existing named calculations are preserved.

Health insurance starts at EUR 500/year as a planning estimate, not a measured market average. A [published 2026 employer policy](https://latvenergo.lv/storage/app/uploads/public/692/d76/9a5/692d769a5260a780872422.pdf) quotes up to EUR 499.08 per employee. Replace the estimate with the actual annual employer cost.
