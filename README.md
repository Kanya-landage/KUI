# KUI

[![CI](https://github.com/Kanya-landage/KUI/actions/workflows/ci.yml/badge.svg)](https://github.com/Kanya-landage/KUI/actions/workflows/ci.yml)
[![codecov](https://codecov.io/gh/Kanya-landage/KUI/graph/badge.svg)](https://codecov.io/gh/Kanya-landage/KUI)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A modern, accessible React component library built on **CSS custom properties** — no runtime styling, no CSS-in-JS, no utility framework.

- **ESM only** — optimised for modern bundlers
- **Token-driven** — every visual decision flows from a `--kui-*` custom property
- **Themeable** — light/dark out of the box; override any token, globally or per subtree
- **Typed** — first-class TypeScript declarations, strict-mode clean
- **Zero runtime styling** — plain CSS shipped as a single stylesheet

> **Status:** pre-release (`0.0.x`). The public API is not yet stable. The library currently ships `Button`; the component set is expanding.

---

## Requirements

| Requirement | Version |
|---|---|
| React | `18` or `19` (peer dependency) |
| React DOM | `18` or `19` (peer dependency) |
| Module format | ESM |
| Node (for building the library) | `>= 20.19.0` |

`react` and `react-dom` are **peer dependencies** — they are never bundled.

---

## Storybook

Component documentation with interactive controls, light/dark and high-contrast toggles, and automated accessibility checks.

```bash
npm run storybook        # dev server on http://localhost:6006
npm run build-storybook  # static build into storybook-static/
npm test                 # run every story (incl. interaction tests) in headless Chromium
npm run test:coverage    # same, with a coverage report
```

---

## Installation

```bash
npm install @kanya/ui
```

Import the stylesheet **once**, at your application entry point:

```ts
import '@kanya/ui/styles.css';
```

> ⚠️ **The stylesheet is not imported automatically.** The JavaScript build does not import CSS at runtime, so components render unstyled without the line above. This is intentional — it gives you control over load order and lets you provide your own token overrides.

---

## Usage

```tsx
import { Button } from '@kanya/ui';

export function Example() {
  return (
    <Button variant="primary" size="md" onClick={() => console.log('clicked')}>
      Save changes
    </Button>
  );
}
```

The `Button` component forwards a `ref` to the underlying `<button>` and accepts all native button attributes.

### Button props

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger'` | `'primary'` | Visual style |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'` | Control size |
| `loading` | `boolean` | `false` | Shows a spinner, disables interaction, sets `aria-busy` |
| `fullWidth` | `boolean` | `false` | Stretches to the container width |
| `iconOnly` | `boolean` | `false` | Square icon button — **provide an `aria-label`** |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | Native button type (defaults to `button` to avoid accidental form submits) |
| `disabled` | `boolean` | `false` | Disables the button |

All other native `<button>` attributes are passed through.

---

## Tokens & theming

Tokens are layered in three tiers. Components consume **only** the component tier, so a theme change never requires editing a selector.

| Tier | Source | Purpose | Example |
|---|---|---|---|
| 1. Primitive | `src/styles/tokens/primitives.css` | Raw values — colour ramps and numeric scales. Never referenced by components. | `--kui-blue-600`, `--kui-spacing-4` |
| 2. Semantic | `src/styles/tokens/semantic.css` | Role-based aliases. The **only** tier that changes per theme. | `--kui-color-primary`, `--kui-color-text-muted` |
| 3. Component | `src/styles/tokens/components.css` | Each component's public styling API. | `--kui-button-primary-bg`, `--kui-control-height-md` |

Dependency direction is strictly one-way: `component → semantic → primitive`.

### Overriding tokens

Override at the narrowest scope that fits. Prefer semantic tokens for app-wide branding, component tokens for one-off customisation:

```css
/* App-wide: change what "primary" means everywhere */
:root {
  --kui-color-primary: #7c3aed;
  --kui-color-primary-hover: #6d28d9;
}

/* One subtree: restyle just this button, without changing design-system meaning */
.checkout .kui-button--primary {
  --kui-button-primary-bg: #0f766e;
  --kui-button-primary-bg-hover: #115e59;
}
```

### Dark theme

The dark palette remaps **semantic tokens only**; primitives and scales are untouched.

```html
<html data-kui-theme="dark">
```

```ts
document.documentElement.dataset.kuiTheme = 'dark';
```

### High contrast

Opt in explicitly, or let the OS preference drive it:

```html
<html data-kui-contrast="high">
```

`prefers-contrast: more` is honoured automatically for both light and dark themes.

### Density

Set `data-kui-density="compact"` on any ancestor to tighten control heights and horizontal padding:

```html
<div data-kui-density="compact">
  <Button size="md">Compact</Button>
</div>
```

Control heights are tokenised (`--kui-control-height-xs|sm|md|lg`), so custom densities only need to override those four values.

### CSS isolation

KUI is designed to sit inside an existing application without disturbing it.

**Namespaced attributes.** Theme, contrast, and density are controlled exclusively by `data-kui-*` attributes:

| Concern | Attribute | Values |
|---|---|---|
| Theme | `data-kui-theme` | `dark` |
| Contrast | `data-kui-contrast` | `high` |
| Density | `data-kui-density` | `compact` |

Bare `data-theme`, `data-contrast`, and `data-density` are **never** matched, so a host application using those attribute names for its own purposes cannot accidentally re-theme KUI. Attributes may be placed on `<html>` or on any subtree.

**Class prefix.** Every selector KUI emits is prefixed `kui-`; no element selectors, no bare `*` rules outside the opt-in boundary.

**No layout reset.** KUI does not strip margins or padding from your content. Components declare their own box model. The only global-ish reset is `box-sizing: border-box`, and it is limited to an element carrying `kui-root`.

### Scoped layout styles

`global.css` provides the scoped `box-sizing` normalisation, typography, focus styles, and scrollbar styling **only inside an element carrying the `kui-root` class**. Add it to a wrapper if you want those defaults:

```tsx
<div className="kui-root">
  <Button>Scoped</Button>
</div>
```

Margins and padding of your own content are left intact. The `Button` itself does not require the wrapper.

**Style loading has a single owner.** `src/styles/index.css` is the only entry that imports component CSS; components do not import their own styles. Consumers therefore load styles exactly once via `@kanya/ui/styles.css`.

### Token reference

| Tier | Category | Prefix | Examples |
|---|---|---|---|
| Primitive | Colour ramp | `--kui-{blue,slate,green,red,amber,sky}-*` | `--kui-blue-600`, `--kui-slate-200` |
| Primitive | Typography | `--kui-font-*`, `--kui-line-height-*` | `--kui-font-size-sm`, `--kui-font-weight-medium` |
| Primitive | Spacing | `--kui-spacing-*` | `--kui-spacing-2`, `--kui-spacing-4` |
| Primitive | Radius | `--kui-radius-*` | `--kui-radius-md`, `--kui-radius-full` |
| Primitive | Shadow | `--kui-shadow-*` | `--kui-shadow-md` |
| Primitive | Motion | `--kui-transition-*` | `--kui-transition-fast` |
| Primitive | Layering | `--kui-z-index-*` | `--kui-z-index-modal` |
| Semantic | Colour role | `--kui-color-*` | `--kui-color-primary`, `--kui-color-text-muted` |
| Semantic | Focus | `--kui-focus-ring*` | `--kui-focus-ring` |
| Component | Control size | `--kui-control-height-*` | `--kui-control-height-md` |
| Component | Button | `--kui-button-*` | `--kui-button-primary-bg`, `--kui-button-radius` |

---

## Development

```bash
npm install
npm run dev        # starts the playground at http://localhost:5173
```

| Script | Purpose |
|---|---|
| `npm run dev` | Vite dev server with the component playground |
| `npm run build` | Typecheck → bundle → verify published artifacts |
| `npm run typecheck` | Strict typecheck of app and node configs |
| `npm run lint` | ESLint |
| `npm run verify:dist` | Assert `dist/` is complete and free of demo leakage |
| `npm run preview` | Preview the production build |

`npm run build` fails fast if the artifact set is incomplete, if type declarations are missing, or if demo assets leak into the published package.

### Project structure

```
src/
  components/
    Button/
      Button.tsx      # component implementation
      Button.css      # component styles (BEM + tokens)
      index.ts        # public barrel
  styles/
    tokens/
      primitives.css  # Tier 1 - raw colour ramps and scales
      semantic.css    # Tier 2 - role aliases, light/dark/high-contrast
      components.css  # Tier 3 - component tokens and density
      index.css       # token entry (primitives -> semantic -> component)
    global.css        # scoped reset, a11y, utilities
    index.css         # aggregate stylesheet entry
  index.ts            # library entry point
  App.tsx             # dev-only playground (never published)
scripts/
  verify-dist.mjs     # post-build artifact verification
```

Only `dist/` is published. The playground, tests, and build tooling are excluded.

---

## Accessibility

- Focus is never suppressed: components use `:focus-visible` with a token-driven ring.
- `prefers-reduced-motion` collapses all KUI transition durations, including components rendered outside the `kui-root` boundary.
- `prefers-contrast: more` raises text and border contrast automatically.
- `loading` buttons keep their accessible name and expose `aria-busy`.
- Icon-only buttons should receive an `aria-label` from the consumer.

---

## Browser support

Modern evergreen browsers with CSS custom property and ES2023 support: Chrome/Edge 111+, Firefox 113+, Safari 16.4+.

---

## License

[MIT](./LICENSE) © Kanya
