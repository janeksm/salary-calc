import { calculate } from "./calc.js";
import { readEntries, writeEntries } from "./storage.js";
import { money, report, sources } from "./report.js";
const $ = (id) => document.getElementById(id);
let result = null,
  entries = [],
  storageReady = true;
const status = (message) => {
  $("status").textContent = message;
};
function input() {
  return {
    year: Number($("year").value),
    mode: document.querySelector("[name=mode]:checked").value,
    salary: $("salary").valueAsNumber,
    vacation: $("vacation").valueAsNumber,
    insurance: $("insurance").valueAsNumber,
  };
}
function render() {
  $("salary-hint").textContent =
    input().mode === "net"
      ? "The amount you receive after salary tax."
      : "Your salary before employee taxes are deducted.";
  try {
    result = calculate(input());
    $("error").hidden = true;
    $("result-content").hidden = false;
    $("invalid-result").hidden = true;
    $("save").disabled = !storageReady;
    const r = result;
    for (const [id, value] of Object.entries({
      "royalty-net": money(r.royaltyNet),
      "royalty-gross": money(r.companyMonthly),
      "hourly-net": money(r.hourlyNet),
      "hourly-gross": `${money(r.hourlyGross)} before tax / hour`,
      "company-monthly": money(r.companyMonthly),
      "employee-net": money(r.net),
      "employee-gross": `${money(r.gross)} BRUTO per month`,
      difference: `${r.difference >= 0 ? "+" : ""}${money(r.difference)} / month compared with employment`,
      "working-hours": `${r.hours.toLocaleString("en-IE")} hours / year`,
      "holiday-days": r.calendar.holidays.length,
      "vacation-days": r.vacation,
      "average-hours": r.averageHours.toFixed(1),
      "shortened-note": `Includes ${r.calendar.shortened.length} one-hour reductions before public holidays.`,
    }))
      $(id).textContent = value;
    $("report").value = report(r);
    $("copy-status").textContent = "";
  } catch (error) {
    result = null;
    $("error").textContent = error.message;
    $("error").hidden = false;
    $("result-content").hidden = true;
    $("invalid-result").hidden = false;
    $("save").disabled = true;
  }
}
function persist(next) {
  try {
    writeEntries(localStorage, next);
    entries = next;
    renderSaved();
    return true;
  } catch {
    status(
      "Could not save changes. Browser storage may be full or blocked. Existing saved calculations were kept.",
    );
    return false;
  }
}
function renderSaved() {
  $("saved-list").replaceChildren();
  $("saved-count").textContent = entries.length;
  $("empty-memory").hidden = entries.length > 0;
  for (const entry of entries) {
    const li = document.createElement("li"),
      name = document.createElement("span"),
      load = document.createElement("button"),
      remove = document.createElement("button");
    name.className = "saved-name";
    name.textContent = entry.name;
    load.textContent = "Load";
    load.type = "button";
    load.setAttribute("aria-label", `Load ${entry.name}`);
    load.onclick = () => {
      const v = entry.input;
      $("year").value = v.year;
      document.querySelector(`[name=mode][value="${v.mode}"]`).checked = true;
      for (const id of ["salary", "vacation", "insurance"]) $(id).value = v[id];
      $("save-name").value = entry.name;
      render();
      status(`Loaded “${entry.name}”.`);
    };
    remove.textContent = "Delete";
    remove.type = "button";
    remove.className = "delete";
    remove.setAttribute("aria-label", `Delete ${entry.name}`);
    remove.onclick = () => {
      if (
        confirm(`Delete “${entry.name}”?`) &&
        persist(entries.filter((e) => e.id !== entry.id))
      )
        status(`Deleted “${entry.name}”.`);
    };
    li.append(name, load, remove);
    $("saved-list").append(li);
  }
}
$("calculator").addEventListener("input", render);
$("calculator").addEventListener("submit", (e) => e.preventDefault());
$("year").addEventListener("change", render);
$("save-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!result || !storageReady) return;
  const name = $("save-name").value.trim();
  if (!name) {
    status("Enter a name for this calculation.");
    $("save-name").focus();
    return;
  }
  const previous = entries.find(
    (e) => e.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
  );
  if (previous && !confirm(`Replace the saved calculation “${previous.name}”?`))
    return;
  const entry = {
    id: previous?.id ?? crypto.randomUUID(),
    name,
    input: input(),
  };
  if (persist([...entries.filter((e) => e.id !== entry.id), entry]))
    status(`Saved “${name}” on this device.`);
});
$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("report").value);
    $("copy-status").textContent =
      "Copied. Ready to paste into an email or message.";
  } catch {
    $("report").focus();
    $("report").select();
    $("copy-status").textContent =
      "Select and copy the highlighted calculation using your browser menu.";
  }
});
for (const [label, url] of sources) {
  const li = document.createElement("li"),
    a = document.createElement("a");
  a.textContent = label;
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  li.append(a);
  $("sources").append(li);
}
try {
  entries = readEntries(localStorage);
} catch {
  storageReady = false;
  status(
    "Saved data could not be opened. Saving is disabled to protect existing data; calculations still work.",
  );
}
renderSaved();
render();
window.addEventListener("storage", (e) => {
  if (e.key === "salary-shift.calculations.v1" || e.key === null) {
    try {
      entries = readEntries(localStorage);
      storageReady = true;
      renderSaved();
      render();
    } catch {
      storageReady = false;
      render();
      status(
        "Saved data changed in another tab and could not be read. Saving is disabled.",
      );
    }
  }
});
let offlineReady = false;
const connection = () => {
  $("offline-status").textContent = navigator.onLine
    ? offlineReady
      ? "Ready for offline use."
      : "Preparing offline access…"
    : offlineReady
      ? "Offline · calculator ready"
      : "Offline · this page remains usable";
};
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("./sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      offlineReady = true;
      connection();
    })
    .catch(() => {
      $("offline-status").textContent =
        "Offline setup unavailable. Use this page online.";
    });
} else {
  $("offline-status").textContent = "Use this browser online.";
}
window.addEventListener("online", connection);
window.addEventListener("offline", connection);
let installPrompt;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  $("install").hidden = false;
});
$("install").onclick = async () => {
  if (installPrompt) {
    await installPrompt.prompt();
    installPrompt = null;
    $("install").hidden = true;
  }
};
