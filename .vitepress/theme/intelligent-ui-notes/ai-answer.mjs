import { intelligentUiNotesMarkdown } from './render-markdown.mjs'

/** @type {'margin' | 'felix'} */
export function aiAnswerIntelligentUiSpec(surface = 'margin') {
  const component = surface === 'felix' ? 'FelixAiAnswer' : 'MarginAiAnswer'
  const route = surface === 'felix' ? '/felix/ai-answer' : '/margin/ai-answer'
  const shell =
    surface === 'felix'
      ? '`html.felix` + `.lab.b2-bs6.b2-margin` preview shell'
      : "`html[data-tpl='margin']` + `.lab.b2-bs6.b2-margin` + optional `.lab-dark`"

  return {
    lead:
      'Grounded answers are streamed, citation-heavy, and action-rich — agents should mount the library component rather than rebuilding markup.',
    sections: [
      {
        id: 'minimal-composition',
        title: 'Minimal composition & defaults',
        items: [
          `Token-efficient default: \`<${component} :definition="definition" />\` with the bundled \`ai-answer.json\` inside ${shell}.`,
          `Omit props until needed; \`framed="true"\`, \`streaming\`, \`animate\`, and \`speed\` are optional enhancements — do not hand-build source cards, citation chips, or action bars in HTML.`,
          `Prefer importing \`${component}\` + fixture CSS over inline layout; fall back to raw markup only when the library cannot express the container.`,
          `Preserve canonical route \`${route}\`, \`.ui-aia\` scoped styles, and \`AI_ANSWER_SCHEMA\` in \`margin-example-schemas.mjs\`.`,
        ],
      },
      {
        id: 'streaming-state',
        title: 'Streaming & local state preservation',
        items: [
          'Bind `answer` from the host stream and set `streaming` while tokens arrive; partial strings render progressively (`animate` + word reveal, or instant when `animate` is false or `prefers-reduced-motion` is set).',
          'When the next `answer` **extends** the previous string (prefix match), keep progressive reveal running without resetting UI chrome.',
          'Across prefix-append updates, preserve: expanded `+N` sources (`sourcesExpanded`), pinned/focused citation popover, thumbs selection / negative-reason panel, and copy-confirmation state.',
          'When `answer` is **replaced** (not a prefix), close the citation popover and reset feedback, copy confirmation, and reveal cursor, then restart streaming from the top.',
          '`@stop` sets local `stopped` until a new stream, `@regenerate`, or a full answer replacement; toggling `streaming` off does not alone clear citation or feedback UI.',
        ],
      },
      {
        id: 'host-gated-actions',
        title: 'Sandboxed, host-gated actions',
        items: [
          'The component performs **no** network I/O, clipboard writes, model calls, or analytics — it only emits intents.',
          'Host listens on `@stop`, `@regenerate`, `@copy(text)`, `@feedback(value, reason?)`, and `@follow-up(question)`; validate session freshness, permissions, and user approval before executing.',
          'Documentation previews must stream deterministic synthetic copy from `ai-answer.json` (no live retrieval); keep citation parsing escaped (never `v-html`) with 1-based `[n]` indices aligned to `sources`.',
          'Keep `color-scheme: light` on light previews under OS dark mode; maintain WCAG AA contrast on chips and controls.',
        ],
      },
    ],
  }
}

export const aiAnswerIntelligentUiMarkdown = (surface = 'margin') =>
  intelligentUiNotesMarkdown(aiAnswerIntelligentUiSpec(surface))