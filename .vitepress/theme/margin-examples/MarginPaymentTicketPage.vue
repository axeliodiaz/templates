<script setup>
import MarginExampleTabs from '../MarginExampleTabs.vue'
import PaymentTicket from '../payment-ticket/PaymentTicket.vue'
import ticketDef from '../payment-ticket/payment-ticket.json'
import { TICKET_SCHEMA } from '../margin-example-schemas.mjs'
</script>
<template>
  <MarginExampleTabs
    :definition="ticketDef"
    json-path=".vitepress/theme/payment-ticket/payment-ticket.json"
    :schema-fields="TICKET_SCHEMA"
    code-snippet='<PaymentTicket theme="margin" />'
    tabs-aria-label="Payment ticket"
  >
    <PaymentTicket theme="margin" />
  </MarginExampleTabs>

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
</template>