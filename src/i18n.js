import { latvian } from "./translations.js";
export const LANGUAGE_KEY = "salary-shift.language.v1";
export function initialLanguage(storage) {
  try {
    return storage.getItem(LANGUAGE_KEY) === "en" ? "en" : "lv";
  } catch {
    return "lv";
  }
}
export function translate(key, values = {}, language = "lv") {
  const text = language === "en" ? key : (latvian[key] ?? key);
  return text.replace(/\{(\w+)\}/g, (_, name) =>
    String(values[name] ?? `{${name}}`),
  );
}
export function translateMessage(message, language) {
  if (language === "en") return message;
  if (latvian[message]) return latvian[message];
  const minimum = message.match(
    /^Full-time salary must be at least EUR (\d+) BRUTO in (\d+)\.$/,
  );
  if (minimum)
    return translate(
      "Full-time salary must be at least EUR {minimum} BRUTO in {year}.",
      { minimum: minimum[1], year: minimum[2] },
      language,
    );
  return message;
}
export function captureStaticTranslations(document) {
  const reverse = new Map(Object.entries(latvian).map(([en, lv]) => [lv, en]));
  const bindings = [];
  const walker = document.createTreeWalker(document.body, 4);
  while (walker.nextNode()) {
    const node = walker.currentNode,
      text = node.textContent.replace(/\s+/g, " ").trim();
    const key = reverse.get(text) ?? (latvian[text] ? text : null);
    if (key)
      bindings.push((language) => {
        node.textContent =
          translate(key, {}, language) +
          (key === "Compare employment with" ? " " : "");
      });
  }
  for (const element of document.querySelectorAll(
    '[aria-label],[placeholder],meta[name="description"]',
  )) {
    for (const attr of ["aria-label", "placeholder", "content"]) {
      const text = element.getAttribute(attr);
      if (!text) continue;
      const key = reverse.get(text) ?? (latvian[text] ? text : null);
      if (key)
        bindings.push((language) =>
          element.setAttribute(attr, translate(key, {}, language)),
        );
    }
  }
  return (language) => {
    document.documentElement.lang = language;
    bindings.forEach((apply) => apply(language));
  };
}
