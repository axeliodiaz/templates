<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import FelixGuidePreview from '../agent-flame-graph/FelixGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import FelixChatComposerDemo from './FelixChatComposerDemo.vue'
import definition from './chat-composer.json'
import { CHAT_COMPOSER_SCHEMA } from '../margin-example-schemas.mjs'
import '../felix-chat-composer.css'

const installSnippet = `import FelixChatComposer from './chat-composer/FelixChatComposer.vue'
import definition from './chat-composer/chat-composer.json'
import './felix-chat-composer.css'

<FelixChatComposer
  :definition="definition"
  :tray="true"
  @send="(message, details) => submitPrompt(message, details)"
/>`

const usageSnippet = `<FelixChatComposer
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
/>`

const apiRows = [
  ['placeholder', 'string', '"Start by typing..."', 'Placeholder text shown inside the auto-expanding message field.'],
  ['models', 'ChatModel[]', 'definition.models', 'Entries for the model picker (id, name, logo, optional description); the first model is selected initially.'],
  ['dictation', 'string', 'definition.dictation', 'Synthetic transcript streamed word by word from gray to dark while recording; replace with live speech-to-text in production.'],
  ['approval', "'ask' | 'auto' | 'full'", "'ask'", 'Starting approval mode: Request approval (ask), Approve for me (auto), or Full access (full, styled in red alert tone).'],
  ['folders', 'string[]', 'definition.folders', 'Workspace directories in the bottom-left "Work in a folder" listbox; an empty list omits the folder picker.'],
  ['folder', 'string | null', 'null', 'Initially selected folder; the tray button displays its name instead of "Work in a folder".'],
  ['apps', 'ChatApp[]', 'definition.apps', 'Entries in the "Connect apps" menu (Gmail, Slack, ClickUp); the first three render their marks in the tray row.'],
  ['connectedApps', 'string[]', "['gmail']", 'Ids of apps initially connected; toggled with checkbox menu items.'],
  ['tray', 'boolean', 'true', 'Shows the recessed bottom gray layer with folder and app pickers. Turn off once a chat starts to hide the folder row and move app toggles into the + menu.'],
  ['foot (slot)', 'slot', '—', 'Custom footer content rendered inside the bottom recessed tray in place of the default folder and apps pickers.'],
  ['className', 'string', "''", 'Additional classes appended to the .ui-cc root element.'],
  ['send (event)', '(message: string, details)', '—', 'Emitted on Send button press or Enter with the trimmed message and { model, modelName, approval, folder, connectedApps, planMode, attachments }.'],
  ['model-change (event)', '(model: ChatModel)', '—', 'Emitted when a model is picked in the model listbox.'],
  ['attach (event)', '(item: string)', '—', 'Emitted with the picked + menu item id (files, claude, folder, goal, plan, skill, draw, documents, or pdf).'],
  ['approval-change (event)', "(mode: 'ask' | 'auto' | 'full')", '—', 'Emitted when an approval mode is picked.'],
  ['learn-more (event)', '()', '—', 'Emitted when "Learn more" is activated inside the approval listbox.'],
  ['folder-change (event)', '(folder: string | null)', '—', 'Emitted when a folder is picked, or null when the active folder is picked again to clear it.'],
  ['apps-change (event)', '(connected: string[])', '—', 'Emitted whenever an app is connected or disconnected, with all currently connected app ids.'],
]
</script>

