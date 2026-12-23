#!/usr/bin/env node
/**
 * Copies the finished 3D icon files into the docs site's public folder, so the
 * gallery can preview them and offer downloads. packages/3d stays the only
 * committed copy.
 */
import { cpSync, existsSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(repoRoot, "packages", "3d");
const target = join(repoRoot, "apps", "web", "public", "3d");

rmSync(target, { recursive: true, force: true });
for (const format of ["png", "webp"]) {
  if (existsSync(join(source, format))) {
    cpSync(join(source, format), join(target, format), { recursive: true });
  }
}
