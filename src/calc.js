export const RULES = {
  2026: { allowance: 550, minimum: 780 },
  2027: { allowance: 570, minimum: 820 },
};
export const RATES = {
  employee: 0.105,
  employer: 0.2359,
  income: 0.255,
  royalty: 0.25,
  risk: 0.36,
  annualCap: 105300,
  solidarity: 0.25,
};
export const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const date = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
const key = (d) => d.toISOString().slice(0, 10);
const weekday = (d) => d.getUTCDay() > 0 && d.getUTCDay() < 6;
const shift = (d, n) => new Date(d.getTime() + n * 86400000);
function easter(y) {
  const a = y % 19,
    b = Math.floor(y / 100),
    c = y % 100,
    d = Math.floor(b / 4),
    e = b % 4,
    f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30,
    i = Math.floor(c / 4),
    k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7,
    m = Math.floor((a + 11 * h + 22 * l) / 451),
    v = h + l - 7 * m + 114;
  return date(y, Math.floor(v / 31), (v % 31) + 1);
}
function holidays(y) {
  const result = new Map();
  for (const [m, d, name] of [
    [1, 1, "New Year"],
    [5, 1, "Labour Day"],
    [5, 4, "Independence Restoration Day"],
    [6, 23, "Ligo"],
    [6, 24, "Jani"],
    [11, 18, "Independence Day"],
    [12, 24, "Christmas Eve"],
    [12, 25, "Christmas Day"],
    [12, 26, "Second Christmas Day"],
    [12, 31, "New Year Eve"],
  ])
    result.set(key(date(y, m, d)), name);
  const e = easter(y);
  for (const [offset, name] of [
    [-2, "Good Friday"],
    [0, "Easter Sunday"],
    [1, "Easter Monday"],
    [49, "Pentecost"],
  ])
    result.set(key(shift(e, offset)), name);
  let mother = date(y, 5, 8);
  while (mother.getUTCDay() !== 0) mother = shift(mother, 1);
  result.set(key(mother), "Mother Day");
  return result;
}
export function calendar(year) {
  if (!RULES[year]) throw Error("Choose 2026 or 2027.");
  const all = holidays(year),
    observed = new Map(all),
    next = holidays(year + 1);
  for (const [m, d] of [
    [5, 4],
    [11, 18],
  ]) {
    let day = date(year, m, d);
    if (!weekday(day)) {
      do {
        day = shift(day, 1);
      } while (!weekday(day) || observed.has(key(day)));
      observed.set(key(day), "Observed public holiday");
    }
  }
  let weekdays = 0;
  const paid = [],
    shortened = [];
  for (
    let day = date(year, 1, 1);
    day.getUTCFullYear() === year;
    day = shift(day, 1)
  ) {
    if (!weekday(day)) continue;
    weekdays++;
    if (observed.has(key(day))) {
      paid.push({ date: key(day), name: observed.get(key(day)) });
      continue;
    }
    const tomorrow = key(shift(day, 1));
    if (all.has(tomorrow) || next.has(tomorrow)) shortened.push(key(day));
  }
  return {
    weekdays,
    holidays: paid,
    shortened,
    hours: (weekdays - paid.length) * 8 - shortened.length,
  };
}
export function payroll(gross, year, insurance = 0) {
  const taxableInsurance = Math.max(
    0,
    insurance - Math.min(750, gross * 12 * 0.1),
  );
  const benefit = taxableInsurance / 12;
  const employeeSocial = round((gross + benefit) * RATES.employee);
  const incomeTax = round(
    Math.max(0, gross + benefit - employeeSocial - RULES[year].allowance) *
      RATES.income,
  );
  return {
    gross,
    employeeSocial,
    incomeTax,
    net: round(gross - employeeSocial - incomeTax),
    taxableInsurance,
    employerSocial: round((gross + benefit) * RATES.employer),
  };
}
export function calculate(input) {
  const { year, mode, salary, vacation, insurance } = input;
  if (!RULES[year] || !["net", "gross"].includes(mode))
    throw Error("Choose a supported year and salary type.");
  if (
    ![salary, vacation, insurance].every(Number.isFinite) ||
    salary <= 0 ||
    insurance < 0 ||
    insurance > 100000 ||
    vacation < 0 ||
    !Number.isInteger(vacation)
  )
    throw Error(
      "Enter a positive salary, whole vacation workdays and a non-negative insurance cost.",
    );
  // Keep annual arithmetic and NETO inversion safely within integer-cent precision.
  const maxMonthlyInput = 1_000_000_000;
  if (salary > maxMonthlyInput)
    throw Error("Salary is too large to calculate safely.");
  let gross = round(salary);
  if (mode === "net") {
    let low = 0,
      high = Math.max(20000, salary * 3);
    for (let i = 0; i < 60; i++) {
      const mid = (low + high) / 2;
      if (payroll(mid, year, insurance).net < salary) low = mid;
      else high = mid;
    }
    gross = round(high);
    const candidates = Array.from({ length: 11 }, (_, i) =>
      round(gross + (i - 5) / 100),
    ).filter((candidate) => candidate >= RULES[year].minimum);
    candidates.sort(
      (a, b) =>
        Math.abs(payroll(a, year, insurance).net - salary) -
          Math.abs(payroll(b, year, insurance).net - salary) ||
        Math.abs(a - high) - Math.abs(b - high),
    );
    gross = candidates[0] ?? gross;
  }
  const p = payroll(gross, year, insurance);
  if (gross < RULES[year].minimum)
    throw Error(
      `Full-time salary must be at least EUR ${RULES[year].minimum} BRUTO in ${year}.`,
    );
  const solidarityRefund = round(
    Math.max(0, gross * 12 + p.taxableInsurance - RATES.annualCap) *
      (RATES.employee + RATES.employer - RATES.solidarity),
  );
  const c = calendar(year),
    hours = c.hours - vacation * 8;
  if (hours <= 0)
    throw Error("Vacation must leave at least one working hour in the year.");
  const companyMonthly = round(
    gross +
      p.employerSocial +
      RATES.risk +
      insurance / 12 -
      solidarityRefund / 12,
  );
  const companyAnnual = round(companyMonthly * 12),
    scheduledHours = c.weekdays * 8,
    hourlyGross = companyAnnual / scheduledHours,
    royaltyGross = round((hourlyGross * hours) / 12),
    royaltyTax = round(royaltyGross * RATES.royalty),
    royaltyNet = round(royaltyGross - royaltyTax);
  return {
    ...p,
    ...input,
    calendar: c,
    hours,
    averageHours: hours / 12,
    scheduledHours,
    solidarityRefund,
    companyMonthly,
    companyAnnual,
    royaltyGross,
    royaltyTax,
    royaltyNet,
    hourlyGross,
    hourlyNet: hourlyGross * (1 - RATES.royalty),
    difference: round(royaltyNet - p.net),
  };
}
