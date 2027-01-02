# Cited answer — agent instructions

## Preview / Code

Route: `/margin/cited-answer` (canonical URL: `https://templates.axeldiaz.com/margin/cited-answer`).
Render `.vitepress/theme/cited-answer/MarginCitedAnswer.vue` with `.vitepress/theme/cited-answer/cited-answer.json`. The preview uses `MarginExampleTabs` for Preview, Code, and Structure, with `CITED_ANSWER_SCHEMA` from `margin-example-schemas.mjs`.

## Anatomy

1. Head: stacked source glyphs plus `3 sources · 12 pages read`.
2. Answer and citation markers: finished sentences with numbered buttons. The last word of a cited sentence stays with its markers.
3. Source chips and `+N`: one chip per source. Long names truncate; chips wrap onto a second row; leftover chips collapse into `+N`.
4. Passage panel: named region with domain, date, title, quoted passage, matching keywords marked, plus `Open source` and `Copy quote`.
5. Tray: coverage line such as `5 of 6 sentences backed by a source`, hover captions, and an optional `Follow up` action.

## Variants

- Panel closed: default reading state; the passage region stays inert until a citation or chip opens it.
- Panel open: `defaultOpen` or a click unfolds the quoted passage for that source.
- `+N` sources: extra chips wrap, then collapse into `+N` when they no longer fit.
- No action: omit the tray button by passing `action` as `null`.
- Light / dark: scoped tokens on `.lab-dark`; light previews keep `color-scheme: light` even when the OS prefers dark.

## When to use

- Search, research, and support answers where people need to check which sentence comes from which source before they trust it.
- A finished answer from a retrieval pipeline that already knows the passage behind each claim.
- Next to `/margin/ai-answer`: use this once the answer is done and the point is checking it, not watching it stream.

## When not to use

- Answers that are still streaming, with follow-ups and feedback; use `/margin/ai-answer`.
- Casual chat without sources; a plain message is lighter.
- Long reports with dozens of sources; the tray is made for a handful of chips.

## Installation

```vue
import MarginCitedAnswer from '../.vitepress/theme/cited-answer/MarginCitedAnswer.vue'
import definition from '../.vitepress/theme/cited-answer/cited-answer.json'
import '../.vitepress/theme/margin-cited-answer.css'

<MarginCitedAnswer
  :segments="definition.segments"
  :sources="definition.sources"
  :pages-read="definition.pagesRead"
  :action="definition.action"
/>
```

Mount inside Margin's scoped Bootstrap 6 token surface (`html[data-tpl='margin']` with `.lab.b2-bs6.b2-margin` and `.lab-dark` for dark mode).

## Usage

```vue
<MarginCitedAnswer
  :segments="segments"
  :sources="sources"
  :pages-read="12"
  default-open="caching"
  :action="{ label: 'Follow up' }"
  @preview-change="(id) => trackPreview(id)"
  @open-source="(source) => openSource(source)"
  @copy-quote="(quote) => trackCopy(quote)"
  @action="askFollowUp"
/>
```

## API reference

- `segments`: `CitedSegment[]` (`{ text, cite?, paragraph? }`). `cite` lists source ids; `paragraph` starts a new paragraph. Edge spaces stay outside the highlight.
- `sources`: `CitedSource[]` (`{ id, title, site, url?, date?, quote?, highlight?, icon?, tone? }`), numbered in this order.
- `pagesRead`: `number`, shown as `3 sources · 12 pages read`.
- `defaultOpen`: `string`, source id whose preview is open at first.
- `action`: `{ label }` or `null` to hide the tray button.
- `framed`: `boolean` (default `true`).
- `className`: extra class string on `.ui-ca`.
- Events: `preview-change(id)`, `open-source(source)`, `copy-quote(quote)`, `action()`.

## Keyboard interactions

- `Tab`: citation markers in reading order, source chips and `+N`, preview buttons, tray action.
- `Enter` / `Space`: opens or closes the preview of a marker or chip.
- `ArrowLeft` / `ArrowRight` / `Home` / `End`: move between source chips and `+N`.
- `Esc`: closes the preview and puts focus on its chip.

## Accessibility

- Markers and chips are buttons named `Source 2: Latency Notes – title`, with `aria-expanded` and `aria-controls` pointing at the preview.
- Focusing a marker or chip lights up the same sentences and chip as hovering does.
- The preview is a named region; while closed it is inert.
- The tray line is announced politely, including `Quote copied`.
- Focus uses a 2px `#6389ea` outline; all text/control pairs meet WCAG AA ≥ 4.5:1 in light and dark modes; chips and tray buttons enforce ≥ 44×44px; citation markers keep a ≥ 24px-wide expanded hit area on small or coarse pointers.

## Motion

- Hovering a marker tints its sentence and lights its chip; hovering a chip tints every sentence that cites it and fades the rest.
- The preview unfolds and folds; switching source crossfades content; the tray line crossfades.
- Under `prefers-reduced-motion: reduce`, every change is instant.

## Responsive behavior

- Fills its container up to `460px` and works from `300px` with no horizontal scroll at `375px`.
- Long source names truncate; chips wrap onto a second row; leftover chips collapse into `+N`.
- Under ~`360px` the card compacts and `Copy quote` becomes icon-only while keeping its accessible name.
- On viewports ≤ 640px or coarse pointers, citation markers stay 18px tall with `vertical-align: middle` so cited lines match uncited lines, while an invisible hit area extends 13px above and below. Chips and buttons keep ≥ 44×44px targets.

## Notes for AI

- Preserve canonical route `/margin/cited-answer`, `.ui-ca` / `.mg-ca-demo` scoped Bootstrap 6 styles (`html[data-tpl='margin']` + `.lab.b2-bs6.b2-margin` + `.lab-dark`), and `CITED_ANSWER_SCHEMA` in `margin-example-schemas.mjs`.
- Numbers come from the order of `sources`; cite by id. Skip cite ids that are not in `sources`.
- Keep the last word of a cited sentence with its markers. Do not fetch pages; `quote` is the retrieved passage.
- Keep `color-scheme: light` on light previews, ≥ 4.5:1 contrast, ≥ 44×44px touch targets on chips and buttons, 18px citation markers with an expanded hit area on small or coarse pointers, and instant motion when reduced.
