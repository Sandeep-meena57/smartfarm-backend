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

## 5. Notification Center (`src/features/notifications/`)

- `useNotifications.jsx` (`NotificationsProvider`): fetches `GET /api/notifications`, polls every `60s` while `document.visibilityState === 'visible'` (pauses when hidden), debounces panel opens, cancels in-flight requests via `AbortController`, and provides optimistic UI + rollback for `markAsRead(id)` (`PUT /api/notifications/{id}/read`) and `markAllAsRead()`.
- Because the backend `NotificationController` does not expose dedicated `/unread-count` or `/read-all` endpoints or `type`/`title`/`link` fields, the UI derives unread counts client-side, iterates `PUT /{id}/read` for batch mark-read, infers type icons/links from message & crop metadata, and renders the backend `message` verbatim.
- `NotificationBell` renders in the top bar for all authenticated routes (`Layout` and `AdminLayout`) with an amber `accent-2` badge capped at `9+`, `aria-label` unread count, `aria-live="polite"` new-alert announcements, and `NotificationPanel` (desktop dropdown / mobile `100dvh` full-screen sheet with focus trap and `Escape` close).
- `NotificationsPage` (`/notifications`) supports client-side type and read/unread filtering plus paginated loading.

## 6. Responsive QA Checklist

- **Mobile-First CSS & Viewport**: `viewport-fit=cover`, `min-h-[100dvh]` layout shells, `env(safe-area-inset-bottom)` safe-area padding on mobile bottom navigation, `16px` minimum font size on form fields (`input`, `select`, `textarea`) to prevent iOS zoom, and `inputMode` (`decimal`, `numeric`, `email`).
- **Navigation**: Mobile uses 4 primary bottom-nav destinations (`Today`, `My Crops`, `Prices`, `Ask Expert`) + a `More` drawer (`Profile`, `Notifications`, `ThemeSwitcher`, `LanguageSwitcher`, `Logout`), all >= `44x44px` touch targets; desktop uses top nav + collapsible admin sidebar.
- **Dashboard Bento Ordering**: Single-column mobile order prioritizes **Recommendation -> Alerts -> Weather -> Prices -> Calendar**, expanding to an asymmetric 12-column bento grid at `md:` (`768px+`).
- **Tables, Charts & Modals**: Tables convert to stacked cards below `768px` (`DataTable`) with sticky first column on tablet/desktop horizontal scroll; Recharts axes reduce ticks and font sizes below `640px`; `Modal` renders as a bottom sheet spanning `100dvh` on mobile; key cards use `@container` queries.
- **Verified Viewports & Languages**: Audited at `360px`, `390px`, `768px`, `1024px`, and `1440px` across `/login`, `/register`, `/today`, `/my-crops`, `/prices`, `/ask-expert`, `/notifications`, `/profile`, and `/admin`, and at `360px` across `en`, `hi` (Devanagari), `mr` (Devanagari), and `pa` (Gurmukhi) with `0` horizontal overflow (`scrollWidth === innerWidth`) and `0` runtime errors.
