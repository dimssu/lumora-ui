import type { Metadata } from "next";
import { CodeBlock } from "../../components/code-block";
import { ThreeDGallery } from "../../components/three-d-gallery";

export const metadata: Metadata = {
  title: "3D icons",
  description:
    "Soft 3D clay icons and emojis with transparent backgrounds. Search, copy the React import, or download PNG and WebP.",
};

const usageCode = `import { Rocket3D } from "lumora-3d/icons/rocket";

<Rocket3D size={96} alt="Launch" />`;

export default function ThreeDPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <header className="max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight text-[var(--lm-fg)] sm:text-5xl">
          Soft 3D icons
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--lm-fg-muted)] sm:text-lg">
          Clay-style icons and emojis on transparent backgrounds. Use them as
          React components or as plain image files.
        </p>
      </header>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <CodeBlock caption="terminal" code="npm install lumora-3d" />
        <CodeBlock caption="react" code={usageCode} />
      </div>

      <ThreeDGallery />

      <section className="mt-12 max-w-2xl text-sm leading-relaxed text-[var(--lm-fg-muted)]">
        <h2 className="text-xl font-semibold text-[var(--lm-fg)]">Licence</h2>
        <p className="mt-2">
          The icons are released under the MIT licence, including for commercial
          work. The artwork was generated with an AI image model and prepared by
          us. The set contains no brand logos; any brand logos belong to their
          owners.
        </p>
      </section>
    </div>
  );
}
