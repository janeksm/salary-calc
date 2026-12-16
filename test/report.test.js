import test from "node:test";
import assert from "node:assert/strict";
import { calculate } from "../src/calc.js";
import { report } from "../src/report.js";
test("HR report includes budget, hours, both hourly rates and sources", () => {
  const text = report(
    calculate({
      year: 2027,
      mode: "gross",
      salary: 2000,
      vacation: 20,
      insurance: 600,
    }),
  );
  assert.match(text, /Total\/year: 2522.16 x 12 = 30265.92/);
  assert.match(text, /Before tax\/working hour: 30265.92 \/ 2088 = 14.50/);
  assert.match(text, /After tax\/working hour:/);
  assert.match(text, /Average invoice before tax\/month:.*2233.46/);
  assert.match(text, /After tax\/month: 2233.46 - 558.37 = 1675.09/);
  assert.match(text, /2027-01-01: New Year\n/);
  assert.match(text, /https:\/\/www.vid.gov.lv/);
});
