import { mkdir, copyFile, cp, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const files = [
  "index.html",
  "style.css",
  "sw.js",
  "manifest.webmanifest",
  "icon.svg",
  "icon-192.png",
  "icon-512.png",
  "src/app.js",
  "src/i18n.js",
  "src/translations.js",
  "src/calc.js",
  "src/report.js",
  "src/storage.js",
];
const hash = createHash("sha256");
for (const file of files) hash.update(await readFile(file));
const version = hash.digest("hex").slice(0, 16);
await mkdir("dist", { recursive: true });
for (const file of files) {
  await mkdir("dist/" + file.split("/").slice(0, -1).join("/"), {
    recursive: true,
  });
  await copyFile(file, "dist/" + file);
}
const worker = await readFile("sw.js", "utf8");
await writeFile(
  "dist/sw.js",
  worker.replace("salary-shift-v1", `salary-shift-${version}`),
);
console.log(`Built offline cache ${version}`);
