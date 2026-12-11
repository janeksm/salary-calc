import { calculate } from "./calc.js";
export const STORAGE_KEY = "salary-shift.calculations.v1";
export function readEntries(storage) {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null) return [];
  const entries = JSON.parse(raw);
  if (
    !Array.isArray(entries) ||
    entries.some(
      (e) =>
        !e ||
        typeof e.name !== "string" ||
        !e.name.trim() ||
        e.name.length > 60 ||
        typeof e.id !== "string" ||
        !e.input,
    )
  )
    throw Error("Saved data is not readable. Existing data has been kept.");
  for (const e of entries) calculate(e.input);
  return entries;
}
export function writeEntries(storage, entries) {
  storage.setItem(STORAGE_KEY, JSON.stringify(entries));
}
