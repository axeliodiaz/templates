# Model picker — agent instructions

## Preview / Code

Route: `/margin/model-picker`. Use `.vitepress/theme/model-picker/MarginModelPicker.vue` with `model-picker.json`. The doc preview uses MarginExampleTabs and MarginGuidePreview.

## When to use

Choose between fast triage, balanced PR Auto-Pilot reviews, and deep planning before a Maestro run.

## When not to use

Avoid this control when automation fixes the model or a session is already running.

## Installation

Import the Vue component, JSON definition, and margin-model-picker.css inside a Margin surface.

```vue
import MarginModelPicker from '../.vitepress/theme/model-picker/MarginModelPicker.vue'
import definition from '../.vitepress/theme/model-picker/model-picker.json'
import '../.vitepress/theme/margin-model-picker.css'
```

## Usage

Switch task profiles, inspect a model, then use the explicit apply action. Changing profile selects the first available candidate but does not apply it. The initial default is already applied.

```vue
<MarginModelPicker :definition="definition" :disabled="runStarting" @apply="({ modelId, profile }) => setNextRunModel(modelId, profile)" />
```

## API reference

definition: object, defaults to model-picker.json. disabled: boolean, defaults to false and disables every control. apply: emits { modelId, profile } once per changed selection. Replacing definition resets profile, selection, and applied model to its defaults. No requests or persistence are performed.

## Keyboard interactions

Tab / Shift+Tab move through radio groups and the apply button. Arrow keys move and select within each native radio group; Space selects a focused radio. Enter / Space activate the apply button. Offline options are disabled and skipped.

## Accessibility

Native fieldset legends label both groups. Visible text explains speed, quality, cost, and Offline state. Applied state and a polite live status announce changes. Each instance has unique radio names. Focus uses a 2px #6389ea outline with a 3px offset.

## Motion

State transitions use var(--motion-duration). Under prefers-reduced-motion: reduce transitions are disabled. No animated scores or automatic selection.

## Responsive behavior

Below 860px, the comparison and guidance stack in one column. Below 560px, metrics stack and the header wraps. Long model names wrap without horizontal scrolling.

## Notes for AI

Keep model IDs unique, profiles in picker.profiles, and defaultModelId available in defaultProfile. Each model requires id, name, profile, summary, speed, quality, cost, context, useCase, and available. Empty profiles show an empty state and disable apply. These names and comparisons are synthetic; connect a validated catalog in production. Preserve the explicit apply boundary and never start a session from this picker.
