import { calculate } from "./calc.js";
import { readEntries, writeEntries } from "./storage.js";
import { money, report, sources } from "./report.js";
import {
  LANGUAGE_KEY,
  initialLanguage,
  translate,
  translateMessage,
  captureStaticTranslations,
} from "./i18n.js";
const $ = (id) => document.getElementById(id);
let language = "lv";
try {
  language = initialLanguage(localStorage);
} catch {}
const t = (key, values = {}) => translate(key, values, language);
const m = (value) => money(value, language);
const applyStatic = captureStaticTranslations(document);
let result = null,
  entries = [],
  storageReady = true;
const status = (message) => {
  $("status").textContent = translateMessage(message, language);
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
function defaultName() {
  const { salary, mode } = input();
  return Number.isFinite(salary) && salary > 0
    ? `${salary} ${t(mode === "net" ? "NET" : "GROSS")}`
    : "";
}
function render() {
  $("save-name").placeholder = defaultName() || t("Name this calculation");
  $("salary-hint").textContent = t(
    input().mode === "net"
      ? "The amount you receive after salary tax."
      : "Your salary before employee taxes are deducted.",
  );
  try {
    result = calculate(input());
    $("error").hidden = true;
    $("result-content").hidden = false;
    $("invalid-result").hidden = true;
    $("save").disabled = !storageReady;
    const r = result;
    $("high-income-note").hidden =
      r.solidarityRefund === 0 && r.companyAnnual <= 200000;
    for (const [id, value] of Object.entries({
      "royalty-net": m(r.royaltyNet),
      "royalty-invoice": m(r.royaltyGross),
      "hourly-net": m(r.hourlyNet),
      "hourly-gross": t("{amount} before tax / hour", {
        amount: m(r.hourlyGross),
      }),
      "company-monthly": m(r.companyMonthly),
      "employee-net": m(r.net),
      "employee-gross": t("{amount} gross per month", { amount: m(r.gross) }),
      difference: t("{amount} / month compared with employment", {
        amount: `${r.difference >= 0 ? "+" : ""}${m(r.difference)}`,
      }),
      "working-hours": t("{hours} hours / year", {
        hours: r.hours.toLocaleString(language === "lv" ? "lv-LV" : "en-IE"),
      }),
      "holiday-days": r.calendar.holidays.length,
      "vacation-days": r.vacation,
      "average-hours": r.averageHours.toLocaleString(
        language === "lv" ? "lv-LV" : "en-IE",
        { minimumFractionDigits: 1, maximumFractionDigits: 1 },
      ),
      "shortened-note": t(
        "Includes {hours} one-hour reductions before public holidays.",
        { hours: r.calendar.shortened.length },
      ),
    }))
      $(id).textContent = value;
    $("report").value = report(r, language);
    $("copy-status").textContent = "";
  } catch (error) {
    result = null;
    $("error").textContent = translateMessage(error.message, language);
    $("error").hidden = false;
    $("high-income-note").hidden = true;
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
    load.textContent = t("Load");
    load.type = "button";
    load.setAttribute("aria-label", t("Load {name}", { name: entry.name }));
    load.onclick = () => {
      const v = entry.input;
      $("year").value = v.year;
      document.querySelector(`[name=mode][value="${v.mode}"]`).checked = true;
      for (const id of ["salary", "vacation", "insurance"]) $(id).value = v[id];
      $("save-name").value = entry.name;
      render();
      status(t("Loaded “{name}”.", { name: entry.name }));
    };
    remove.textContent = t("Delete");
    remove.type = "button";
    remove.className = "delete";
    remove.setAttribute("aria-label", t("Delete {name}", { name: entry.name }));
    remove.onclick = () => {
      if (
        confirm(t("Delete “{name}”?", { name: entry.name })) &&
        persist(entries.filter((e) => e.id !== entry.id))
      )
        status(t("Deleted “{name}”.", { name: entry.name }));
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
  const name = $("save-name").value.trim() || defaultName();
  if (!name) {
    status("Enter a name for this calculation.");
    $("save-name").focus();
    return;
  }
  const previous = entries.find(
    (e) => e.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
  );
  if (
    previous &&
    !confirm(
      t("Replace the saved calculation “{name}”?", { name: previous.name }),
    )
  )
    return;
  const entry = {
    id: previous?.id ?? crypto.randomUUID(),
    name,
    input: input(),
  };
  if (persist([...entries.filter((e) => e.id !== entry.id), entry])) {
    $("save-name").value = "";
    status(t("Saved “{name}” on this device.", { name }));
  }
});
$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("report").value);
    $("copy-status").textContent = t(
      "Copied. Ready to paste into an email or message.",
    );
  } catch {
    $("report").focus();
    $("report").select();
    $("copy-status").textContent = t(
      "Select and copy the highlighted calculation using your browser menu.",
    );
  }
});
function renderSources() {
  $("sources").replaceChildren();
  for (const [label, url] of sources) {
    const li = document.createElement("li"),
      a = document.createElement("a");
    a.textContent = t(label);
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    li.append(a);
    $("sources").append(li);
  }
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
let offlineReady = false,
  offlineUnavailable = false;
const connection = () => {
  $("offline-status").textContent = t(
    offlineUnavailable
      ? "Offline setup unavailable. Use this page online."
      : navigator.onLine
        ? offlineReady
          ? "Ready for offline use."
          : "Preparing offline access…"
        : offlineReady
          ? "Offline · calculator ready"
          : "Offline · this page remains usable",
  );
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
      offlineUnavailable = true;
      connection();
    });
} else {
  offlineUnavailable = true;
  connection();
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

function changeLanguage(next, remember = true) {
  language = next === "en" ? "en" : "lv";
  if (remember) {
    try {
      localStorage.setItem(LANGUAGE_KEY, language);
    } catch {}
  }
  applyStatic(language);
  $("lang-lv").setAttribute("aria-pressed", String(language === "lv"));
  $("lang-en").setAttribute("aria-pressed", String(language === "en"));
  $("status").textContent = "";
  renderSaved();
  renderSources();
  render();
  connection();
  if (!storageReady)
    status(
      "Saved data could not be opened. Saving is disabled to protect existing data; calculations still work.",
    );
}
$("lang-lv").addEventListener("click", () => changeLanguage("lv"));
$("lang-en").addEventListener("click", () => changeLanguage("en"));
changeLanguage(language, false);
