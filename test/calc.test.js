import test from "node:test";
import assert from "node:assert/strict";
import { calculate, calendar, payroll } from "../src/calc.js";
const base = {
  year: 2027,
  mode: "gross",
  salary: 2000,
  vacation: 20,
  insurance: 600,
};
test("2027 standard payroll and company budget", () => {
  const r = calculate(base);
  assert.equal(r.gross, 2000);
  assert.equal(r.employeeSocial, 210);
  assert.equal(r.incomeTax, 311.1);
  assert.equal(r.net, 1478.9);
  assert.equal(r.employerSocial, 471.8);
  assert.equal(r.companyMonthly, 2522.16);
  assert.equal(r.royaltyNet, 1891.62);
  assert.equal(r.companyAnnual, 30265.92);
});
test("NETO reverses BRUTO to the cent", () => {
  for (const year of [2026, 2027])
    for (const salary of [900, 1234.56, 2000, 5000, 8000]) {
      const r = calculate({ ...base, year, salary });
      const reversed = calculate({ ...base, year, mode: "net", salary: r.net });
      assert.ok(Math.abs(reversed.gross - salary) <= 0.021);
      assert.equal(reversed.net, r.net);
    }
});
test("calendar counts weekday holidays and shortened days", () => {
  const c = calendar(2027);
  assert.equal(c.weekdays, 261);
  assert.equal(c.holidays.length, 9);
  assert.equal(c.shortened.length, 7);
  assert.equal(c.hours, 2009);
  const previous = calendar(2026);
  assert.equal(previous.holidays.length, 11);
});
test("employee budget includes leave; insurance increases budget", () => {
  const a = calculate(base),
    b = calculate({ ...base, vacation: 30 });
  assert.equal(a.companyMonthly, b.companyMonthly);
  assert.equal(a.hours - b.hours, 80);
  assert.equal(a.hours, 1849);
  assert.equal(a.hourlyGross, a.companyAnnual / a.hours);
  assert.equal(calculate({ ...base, insurance: 0 }).companyMonthly, 2472.16);
});
test("2026 allowance differs by 20 euro", () => {
  assert.equal(payroll(2000, 2026).net, 1473.8);
});
test("taxable insurance excess included in employer cost", () => {
  const r = calculate({ ...base, insurance: 870 });
  assert.equal(r.taxableInsurance, 120);
  assert.equal(r.employerSocial, 474.16);
  assert.equal(r.net, 1475.57);
});
test("reject invalid inputs and salaries below the full-time minimum", () => {
  for (const patch of [
    { salary: NaN },
    { salary: -1 },
    { vacation: 260 },
    { vacation: 0.1 },
    { insurance: -1 },
    { year: 2028 },
    { mode: "other" },

    { salary: 100 },
  ])
    assert.throws(() => calculate({ ...base, ...patch }));
});

test("NETO supports the minimum and the contribution threshold", () => {
  for (const year of [2026, 2027])
    for (const gross of [year === 2026 ? 780 : 820, 8775]) {
      const net = payroll(gross, year).net;
      const r = calculate({
        year,
        mode: "net",
        salary: net,
        vacation: 20,
        insurance: 0,
      });
      assert.equal(r.net, net);
      assert.ok(Math.abs(r.gross - gross) < 0.021);
    }
});

test("EUR 10,000 BRUTO is supported with annual employer refund", () => {
  const r = calculate({
    year: 2027,
    mode: "gross",
    salary: 10000,
    vacation: 20,
    insurance: 0,
  });
  assert.equal(r.net, 6813.1);
  assert.equal(r.solidarityRefund, 1336.23);
  assert.equal(r.companyMonthly, 12248.01);
  assert.equal(r.royaltyNet, 9186.01);
  const inverse = calculate({
    year: 2027,
    mode: "net",
    salary: r.net,
    vacation: 20,
    insurance: 0,
  });
  assert.equal(inverse.net, r.net);
  assert.ok(Math.abs(inverse.gross - r.gross) < 0.021);
});
test("NETO input above the former inversion ceiling is supported", () => {
  const r = calculate({
    year: 2027,
    mode: "net",
    salary: 20000,
    vacation: 20,
    insurance: 500,
  });
  assert.ok(Math.abs(r.net - 20000) < 0.011);
});

test("extreme numeric input cannot produce or save non-finite results", () => {
  assert.throws(
    () =>
      calculate({
        year: 2027,
        mode: "gross",
        salary: 1e307,
        vacation: 20,
        insurance: 500,
      }),
    /too large/,
  );
  assert.throws(
    () =>
      calculate({
        year: 2027,
        mode: "net",
        salary: 1e307,
        vacation: 20,
        insurance: 500,
      }),
    /too large/,
  );
});

test("royalty invoices recover total employment cost over worked hours", () => {
  for (const mode of ["gross", "net"]) {
    for (const vacation of [0, 20, 30]) {
      const r = calculate({ ...base, mode, vacation });
      assert.ok(Math.abs(r.hourlyGross * r.hours - r.companyAnnual) < 0.000001);
      assert.equal(r.royaltyGross, r.companyMonthly);
      assert.ok(
        Math.abs(r.royaltyNet + r.royaltyTax - r.royaltyGross) < 0.000001,
      );
    }
  }
  const a = calculate(base);
  const b = calculate({ ...base, vacation: 30 });
  assert.equal(a.companyMonthly, b.companyMonthly);
  assert.equal(a.royaltyNet, b.royaltyNet);
  assert.ok(b.hourlyGross > a.hourlyGross);
});
test("selected year recalculates employee cost and royalty conversion", () => {
  for (const mode of ["gross", "net"]) {
    const a = calculate({
      ...base,
      mode,
      year: 2026,
      salary: 10000,
      insurance: 500,
    });
    const b = calculate({
      ...base,
      mode,
      year: 2027,
      salary: 10000,
      insurance: 500,
    });
    assert.notEqual(a.hourlyGross, b.hourlyGross);
    if (mode === "gross") {
      assert.equal(a.royaltyNet, 9217.25);
      assert.equal(b.royaltyNet, 9217.25);
    } else {
      assert.notEqual(a.companyMonthly, b.companyMonthly);
      assert.notEqual(a.royaltyNet, b.royaltyNet);
    }
  }
});
