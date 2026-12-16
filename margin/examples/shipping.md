---
pageClass: margin-scoped-guide
---
<script setup>
import ShippingLabel from '../../.vitepress/theme/ShippingLabel.vue'
import MarginDemoShell from '../../.vitepress/theme/margin-demos/MarginDemoShell.vue'
const usage = '<ShippingLabel language="margin" />'
</script>

# Order shipping

Order shipping is a composition example: a full screen built from several Margin-adaptable modules and dashboard chrome. Fictitious data only.

<MarginDemoShell :copy="usage">
  <ShippingLabel language="margin" />
</MarginDemoShell>

## Components used

- Order fulfillment shell (`ShippingLabel.vue`)

[Examples index](/margin/examples/)
