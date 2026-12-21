# AI answer — agent instructions

## Preview / Code

Route: `/margin/ai-answer` (canonical URL: `https://templates.axeldiaz.com/margin/ai-answer`).
Render `.vitepress/theme/ai-answer/MarginAiAnswer.vue` with `.vitepress/theme/ai-answer/ai-answer.json`. The preview uses `MarginExampleTabs` for Preview, Code, and Structure, with `AI_ANSWER_SCHEMA` from `margin-example-schemas.mjs`.

## When to use

- Answers from an assistant that searched docs, the web, or connected tools and needs to show where each claim comes from.
- Research, support, or knowledge-base surfaces where people inspect sources before acting.

## When not to use

- Casual chat replies without sources; use `/margin/message-actions` or a plain message bubble.
- Long-form documents or multi-file code output; AI answer is designed for concise paragraphs, lists, and inline citations.

## Anatomy

1. Header & status: user question plus live status (`Reading 6 sources` while streaming, updating when complete or stopped).
2. Source cards & `+N` tile: favicon badge, title, and short summary showing up to 3 cards on desktop (2 below 480px) plus an expandable `+N` tile.
3. Streamed answer & citation chips: structured paragraphs, bold emphasis, bulleted lists, and numbered inline `<button>` citation chips linked to a floating source preview popover.
4. Action bar & negative feedback panel: Copy (with visual confirmation), Regenerate, thumbs up, thumbs down (opening the reason picker + submit/cancel form), and pulsing dot + Stop while streaming.
5. Follow-up question chips: clickable prompts below the actions that stream a follow-up answer.

## Installation

```vue
import MarginAiAnswer from '../.vitepress/theme/ai-answer/MarginAiAnswer.vue'
import definition from '../.vitepress/theme/ai-answer/ai-answer.json'
import '../.vitepress/theme/margin-ai-answer.css'

<MarginAiAnswer
  :question="definition.question"
  :sources="definition.sources"
  :answer="definition.answer"
  :follow-ups="definition.followUps"
  :framed="true"
/>
```

Mount inside Margin's scoped Bootstrap 6 token surface (`html[data-tpl='margin']` with `.lab.b2-bs6.b2-margin` and `.lab-dark` for dark mode).

## Usage

```vue
<MarginAiAnswer
  :question="question"
  :sources="sources"
  :answer="streamedAnswer"
  :streaming="isGenerating"
  :animate="true"
  :speed="38"
  :follow-ups="followUps"
  :feedback-reasons="['Not accurate', 'Wrong source', 'Too long', 'Out of date']"
  :framed="true"
  @stop="abortGeneration"
  @regenerate="retryAnswer"
  @copy="(text) => trackCopy(text)"
  @feedback="(value, reason) => recordFeedback(value, reason)"
  @follow-up="(nextQuestion) => askFollowUp(nextQuestion)"
/>
```

## API reference

- `question`: `string`, heading displayed above the source row.
- `sources`: `AnswerSource[]` (`{ id?, title, name, subtitle?, snippet?, href?, icon?, domain? }`).
- `answer`: `string` supporting blank-line paragraphs, `"- "` bulleted lists, `**bold**`, and 1-based `[1]` / `[1,3]` citations; appending text continues streaming while replacing text restarts.
- `streaming`: `boolean` (default `false`), keeps `aria-busy="true"`, pulsing dot, and Stop button active while more text is arriving.
- `animate`: `boolean` (default `true`), streams words progressively; `false` or `prefers-reduced-motion: reduce` displays immediately.
- `speed`: `number` (default `38`), words per second while streaming.
- `followUps`: `string[]`, clickable follow-up prompts below the completed answer.
- `feedbackReasons`: `string[]`, default `['Not accurate', 'Wrong source', 'Too long', 'Out of date']`.
- `framed`: `boolean` (default `false`), renders a bordered card surface with shadow when true.
- `className`: extra class string on `.ui-aia`.
- Events: `stop()`, `regenerate()`, `copy(text)`, `feedback(value, reason?)`, `follow-up(question)`.

## Keyboard interactions

- `Tab` / `Shift+Tab`: moves through source cards, `+N` toggle, inline citation chips, actions (or Stop), feedback reason controls, and follow-up chips.
- `Enter` / `Space`: activates buttons, opens/closes citation previews, expands `+N` sources, submits feedback, or launches a follow-up.
- `Escape`: dismisses the open citation source preview popover while keeping focus on the chip.

