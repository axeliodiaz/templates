<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import PaymentTicket from '../payment-ticket/PaymentTicket.vue'
import ticketDef from '../payment-ticket/payment-ticket.json'
import { TICKET_SCHEMA } from '../margin-example-schemas.mjs'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'

const installSnippet = `import PaymentTicket from './payment-ticket/PaymentTicket.vue'
import './payment-ticket/ticket.css'

<PaymentTicket theme="margin" :data="ticket" v-model:torn="stubTorn" :act="onTicketAction" />`
</script>
<template>
  <div class="mg-ticket-doc">
    <MarginExampleTabs
      :definition="ticketDef"
      json-path=".vitepress/theme/payment-ticket/payment-ticket.json"
      :schema-fields="TICKET_SCHEMA"
      code-snippet='<PaymentTicket theme="margin" />'
      tabs-aria-label="Payment ticket"
    >
      <PaymentTicket theme="margin" />
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li>Showing a confirmed or pending payment as a perforated ticket with amount, method, reference, and decorative barcode.</li>
      <li>Letting operators copy a ticket reference, expand masked card details, run a demo scan animation, or tear off the stub in a Margin finance UI.</li>
      <li>Embedding a self-contained <code>PaymentTicket</code> with <code>theme="margin"</code> inside examples or receipts flows.</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li>Live payment capture or PCI card entry — the card row is a masked preview only.</li>
      <li>Full checkout carts with line items — use order or invoice patterns instead.</li>
      <li>Scannable production barcodes — the barcode is decorative (<code>role="img"</code> notes it is not scannable).</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <p>
      Copy <code>PaymentTicket.vue</code>, <code>ticket.model.ts</code>, <code>ticket.motion.ts</code>,
      <code>ticket.sample.ts</code>, <code>payment-ticket.json</code>, and <code>ticket.css</code> into a Vue 3 host with
      Margin tokens.
    </p>
    <PrlCopyBlock label="Install payment ticket" :code="installSnippet" />

    <h2 id="usage">Usage</h2>
    <p>
      Supply <code>data</code> matching <code>PaymentTicketData</code> or omit it for the paid sample. Optional
      <code>act(action, data)</code> handles <code>copy</code>, <code>scan</code>, <code>tear</code>, and
      <code>card-toggle</code> with <code>{ state: 'ack' | 'error', message }</code>. Use <strong>Auto-explore</strong> in the
      demo toolbar for a one-time guided sequence, or toggle <strong>Tear stub</strong> via <code>v-model:torn</code>.
    </p>
    <p>
      <code>demoState</code> can force <code>paid</code>, <code>pending</code>, <code>failed</code>, <code>empty</code>, or
      <code>invalid</code> fixtures. <code>validate()</code> surfaces model errors inline instead of rendering a broken ticket.
    </p>

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead>
        <tr><th>Prop / event</th><th>Type</th><th>Default</th><th>Description</th></tr>
      </thead>
      <tbody>
        <tr><td><code>theme</code></td><td><code>string</code></td><td>—</td><td>Adapter skin (<code>margin</code> on this page).</td></tr>
        <tr><td><code>title</code></td><td><code>string</code></td><td>—</td><td>Overrides default section label / title id text.</td></tr>
        <tr><td><code>data</code></td><td><code>PaymentTicketData | null</code></td><td>paid sample</td><td>Ticket fields (amount, reference, method, status).</td></tr>
        <tr><td><code>torn</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Stub torn state (<code>v-model:torn</code>).</td></tr>
        <tr><td><code>act</code></td><td><code>(action, data) =&gt; Promise&lt;Ack&gt;</code></td><td>local demo</td><td>Async handler for interactive actions.</td></tr>
        <tr><td><code>demoState</code></td><td><code>'paid' | 'pending' | 'failed' | 'empty' | 'invalid'</code></td><td>—</td><td>Static fixture selector for galleries.</td></tr>
        <tr><td><code>action</code> (event)</td><td><code>[TicketAction, Ack]</code></td><td>—</td><td>Emitted after each <code>act</code> result.</td></tr>
      </tbody>
    </table>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul>
      <li><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd>: moves across demo toolbar, copy control, payment method expander, barcode region focusables, and tear controls.</li>
      <li><kbd>Enter</kbd> / <kbd>Space</kbd>: activates buttons (copy, card expand, auto-explore, tear).</li>
    </ul>
    <p>No custom shortcuts beyond native button behavior. Scan animation is triggered via button/demo script, not a keyboard chord.</p>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>Root <code>section</code> uses <code>aria-label</code> from computed section label; title is referenced with <code>aria-labelledby</code>.</li>
      <li><code>aria-busy</code> on pending status; paid/failed badges are paired with visible text.</li>
      <li>Payment method row uses <code>aria-expanded</code> / <code>aria-controls</code> for the masked card drawer.</li>
      <li>Barcode is <code>role="img"</code> with an explicit non-scannable label including ticket reference.</li>
      <li>Demo toolbar is <code>role="toolbar"</code> with <code>aria-pressed</code> on toggles.</li>
      <li><code>aria-live="polite"</code> on <code>.ticket__live</code> announces copy/scan/tear outcomes.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <p>
      Shared preview entrance (<code>320ms</code>, <code>8px</code> rise,
      <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger) runs on the ticket shell via
      <code>margin-example-motion</code>. <code>ticket.motion.ts</code> adds a dedicated entrance:
      perforated top rises (<code>520ms</code>), paid badge springs or fades by theme profile, optional spark burst,
      detail rows stagger (<code>50ms</code> apart), barcode lines scale in from the bottom, and the amount
      count-ups over <code>900ms</code> with <code>cubic-bezier(0.33, 1, 0.68, 1)</code>. Tear-off and scan-line
      accents respect the Margin profile. Under <code>prefers-reduced-motion: reduce</code>, shared entrances and
      ticket scripts skip transforms and set final values immediately.
    </p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li><code>.ticket-page</code> uses the wide <code>1560px</code> docs shell; the ticket card scales within the column so the outline fits at <code>1280px</code>.</li>
      <li>Two-column ticket body stacks on narrow widths; stub tear animates vertically without horizontal page scroll at <code>375px</code>.</li>
      <li>Barcode and digit row shrink with the card; overflow is contained inside <code>.ticket</code>.</li>
    </ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Keep <code>TICKET_SCHEMA</code> and <code>payment-ticket.json</code> aligned with rendered labels and amounts.</li>
      <li>Never imply the decorative barcode performs real scanning.</li>
      <li>Preserve masked card copy, live region announcements, and <code>validate()</code> error surfacing.</li>
      <li>Use <code>theme="margin"</code> on Margin routes; respect reduced-motion in <code>ticket.motion.ts</code>.</li>
    </ul>
  </div>
</template>