"use client";

import * as React from "react";
import { cn, Dialog, Input, SegmentedControl } from "@lumora/ui";
import manifest from "../../../packages/3d/manifest.json";
import { CopyButton } from "./copy-button";

const SIZES = ["128", "256", "512"];

const icons = manifest.filter((item) => item.status === "done");
const categories = [...new Set(icons.map((item) => item.category))];

/** Ids that do not read well once capitalised. */
const CATEGORY_NAMES: Record<string, string> = {
  "ui-actions": "UI actions",
  "weather-nature": "Weather and nature",
  "food-drink": "Food and drink",
  "home-objects": "Home and objects",
  "sports-games": "Sports and games",
};

const categoryName = (id: string) =>
  CATEGORY_NAMES[id] ?? (id.charAt(0).toUpperCase() + id.slice(1)).replace(/-/g, " ");

const componentName = (id: string) =>
  id
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("") + "3D";

const fileUrl = (id: string, size: string, format: "png" | "webp") =>
  `/3d/${format}/${size}/${id}.${format}`;

/** Preview backdrops stay fixed, so art can be judged on both in either site theme. */
const BACKDROPS: Record<string, string> = { light: "#fbf8f2", dark: "#0e0e11" };

function Chip({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-[var(--lm-radius-full)] border px-3 py-1 text-xs font-medium outline-none",
        "transition-colors duration-[var(--lm-duration-fast)]",
        "focus-visible:ring-2 focus-visible:ring-[var(--lm-accent)]",
        active
          ? "border-[var(--lm-border-strong)] bg-[var(--lm-surface-2)] text-[var(--lm-fg)]"
          : "border-[var(--lm-border)] text-[var(--lm-fg-muted)] hover:text-[var(--lm-fg)]",
      )}
    >
      {children}
    </button>
  );
}

function Snippet({ label, code }: { label: string; code: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-[var(--lm-fg-muted)]">{label}</span>
      <div className="flex items-start gap-2 rounded-[var(--lm-radius)] border border-[var(--lm-border)] bg-[var(--lm-surface-2)] p-3">
        <pre className="min-w-0 flex-1 overflow-x-auto font-mono text-xs leading-relaxed">{code}</pre>
        <CopyButton text={code} />
      </div>
    </div>
  );
}

/**
 * Searchable grid of the 3D set. Picking a tile opens its code and download
 * links for the chosen size.
 */
export function ThreeDGallery() {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<string | null>(null);
  const [size, setSize] = React.useState("256");
  const [backdrop, setBackdrop] = React.useState("dark");
  const [selected, setSelected] = React.useState<string | null>(null);

  const needle = query.trim().toLowerCase();
  const shown = icons.filter(
    (item) =>
      (!category || item.category === category) &&
      (!needle ||
        [item.id, item.name, item.description, ...item.keywords].some((text) =>
          text.toLowerCase().includes(needle),
        )),
  );
  const active = icons.find((item) => item.id === selected);

  return (
    <>
      <div className="mt-10 flex flex-col gap-4 rounded-[var(--lm-radius-lg)] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="flex-1">
            <Input
              type="search"
              label="Search by name or keyword"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <SegmentedControl
            aria-label="File size"
            size="sm"
            items={SIZES.map((value) => ({ value, label: `${value}px` }))}
            value={size}
            onValueChange={setSize}
          />
          <SegmentedControl
            aria-label="Preview background"
            size="sm"
            items={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
            value={backdrop}
            onValueChange={setBackdrop}
          />
        </div>
        <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
          <Chip active={category === null} onClick={() => setCategory(null)}>
            All
          </Chip>
          {categories.map((id) => (
            <Chip key={id} active={category === id} onClick={() => setCategory(id)}>
              {categoryName(id)}
            </Chip>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="mt-6 text-sm text-[var(--lm-fg-muted)]">
        {shown.length} of {icons.length} icons
      </p>

      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {shown.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => setSelected(item.id)}
              className={cn(
                "flex w-full flex-col items-center gap-2 overflow-hidden rounded-[var(--lm-radius)] border border-[var(--lm-border)] pb-3 outline-none",
                "transition-colors duration-[var(--lm-duration-fast)] hover:border-[var(--lm-border-strong)]",
                "focus-visible:ring-2 focus-visible:ring-[var(--lm-accent)]",
              )}
            >
              <span
                className="flex aspect-square w-full items-center justify-center"
                style={{ background: BACKDROPS[backdrop] }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={fileUrl(item.id, "256", "webp")}
                  alt=""
                  width={96}
                  height={96}
                  loading="lazy"
                />
              </span>
              <span className="px-2 font-mono text-xs text-[var(--lm-fg-muted)]">{item.id}</span>
            </button>
          </li>
        ))}
      </ul>

      <Dialog
        open={active !== undefined}
        onOpenChange={(open) => !open && setSelected(null)}
        title={active?.name}
      >
        {active ? (
          <div className="flex flex-col gap-4">
            <div
              className="flex justify-center rounded-[var(--lm-radius)] p-4"
              style={{ background: BACKDROPS[backdrop] }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={fileUrl(active.id, size, "webp")} alt={active.name} width={160} height={160} />
            </div>
            <Snippet
              label="React"
              code={`import { ${componentName(active.id)} } from "lumora-3d/icons/${active.id}";\n\n<${componentName(active.id)} size={${size}} alt="${active.name}" />`}
            />
            <Snippet
              label="File path"
              code={`import src from "lumora-3d/webp/${size}/${active.id}.webp";`}
            />
            <div className="flex gap-2">
              {(["png", "webp"] as const).map((format) => (
                <a
                  key={format}
                  href={fileUrl(active.id, size, format)}
                  download={`${active.id}-${size}.${format}`}
                  className="flex-1 rounded-[var(--lm-radius)] border border-[var(--lm-border-strong)] px-4 py-2 text-center text-sm font-medium outline-none hover:bg-[var(--lm-surface-2)] focus-visible:ring-2 focus-visible:ring-[var(--lm-accent)]"
                >
                  Download {format.toUpperCase()} {size}px
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </Dialog>
    </>
  );
}
