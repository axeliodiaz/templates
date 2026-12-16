---
pageClass: margin-scoped-guide
---
<script setup>
import OrderView from '../../.vitepress/theme/OrderView.vue'
import MarginDemoShell from '../../.vitepress/theme/margin-demos/MarginDemoShell.vue'
const usage = '<OrderView theme="margin" />'
</script>

# Order view

Order view is a composition example: a full screen built from several Margin-adaptable modules and dashboard chrome. Fictitious data only.

<MarginDemoShell :copy="usage">
  <OrderView theme="margin" />
</MarginDemoShell>

## Components used

- Order timeline, line items, and fulfillment summary (`OrderView.vue`)
- Order detail shell (`OrderView.vue`)

[Examples index](/margin/examples/)