## Accessibility

- Inline citation chips are `<button>` controls named after their source (`Source 1: Wikipedia`) with `aria-expanded` and `aria-describedby` linked to a `role="tooltip"` preview popover.
- Answer container exposes `aria-busy="true"` while streaming and `"false"` when finished or stopped.
- Status updates, copy confirmation, source expansion, stop/regenerate, and feedback events are announced in an `aria-live="polite"` region.
- Focus uses a 2px `#6389ea` outline; all text/chip pairs meet WCAG AA ≥ 4.5:1 in light and dark modes; mobile controls enforce ≥ 44×44px touch targets.

## Motion

- Source cards stagger in while status reads `Reading 6 sources`; words fade in from a light blur, citation chips pop in, and a pulsing dot marks streaming progress.
- Hovering or focusing a citation chip highlights its source card (or the `+N` tile when collapsed); hovering a card or tile highlights its citation chips.
- Under `prefers-reduced-motion: reduce`, content renders immediately with all animations and blurs disabled.

## Responsive behavior

- Fills its container up to `680px` with zero horizontal overflow at 375px, tablet, and desktop.
- Displays 3 source cards + `+N` at `≥ 480px` and 2 source cards + `+N` below `480px`.
- Touch targets for actions, Stop, `+N`, feedback controls, and stacked follow-ups are ≥ 44×44px on mobile.

## Notes for AI


### Intelligent UI composition

Grounded answers are streamed, citation-heavy, and action-rich — agents should mount the library component rather than rebuilding markup.

#### Minimal composition & defaults

- Token-efficient default: `<MarginAiAnswer :definition="definition" />` with the bundled `ai-answer.json` inside `html[data-tpl='margin']` + `.lab.b2-bs6.b2-margin` + optional `.lab-dark`.
- Omit props until needed; `framed="true"`, `streaming`, `animate`, and `speed` are optional enhancements — do not hand-build source cards, citation chips, or action bars in HTML.
- Prefer importing `MarginAiAnswer` + fixture CSS over inline layout; fall back to raw markup only when the library cannot express the container.
- Preserve canonical route `/margin/ai-answer`, `.ui-aia` scoped styles, and `AI_ANSWER_SCHEMA` in `margin-example-schemas.mjs`.

#### Streaming & local state preservation

- Bind `answer` from the host stream and set `streaming` while tokens arrive; partial strings render progressively (`animate` + word reveal, or instant when `animate` is false or `prefers-reduced-motion` is set).
- When the next `answer` **extends** the previous string (prefix match), keep progressive reveal running without resetting UI chrome.
- Across prefix-append updates, preserve: expanded `+N` sources (`sourcesExpanded`), pinned/focused citation popover, thumbs selection / negative-reason panel, and copy-confirmation state.
- When `answer` is **replaced** (not a prefix), close the citation popover and reset feedback, copy confirmation, and reveal cursor, then restart streaming from the top.
- `@stop` sets local `stopped` until a new stream, `@regenerate`, or a full answer replacement; toggling `streaming` off does not alone clear citation or feedback UI.

#### Sandboxed, host-gated actions

- The component performs **no** network I/O, clipboard writes, model calls, or analytics — it only emits intents.
- Host listens on `@stop`, `@regenerate`, `@copy(text)`, `@feedback(value, reason?)`, and `@follow-up(question)`; validate session freshness, permissions, and user approval before executing.
- Documentation previews must stream deterministic synthetic copy from `ai-answer.json` (no live retrieval); keep citation parsing escaped (never `v-html`) with 1-based `[n]` indices aligned to `sources`.
- Keep `color-scheme: light` on light previews under OS dark mode; maintain WCAG AA contrast on chips and controls.

- Token-efficient default: `<MarginAiAnswer :definition="definition" />` with the bundled `ai-answer.json` inside `html[data-tpl='margin']` + `.lab.b2-bs6.b2-margin` + optional `.lab-dark`.
- Omit props until needed; `framed="true"`, `streaming`, `animate`, and `speed` are optional enhancements — do not hand-build source cards, citation chips, or action bars in HTML.
- Prefer importing `MarginAiAnswer` + fixture CSS over inline layout; fall back to raw markup only when the library cannot express the container.
- Preserve canonical route `/margin/ai-answer`, `.ui-aia` scoped styles, and `AI_ANSWER_SCHEMA` in `margin-example-schemas.mjs`.