<template>
  <div class="mg-cc-doc">
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs
      :definition="definition"
      json-path=".vitepress/theme/chat-composer/chat-composer.json"
      :schema-fields="CHAT_COMPOSER_SCHEMA"
      :code-snippet="usageSnippet"
      structure-id="mg-cc-structure"
      tabs-aria-label="Chat composer"
    >
      <FelixGuidePreview label="Margin · Agent prompt composer with approvals, voice & tray">
        <FelixChatComposerDemo />
      </FelixGuidePreview>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>The main input of an AI assistant or coding agent that acts on connected tools, workspace folders, and selectable models.</li>
      <li>Flows where the user needs clear, switchable permission guardrails (such as <code>Request approval</code> vs <code>Full access</code>) before starting a run.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>Plain chat between people — a simple text field with a send button is lighter and avoids unnecessary chrome.</li>
      <li>Very narrow panels below ~280px, where toolbar buttons and tray labels lose clarity.</li>
    </ul>

    <h2 id="anatomy">Anatomy</h2>
    <ol>
      <li><strong>Writing surface</strong> — auto-expanding textarea; clicking anywhere on the card focuses the field. While recording, the heard transcript appears in the same field in gray and darkens as words confirm.</li>
      <li><strong>Main toolbar</strong> — left side holds the <code>+</code> menu (Add, folder, goal, plan, skill, draw, plugins) and approval mode selector (turning red in <code>Full access</code>); right side holds the model picker, voice input, and circular Send button.</li>
      <li><strong>Recording controls</strong> — during voice input the model, microphone, and Send controls swap for a scrolling audio trace, Discard, and Use recording, while the rest of the toolbar stays in place.</li>
      <li><strong>Recessed footer tray (optional)</strong> — sits on a muted layer beneath the white card with the left-aligned folder picker (<code>Work in a folder</code>) and right-aligned <code>Connect apps</code> trigger with the first three app marks.</li>
      <li><strong>Floating menus &amp; live region</strong> — accessible menus and listboxes positioned within the visible frame with a gliding row highlight, paired with a polite <code>aria-live="polite"</code> announcement region.</li>
    </ol>

    <h2 id="installation">Installation</h2>
    <p>Copy the component, JSON fixture, and scoped stylesheet into a Vue 3 project. Mount inside the Félix token surface (<code>html.felix</code>, with <code>html.felix.felix-dark</code> for dark mode).</p>
    <PrlCopyBlock label="Install Chat composer" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>Bind <code>models</code>, <code>approval</code>, <code>folders</code>, and <code>apps</code> to configure the composer, toggle <code>tray</code> off once a thread is active to move app toggles into the <code>+</code> menu, and handle <code>@send</code> to submit the composed prompt with its active execution context.</p>
    <PrlCopyBlock label="Usage" :code="usageSnippet" />

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead>
        <tr>
          <th>Prop / Event</th>
          <th>Type</th>
          <th>Default</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="[name, type, def, desc] in apiRows" :key="name">
          <td><code>{{ name }}</code></td>
          <td><code>{{ type }}</code></td>
          <td><code>{{ def }}</code></td>
          <td>{{ desc }}</td>
        </tr>
      </tbody>
    </table>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul>
      <li><kbd>Enter</kbd>: sends the message when the prompt field has non-whitespace text.</li>
      <li><kbd>Shift+Enter</kbd>: inserts a newline without sending and auto-expands the textarea.</li>
      <li><kbd>Enter</kbd>, <kbd>Space</kbd>, or <kbd>↓</kbd> on a toolbar or tray button: opens that button's menu (<code>+</code>, approval, model, folder, or apps).</li>
      <li><kbd>↑</kbd> / <kbd>↓</kbd>: moves the active highlight through an open menu, updating <code>aria-activedescendant</code>.</li>
      <li><kbd>Home</kbd> / <kbd>End</kbd>: jumps to the first or last entry in an open menu.</li>
      <li><kbd>Enter</kbd> or <kbd>Space</kbd> inside an open menu: picks the highlighted option (or toggles the checkbox for Plan mode and connected apps).</li>
      <li><kbd>Esc</kbd>: closes an open menu and returns focus to the button that opened it, or discards an active voice recording and returns focus to the microphone button.</li>
      <li><kbd>Tab</kbd>: closes any open menu and moves focus forward in natural document order.</li>
    </ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Picked approval modes, models, folders, connected apps, attachments, dictation status, and sent messages are announced through a polite <code>aria-live="polite"</code> status region.</li>
      <li>The <code>+</code> button opens a <code>role="menu"</code> (<code>menuitem</code> actions plus <code>menuitemcheckbox</code> for Plan mode and apps when <code>tray</code> is false); approval, model, and folder open <code>role="listbox"</code> with <code>role="option"</code> and <code>aria-selected</code>; Connect apps opens <code>role="menu"</code> with <code>role="menuitemcheckbox"</code> and <code>aria-checked</code>. Every trigger reports <code>aria-expanded</code> and <code>aria-controls</code>.</li>
      <li>Open menus track the active row with <code>aria-activedescendant</code> so screen readers follow keyboard highlights, and closed menus leave the DOM cleanly.</li>
      <li>Long folder names truncate with an ellipsis while exposing the complete path in both the button's <code>title</code> tooltip and the folder listbox.</li>
      <li>All foreground/background pairs meet WCAG AA (≥ 4.5:1) in light and dark modes (including <code>Full access</code> red alerts and pending dictation text under OS <code>prefers-color-scheme: dark</code>), focus rings use a 2px <code>#6389ea</code> outline, and mobile touch targets enforce ≥ 44×44px.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <p>Switching approval modes blurs and fades the new icon and label into the button, shifting cleanly to a red alert treatment when <code>Full access</code> is selected. Menus unfold from the edge next to their trigger button and open toward whichever side has more room inside the visible frame; the plus menu spans the composer and scrolls when its entries exceed the frame. A soft highlight pill glides smoothly between rows as pointer or keyboard focus moves. During recording, a dotted audio trace scrolls beside Discard and Use recording while newly heard words appear in muted gray and darken once confirmed. Under <code>prefers-reduced-motion: reduce</code>, every transition, blur, glide, and waveform scroll collapses to instant state changes.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li>Fills its container cleanly up to <code>560px</code> wide with zero horizontal overflow at mobile (<code>375px</code>), tablet, and desktop viewports.</li>
      <li>Below <code>400px</code>, the approval mode button collapses to icon-only while preserving its full accessible name and tooltip so toolbar controls never crowd or clip.</li>
      <li>In the recessed footer tray, the folder name truncates first with an ellipsis so <code>Connect apps</code> and its three app marks always remain visible on the right.</li>
      <li>On mobile (<code>≤ 640px</code>), all standalone buttons and menu rows enforce ≥ 44×44px touch targets and the prompt textarea uses <code>16px</code> font size to avoid automatic iOS zoom on focus.</li>
      <li>Light and dark themes use scoped CSS custom properties with explicit <code>color-scheme: light</code> isolation on light previews even when the OS prefers dark mode.</li>
    </ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Preserve the canonical <code>/felix/chat-composer</code> route, the <code>.ui-cc</code> / <code>.mg-cc-demo</code> scoped CSS surface on Bootstrap 6 (<code>html.felix</code> + <code>html.felix.felix-dark</code>), and the <code>CHAT_COMPOSER_SCHEMA</code> contract in <code>margin-example-schemas.mjs</code>.</li>
      <li>Keep the component host-gated and side-effect free: emit <code>@send</code>, <code>@attach</code>, <code>@approval-change</code>, <code>@model-change</code>, <code>@folder-change</code>, and <code>@apps-change</code> rather than calling network APIs or speech recognition directly in documentation previews.</li>
      <li>Preserve keyboard menu navigation (<code>↑</code>/<code>↓</code>, <code>Home</code>/<code>End</code>, <code>Enter</code>/<code>Space</code>, <code>Esc</code> returning focus to the opening button) and <code>aria-activedescendant</code> wiring across all five menus.</li>
      <li>Maintain explicit <code>color-scheme: light</code> on light previews, WCAG AA contrast ≥ 4.5:1 across light and dark tokens (including red <code>Full access</code> and dictation words), ≥ 44×44px mobile touch targets, and instant transitions under <code>prefers-reduced-motion: reduce</code>.</li>
    </ul>
  </div>
</template>
