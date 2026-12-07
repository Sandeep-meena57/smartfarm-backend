# SmartFarm Frontend Design System (`frontend-redesign`)

## Overview

The SmartFarm UI pairs an editorial agri-magazine hierarchy (`Fraunces` display typography + `Inter` body text) with compact dashboard density (`1px` hairline borders, `6px` and `10px` radii, tabular numerals, and minimal shadows).

## 1. Design Tokens (`src/styles/tokens.css`)

All surface, text, border, accent, spacing, radius, and typography tokens live in `src/styles/tokens.css` and are mapped into Tailwind CSS via `tailwind.config.js`. Components consume semantic utility classes (`bg-bg`, `bg-surface`, `text-text`, `text-muted`, `border-border`, `bg-accent`, `text-accent`, `bg-accent-2`, `text-danger`) with zero inline hardcoded colors.

| Token | Light Fresh (`light`) | Dark Green (`dark`) | Earth Tone (`earth`) |
| --- | --- | --- | --- |
| `--bg` | `#F6F3EC` | `#0F1A14` | `#EFE6D8` |
| `--surface` | `#FBF9F4` | `#15241B` | `#F7F0E4` |
| `--text` | `#1C2A1F` | `#EAF0E6` | `#2E2418` |
| `--muted` | `#5E6B60` | `#93A399` | `#7A6A55` |
| `--border` | `#E2DCCB` | `#25382C` | `#D9CBB4` |
| `--accent` | `#2F6B3F` | `#7BC47F` | `#8A4B2A` |
| `--accent-2` | `#C9822B` | `#E0B15A` | `#5E7A3A` |

- **Radii**: `6px` (`--radius-sm` for buttons, inputs, badges) and `10px` (`--radius-md` for cards and modals).
- **Spacing Scale**: `4px`, `8px`, `16px`, `24px`, `40px`, `64px`.

## 2. Typography & Multilingual Script Support

Loaded via Google Fonts in `index.html` with `display=swap`:

- **Headings (`--font-heading`)**: `'Fraunces', 'Noto Sans Devanagari', 'Noto Sans Gurmukhi', Georgia, serif`
- **Body (`--font-body`)**: `'Inter', 'Noto Sans Devanagari', 'Noto Sans Gurmukhi', system-ui, sans-serif`

Supported UI languages in `src/i18n/`:
- English (`en.json`)
- Hindi (`hi.json` — Devanagari)
- Marathi (`mr.json` — Devanagari)
- Punjabi (`pa.json` — Gurmukhi)

Hero titles scale fluidly via `.editorial-hero` (`clamp(1.75rem, 3.2vw, 2.75rem)`), body defaults to `16px` / `1.6` line-height, and numeric metrics/tables use `.tabular-nums`.

## 3. Theme Switching Mechanism (`src/context/ThemeContext.jsx`)

- Themes are applied by setting `document.documentElement.dataset.theme` to `"light"`, `"dark"`, or `"earth"`.
- Initial theme reads `localStorage.getItem('smartfarm_theme')`; when unset, it follows `window.matchMedia('(prefers-color-scheme: dark)')`.
- `ThemeSwitcher` updates `ThemeContext`, writes to `localStorage`, updates `<meta name="theme-color">`, and triggers a `0.3s` CSS cross-fade (`prefers-reduced-motion` disables transitions).
- `PriceTrendChart` (`src/components/charts/PriceTrendChart.jsx`) reads live CSS variables via `getComputedStyle(document.documentElement)` whenever `theme` changes so Recharts strokes, gradients, grid lines, and tooltips adapt automatically.

## 4. Reusable Components (`src/components/ui/`)

- `Button` (`primary`, `secondary`, `ghost`, `danger`)
- `Card` (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`)
- `Input` & `Textarea`
- `Select`
- `Badge` (`neutral`, `accent`, `amber`, `danger`, `info`)
- `Tabs` (animated active underline via Framer Motion)
- `Skeleton` & `SkeletonCard`
- `ToastProvider` & `useToast`
- `Modal`
- `DataTable` (desktop table + responsive mobile cards)
- `StatTile` (animated `tabular-nums` count-up + Lucide trend arrow)
- `ThemeSwitcher` & `LanguageSwitcher`
- `EmptyState` & `ErrorState`
