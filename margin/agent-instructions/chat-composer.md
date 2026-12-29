# Chat composer — agent instructions

## Preview / Code

Route: `/margin/chat-composer` (canonical URL: `https://templates.axeldiaz.com/margin/chat-composer`).
Render `.vitepress/theme/chat-composer/MarginChatComposer.vue` with `.vitepress/theme/chat-composer/chat-composer.json`. The preview uses `MarginExampleTabs` for Preview, Code, and Structure, with `CHAT_COMPOSER_SCHEMA` from `margin-example-schemas.mjs`.

## When to use

- The main input of an AI assistant or coding agent that acts on connected tools, workspace folders, and selectable models.
- Flows where the user needs explicit, switchable permission modes (`Request approval`, `Approve for me`, `Full access`) before starting a run.

## When not to use

- Plain chat between people; a simple text field with a send button is lighter.
- Very narrow containers below ~280px where toolbar buttons and tray labels lose clarity.

## Anatomy

1. Writing surface: auto-expanding textarea (clicking anywhere on the white card focuses the field). While recording, the heard transcript appears in the same field in gray and darkens as words confirm.
2. Main toolbar: left side holds the `+` menu (`Files and folders`, `Attach Claude`, `Work in a folder`, `Goal`, `Plan mode`, `Record a skill`, `Draw`, `Documents`, `PDF`) and approval mode selector (red alert treatment in `Full access`); right side holds the model picker, voice input, and circular Send button.
3. Recording controls: model, microphone, and Send swap for a scrolling audio trace, Discard, and Use recording; the rest of the toolbar stays in place.
4. Recessed footer tray (optional): sits on a muted layer below the card with the left-aligned folder picker (`Work in a folder`) and right-aligned `Connect apps` trigger with the first three app marks.
5. Floating menus & live region: accessible menus and listboxes positioned inside the visible frame with a gliding row highlight, backed by an `aria-live="polite"` status region.

## Installation

```vue
import MarginChatComposer from '../.vitepress/theme/chat-composer/MarginChatComposer.vue'
import definition from '../.vitepress/theme/chat-composer/chat-composer.json'
import '../.vitepress/theme/margin-chat-composer.css'

<MarginChatComposer
  :definition="definition"
  :tray="true"
  @send="(message, details) => submitPrompt(message, details)"
/>
```

Mount inside Margin's scoped Bootstrap 6 token surface (`html[data-tpl='margin']` with `.lab.b2-bs6.b2-margin` and `.lab-dark` for dark mode).

## Usage

```vue
<MarginChatComposer
  placeholder="Start by typing..."
  :models="models"
  :dictation="demoTranscript"
  approval="ask"
  :folders="['design-system-v6', 'margin-examples/components']"
  :apps="apps"
  :connected-apps="['gmail']"
  :tray="true"
  @send="(message, details) => submitPrompt(message, details)"
  @model-change="(model) => setModel(model)"
  @attach="(item) => handleAttach(item)"
  @approval-change="(mode) => setApproval(mode)"
  @learn-more="openApprovalDocs"
  @folder-change="(folder) => setWorkspaceFolder(folder)"
  @apps-change="(connected) => syncConnectedApps(connected)"
/>
```

## API reference

- `placeholder`: `string` (default `"Start by typing..."`), textarea placeholder.
- `models`: `ChatModel[]` (`{ id, name, logo, description? }`), model listbox entries; first item selected by default.
- `dictation`: `string`, synthetic transcript streamed word by word from gray to dark during voice recording.
- `approval`: `'ask' | 'auto' | 'full'` (default `'ask'`), initial approval mode; `'full'` renders the red alert style.
- `folders`: `string[]`, directories for the bottom-left `"Work in a folder"` picker; an empty list omits it.
- `folder`: `string | null`, initially picked folder shown instead of `"Work in a folder"`.
- `apps`: `ChatApp[]` (`{ id, name, logo, description? }`), entries in `"Connect apps"`; first three marks render in the tray row.
- `connectedApps`: `string[]` (default `['gmail']`), initially connected app ids.
- `tray`: `boolean` (default `true`), controls the recessed bottom tray; when `false`, folder picker hides and app toggles move into the `+` menu.
- `foot` slot: replaces the default folder and apps row on the recessed tray layer.
- `className`: extra class string on `.ui-cc`.
- Events: `send(message, details)`, `model-change(model)`, `attach(item)`, `approval-change(mode)`, `learn-more()`, `folder-change(folder)`, `apps-change(connected)`.