#### Streaming & local state preservation

- Bind `answer` from the host stream and set `streaming` while tokens arrive; partial strings render progressively (`animate` + word reveal, or instant when `animate` is false or `prefers-reduced-motion` is set).
- When the next `answer` **extends** the previous string (prefix match), keep progressive reveal running without resetting UI chrome.
- Across prefix-append updates, preserve: expanded `+N` sources (`sourcesExpanded`), pinned/focused citation popover, thumbs selection / negative-reason panel, and copy-confirmation state.
- When `answer` is **replaced** (not a prefix), close the citation popover and reset feedback, copy confirmation, and reveal cursor, then restart streaming from the top.
- `@stop` sets local `stopped` until a new stream, `@regenerate`, or a full answer replacement; toggling `streaming` off does not alone clear citation or feedback UI.

#### Sandboxed, host-gated actions

- The component performs **no** network I/O, clipboard writes, model calls, or analytics — it only emits intents.
- Host listens on `@stop`, `@regenerate`, `@copy(text)`, `@feedback(value, reason?)`, and `@follow-up(question)`; validate session freshness, permissions, and user approval before executing.
- Documentation previews must stream deterministic synthetic copy from `ai-answer.json` (no live retrieval); keep citation parsing escaped (never `v-html`) with 1-based `[n]` indices aligned to `sources`.
- Keep `color-scheme: light` on light previews under OS dark mode; maintain WCAG AA contrast on chips and controls.

- Token-efficient default: `<MarginAiAnswer :definition="definition" />` with the bundled `ai-answer.json` inside `html[data-tpl='margin']` + `.lab.b2-bs6.b2-margin` + optional `.lab-dark`.
- Omit props until needed; `framed="true"`, `streaming`, `animate`, and `speed` are optional enhancements — do not hand-build source cards, citation chips, or action bars in HTML.
- Prefer importing `MarginAiAnswer` + fixture CSS over inline layout; fall back to raw markup only when the library cannot express the container.
- Preserve canonical route `/margin/ai-answer`, `.ui-aia` scoped styles, and `AI_ANSWER_SCHEMA` in `margin-example-schemas.mjs`.

#### Streaming & local state preservation

- Bind `answer` from the host stream and set `streaming` while tokens arrive; partial strings render progressively (`animate` + word reveal, or instant when `animate` is false or `prefers-reduced-motion` is set).
- When the next `answer` **extends** the previous string (prefix match), keep progressive reveal running without resetting UI chrome.
- Across prefix-append updates, preserve: expanded `+N` sources (`sourcesExpanded`), pinned/focused citation popover, thumbs selection / negative-reason panel, and copy-confirmation state.
- When `answer` is **replaced** (not a prefix), close the citation popover and reset feedback, copy confirmation, and reveal cursor, then restart streaming from the top.
- `@stop` sets local `stopped` until a new stream, `@regenerate`, or a full answer replacement; toggling `streaming` off does not alone clear citation or feedback UI.

#### Sandboxed, host-gated actions

- The component performs **no** network I/O, clipboard writes, model calls, or analytics — it only emits intents.
- Host listens on `@stop`, `@regenerate`, `@copy(text)`, `@feedback(value, reason?)`, and `@follow-up(question)`; validate session freshness, permissions, and user approval before executing.
- Documentation previews must stream deterministic synthetic copy from `ai-answer.json` (no live retrieval); keep citation parsing escaped (never `v-html`) with 1-based `[n]` indices aligned to `sources`.
- Keep `color-scheme: light` on light previews under OS dark mode; maintain WCAG AA contrast on chips and controls.

- Keep `ai-answer.json`, `AI_ANSWER_SCHEMA`, `MarginAiAnswer.vue`, `MarginAiAnswerDoc.vue`, and agent instructions synchronized.
- Render answer text as escaped nodes (never `v-html`) and keep 1-based `[n]` citation indices aligned with `sources`.
- Keep `color-scheme: light` explicitly set on light previews even under OS dark mode, and keep all contrast pairs ≥ 4.5:1 AA.
