#!/usr/bin/env node
/**
 * Batch bookkeeping for the icon sheets. manifest.json is the only state, so
 * generation can stop at any point and resume from `next`.
 *
 *   sheets.mjs next                 print the next four ids and their prompt
 *   sheets.mjs add <sheet.png> [id1 id2 id3 id4]
 *                                   cut the sheet, mark the icons done,
 *                                   write a preview and print the next prompt
 *   sheets.mjs redo <id...>         put icons back in the queue
 *   sheets.mjs status               counts per status
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST = path.join(ROOT, "manifest.json");
const BATCH = Number(process.env.BATCH ?? 1);

const items = JSON.parse(readFileSync(MANIFEST, "utf8"));
const save = () =>
  writeFileSync(MANIFEST, "[\n" + items.map((i) => "  " + JSON.stringify(i)).join(",\n") + "\n]\n");

// Failed icons wait until every fresh one has been generated.
const pending = () => {
  const open = items.filter((i) => i.batch === BATCH && i.status !== "done");
  const fresh = open.filter((i) => i.status !== "redo");
  return fresh.length ? fresh : open;
};

function describe(item) {
  return item.category === "emojis" ? `${item.description} (amber face)` : item.description;
}

function printNext() {
  const four = pending().slice(0, 4);
  if (!four.length) return console.log(`batch ${BATCH} is complete`);
  // A short tail is padded with finished icons so the sheet stays 2x2.
  const filler = items.filter((i) => i.batch === BATCH && i.status === "done");
  while (four.length < 4) four.push(filler[four.length]);
  console.log(`IDS ${four.map((i) => i.id).join(" ")}`);
  console.log(
    "PROMPT Next sheet. Exactly the same style, palette, lighting, camera angle, icon size and " +
      "fully transparent background as before; 2x2 grid with very wide empty gaps; no text, no shadow. " +
      "The four objects in reading order: " +
      four.map((i, n) => `(${n + 1}) ${describe(i)}`).join(", ") +
      ".",
  );
}

const [command, ...args] = process.argv.slice(2);

if (command === "add") {
  const [sheet, ...given] = args;
  const ids = given.length ? given : pending().slice(0, 4).map((i) => i.id);
  if (ids.length !== 4) throw new Error("a sheet needs exactly four ids");
  const sheets = path.join(ROOT, ".sheets");
  mkdirSync(sheets, { recursive: true });
  const n = String(readdirSync(sheets).filter((f) => f.endsWith(".png") && f.startsWith("sheet-")).length);
  const kept = path.join(sheets, `sheet-${n.padStart(3, "0")}.png`);
  copyFileSync(sheet, kept);
  execFileSync("bash", [path.join(ROOT, "scripts/cut-sheet.sh"), kept, ROOT, ...ids], { stdio: "inherit" });
  for (const id of ids) {
    const item = items.find((i) => i.id === id);
    item.status = "done";
    item.sheet = path.basename(kept);
  }
  save();
  const row = (bg, size, height, out) => {
    const tiles = ids.flatMap((id) => [
      "(", path.join(ROOT, `png/256/${id}.png`), "-resize", `${size}x${size}`,
      "-background", bg, "-gravity", "center", "-extent", `200x${height}`, ")",
    ]);
    execFileSync("magick", [...tiles, "-background", bg, "-alpha", "remove", "+append", out]);
  };
  const tmp = (name) => path.join(sheets, name);
  row("#FBF8F2", 180, 190, tmp("a.png"));
  row("#0E0E11", 180, 190, tmp("b.png"));
  row("#FBF8F2", 32, 44, tmp("c.png"));
  execFileSync("magick", [tmp("a.png"), tmp("c.png"), tmp("b.png"), "-append", tmp("preview.png")]);
  console.log(`preview ${tmp("preview.png")}`);
  console.log(`remaining ${pending().length}`);
  printNext();
} else if (command === "redo") {
  for (const item of items.filter((i) => args.includes(i.id))) {
    item.status = "redo";
    item.redos = (item.redos ?? 0) + 1;
  }
  save();
  printNext();
} else if (command === "status") {
  const count = {};
  for (const i of items.filter((i) => i.batch === BATCH)) count[i.status] = (count[i.status] ?? 0) + 1;
  console.log(count, "redos:", items.reduce((s, i) => s + (i.redos ?? 0), 0));
} else {
  printNext();
}
