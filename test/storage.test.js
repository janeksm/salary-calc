import test from "node:test";
import assert from "node:assert/strict";
import { readEntries, writeEntries, STORAGE_KEY } from "../src/storage.js";
const entry = {
  id: "one",
  name: "Offer A",
  input: {
    year: 2027,
    mode: "net",
    salary: 2000,
    vacation: 20,
    insurance: 600,
  },
};
test("named entries persist and can be loaded and deleted", () => {
  const values = new Map();
  const storage = {
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, v),
  };
  assert.deepEqual(readEntries(storage), []);
  writeEntries(storage, [entry]);
  assert.deepEqual(readEntries(storage), [entry]);
  writeEntries(storage, []);
  assert.deepEqual(readEntries(storage), []);
});
test("corrupt storage is rejected without changing it", () => {
  for (const value of [
    "not json",
    "{}",
    "[null]",
    JSON.stringify([{ ...entry, input: { ...entry.input, year: 2030 } }]),
  ]) {
    let written = false;
    const storage = { getItem: () => value, setItem: () => (written = true) };
    assert.throws(() => readEntries(storage));
    assert.equal(written, false);
  }
});
test("storage write failures reach the caller", () => {
  assert.throws(() =>
    writeEntries(
      {
        setItem() {
          throw Error("quota");
        },
      },
      [entry],
    ),
  );
});
