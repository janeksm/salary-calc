import test from "node:test";
import assert from "node:assert/strict";
import { translate, initialLanguage } from "../src/i18n.js";
import { calculate } from "../src/calc.js";
import { report } from "../src/report.js";
test("Latvian is the default and only supported stored language is restored", () => {
  assert.equal(initialLanguage({ getItem: () => null }), "lv");
  assert.equal(initialLanguage({ getItem: () => "en" }), "en");
  assert.equal(initialLanguage({ getItem: () => "fr" }), "lv");
  assert.equal(
    initialLanguage({
      getItem() {
        throw Error("blocked");
      },
    }),
    "lv",
  );
});
test("translation interpolates names as plain text", () => {
  assert.equal(
    translate("Load {name}", { name: "Offer A" }, "lv"),
    "Ielādēt Offer A",
  );
  assert.equal(
    translate("Load {name}", { name: "Offer A" }, "en"),
    "Load Offer A",
  );
});
test("Latvian HR report includes formulas and Latvian holiday names", () => {
  const result = calculate({
    year: 2027,
    mode: "gross",
    salary: 2000,
    vacation: 20,
    insurance: 600,
  });
  const text = report(result, "lv");
  assert.match(text, /DARBA DEVĒJA IZMAKSAS/);
  assert.match(text, /Jaungada diena/);
  assert.match(text, /30265,92/);
  assert.match(text, /VID: neapliekamais minimums/);
  assert.doesNotMatch(text, /EMPLOYER COST|New Year|ASSUMPTIONS/);
});