## Keyboard interactions

- `Enter`: sends the message when the field has non-whitespace content.
- `Shift+Enter`: inserts a newline and expands the textarea.
- `Enter` / `Space` / `ArrowDown` on a trigger button: opens the button's menu (`+`, approval, model, folder, or apps).
- `ArrowUp` / `ArrowDown`: moves the active highlight through an open menu (`aria-activedescendant`).
- `Home` / `End`: jumps to the first or last entry in an open menu.
- `Enter` / `Space` in an open menu: picks the highlighted item or toggles checkbox items (Plan mode, apps).
- `Escape`: closes an open menu and returns focus to its opening button, or discards an active voice recording.
- `Tab`: closes any open menu and moves focus forward.

## Accessibility

- Picked modes, models, folders, connected apps, attachments, recording state, and sent messages are announced via a polite `aria-live="polite"` status region.
- `+` opens `role="menu"` (`menuitem` + `menuitemcheckbox` for Plan mode and apps when `tray` is false); approval, model, and folder open `role="listbox"` (`role="option"`, `aria-selected`); Connect apps opens `role="menu"` (`role="menuitemcheckbox"`, `aria-checked`). Triggers expose `aria-expanded` and `aria-controls`.
- Open menus track focus with `aria-activedescendant`; closed menus are removed from the DOM.
- Long folder names truncate with an ellipsis while exposing the full path in `title` and in the folder picker.
- Focus uses a 2px `#6389ea` outline; all text/control pairs meet WCAG AA ≥ 4.5:1 in light and dark modes; mobile controls enforce ≥ 44×44px touch targets.

## Motion

- Approval changes blur/fade the new icon and label into the button; `Full access` switches to red alert styling.
- Menus unfold from the corner next to their button, choose the side with more room inside the frame, and glide a soft highlight pill between rows.
- Recording keeps the writing field in place, streams dictated words from muted gray to confirmed dark ink, and swaps the right-hand controls for a scrolling audio trace, Discard, and Use recording.
- Under `prefers-reduced-motion: reduce`, all transitions, blurs, glides, and waveform animations collapse to instant updates.

## Responsive behavior

- Fills its container up to `560px` with zero horizontal overflow at `375px`, tablet, and desktop.
- Below `400px`, the approval button displays icon-only while preserving its accessible name and tooltip.
- In the footer tray, the folder label truncates first with an ellipsis so `Connect apps` and its marks always remain visible on the right.
- Mobile (`≤ 640px`) enforces ≥ 44×44px touch targets and `16px` textarea type to prevent iOS auto-zoom.

## Notes for AI

- Preserve canonical route `/margin/chat-composer`, `.ui-cc` / `.mg-cc-demo` scoped Bootstrap 6 styles (`html[data-tpl='margin']` + `.lab.b2-bs6.b2-margin` + `.lab-dark`), and `CHAT_COMPOSER_SCHEMA` in `margin-example-schemas.mjs`.
- Keep the component side-effect free and host-gated: emit events (`@send`, `@attach`, `@approval-change`, `@model-change`, `@folder-change`, `@apps-change`) instead of running network calls or live microphone capture inside docs previews.
- Preserve full keyboard navigation (`↑`/`↓`, `Home`/`End`, `Enter`/`Space`, `Esc` restoring focus to the trigger button) and `aria-activedescendant` across all five menus.
- Keep `color-scheme: light` explicitly on light previews under OS dark mode and maintain ≥ 4.5:1 WCAG AA contrast across light and dark modes.
