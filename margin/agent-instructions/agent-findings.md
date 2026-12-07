# Agent findings — agent instructions

## Preview / Code

Route: `/margin/agent-findings`. Render the dedicated `MarginAgentFindings.vue` with `.vitepress/theme/agent-findings/agent-findings.json`. The demo wraps the component in MarginExampleTabs through the documentation page.

## When to use

- Surface likely bugs, risks, and missing tests before a human reviewer opens the GitHub diff.
- Compare severity, confidence, evidence, and suggested next patches in a Relay pre-review.

## When not to use

- Do not treat a scan as merge approval or low-confidence speculation as a blocking bug.
- Use a full diff viewer for editing code and a human review for final decisions.

## Installation

- Import MarginAgentFindings.vue and agent-findings.json from .vitepress/theme/agent-findings/. Import .vitepress/theme/margin-agent-findings.css once, inside a Margin token surface with html[data-tpl="margin"].

## Usage

- Search by title, file, or category; combine severity and status filters. Select a finding to inspect evidence and the suggested next patch.
- Acknowledge, Dismiss, and Reopen change local state and emit triage. Inspect emits a diff-context request. The preview performs no network writes or patches.

```vue
<MarginAgentFindings :definition="definition" @triage="handleTriage" @inspect="openDiffContext" />
```

## API reference

- definition: Object, defaults to agent-findings.json. Replacing the definition resets local decisions; inputs are never mutated.
- definition.type: agent-findings. definition.review: title, repository, pullRequest, headSha, agent, scope.
- definition.findings: ordered array with unique id, severity (High/Medium/Low), status (Open/Acknowledged/Dismissed), title, file, line (positive integer), category, confidence (0–100), summary, evidence, reason, suggestion. Empty arrays are supported.
- triage event: { findingId, status }. inspect event: { findingId, file, line }. Hosts own persistence and diff navigation.
- Filters initially show All. The first matching finding is selected; filtering out the selection selects the next first match. Counts reflect local decisions.

## Keyboard interactions

- Tab / Shift+Tab moves through search, native selects, finding buttons, and actions in DOM order. Enter / Space activates buttons.
- Arrow keys operate native select menus. Escape in search clears the query. No global shortcuts or focus traps.

## Accessibility

- Visible search and select labels, pressed selection buttons, and polite status feedback communicate state without color alone. Severity, confidence, and decision state use text.
- Focus rings use a 2px #6389ea outline with a 3px offset. Disabled actions prevent repeating the current decision.
- Focus stays on the activated control unless triage removes the current finding from a status filter; then focus returns to the Status select.

## Motion

- Button fill and border transitions use var(--motion-duration). Under prefers-reduced-motion: reduce, transitions are disabled.
- Evidence and counts update immediately with no animation, timers, or autoplay.

## Responsive behavior

- Below 860px the findings rail and detail panel stack into one column. Below 560px filters stack and action buttons fill the width.
- File paths and evidence wrap so the preview remains readable at narrow widths.

## Notes for AI

- Preserve the canonical /margin/agent-findings route and the Relay GitHub / Pre-review vocabulary. Use realistic synthetic state, never production findings.
- Keep the JSON, AGENT_FINDINGS_SCHEMA, events, and agent instructions aligned. Preserve evidence separately from suggestions.
- Decisions are local until a host persists triage. Inspect requests navigation only; never imply a patch or GitHub comment was applied.
