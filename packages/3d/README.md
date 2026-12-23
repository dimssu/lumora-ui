# lumora-3d

Soft 3D clay icons and emojis, with transparent backgrounds. Browse them at
[lumoraui.dimssu.com/3d](https://lumoraui.dimssu.com/3d).

## Install

```bash
npm install lumora-3d
```

## React

```tsx
import { Rocket3D } from "lumora-3d/icons/rocket";

<Rocket3D size={96} alt="Launch" />;
```

- `size` sets the width and height in px (default 64). The browser picks the
  128, 256 or 512 px file that suits the screen.
- `alt` is empty by default, which hides the icon from screen readers. Give it
  text when the icon carries meaning.
- Every other `<img>` attribute passes through.

Import each icon from its own path. Your app then ships only those files. The
package root exports TypeScript types only.

The components import `.webp` files, so they need a bundler that handles image
imports, such as Vite, Next.js or webpack 5. For server rendering with Vite,
also tell Vite to bundle the package:

```ts
// vite.config.ts
export default { ssr: { noExternal: ["lumora-3d"] } };
```

## Files only

```ts
import rocket from "lumora-3d/webp/256/rocket.webp";
```

Sizes are `128`, `256` and `512`. The list of icons, with keywords and
categories, is in `lumora-3d/manifest.json`. PNG downloads are on the website.

## Licence

MIT. The package contains no brand logos. Any brand logos belong to their
owners, and this licence gives no right to use them.

The artwork was generated with an AI image model and prepared by us.
