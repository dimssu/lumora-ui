#!/usr/bin/env node
/**
 * Writes dist/ from manifest.json: one React component per finished icon, its
 * type declarations, and a manifest of what this version actually ships.
 *
 * Each component imports its own three WebP files and nothing else, so an app
 * only ships the icons it imports.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const SIZES = [128, 256, 512];

const items = JSON.parse(readFileSync(path.join(ROOT, "manifest.json"), "utf8"))
  .filter((i) => i.status === "done")
  .sort((a, b) => a.id.localeCompare(b.id));

const componentName = (id) => id.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("") + "3D";

rmSync(DIST, { recursive: true, force: true });
mkdirSync(path.join(DIST, "icons"), { recursive: true });
const write = (file, text) => writeFileSync(path.join(DIST, file), text);

write(
  "create-icon.js",
  `import { createElement, forwardRef } from "react";

// Vite and webpack give an imported image as a string, Next.js as { src }.
const url = (asset) => (typeof asset === "string" ? asset : asset.src);

export function createIcon(displayName, small, medium, large) {
  const Icon = forwardRef(function Icon({ size = 64, alt = "", ...props }, ref) {
    return createElement("img", {
      ref,
      src: url(medium),
      srcSet: url(small) + " 128w, " + url(medium) + " 256w, " + url(large) + " 512w",
      sizes: size + "px",
      width: size,
      height: size,
      alt,
      loading: "lazy",
      decoding: "async",
      draggable: false,
      ...props,
    });
  });
  Icon.displayName = displayName;
  return Icon;
}
`,
);

write(
  "create-icon.d.ts",
  `import type { ForwardRefExoticComponent, ImgHTMLAttributes, RefAttributes } from "react";

export interface Icon3DProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet" | "sizes" | "width" | "height"> {
  /** Rendered width and height in px. @default 64 */
  size?: number;
  /** Text for screen readers. Leave empty when the icon is decoration. @default "" */
  alt?: string;
}

export type Icon3D = ForwardRefExoticComponent<Icon3DProps & RefAttributes<HTMLImageElement>>;

export declare function createIcon(
  displayName: string,
  small: unknown,
  medium: unknown,
  large: unknown,
): Icon3D;
`,
);

for (const { id } of items) {
  for (const size of SIZES) {
    const file = path.join(ROOT, `webp/${size}/${id}.webp`);
    if (!existsSync(file)) throw new Error(`missing ${file}`);
  }
  const name = componentName(id);
  write(
    `icons/${id}.js`,
    `import { createIcon } from "../create-icon.js";
${SIZES.map((s) => `import s${s} from "../../webp/${s}/${id}.webp";`).join("\n")}

export const ${name} = createIcon("${name}", ${SIZES.map((s) => `s${s}`).join(", ")});
`,
  );
  write(`icons/${id}.d.ts`, `import type { Icon3D } from "../create-icon.js";\n\nexport declare const ${name}: Icon3D;\n`);
}

// The root exports types only. A barrel of components would make Vite emit
// every image in the set, even for one import.
write("index.js", "export {};\n");
write("index.d.ts", `export type { Icon3D, Icon3DProps } from "./create-icon.js";\n`);

write(
  "manifest.json",
  JSON.stringify(
    items.map(({ id, name, category, keywords, description, pack }) => ({
      id,
      name,
      component: componentName(id),
      category,
      keywords,
      description,
      pack,
    })),
    null,
    2,
  ) + "\n",
);

console.log(`lumora-3d: ${items.length} icons written to dist/`);
