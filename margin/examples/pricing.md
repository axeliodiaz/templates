---
pageClass: margin-scoped-guide
---
<script setup>
import PricingPage from '../../.vitepress/theme/PricingPage.vue'
import MarginDemoShell from '../../.vitepress/theme/margin-demos/MarginDemoShell.vue'
const usage = '<PricingPage language="margin" />'
</script>

# Pricing

Pricing is a composition example: a full screen built from several Margin-adaptable modules and dashboard chrome. Fictitious data only.

<MarginDemoShell :copy="usage">
  <PricingPage language="margin" />
</MarginDemoShell>

## Components used

- Billing period pill toggle and plan comparison tables (`PricingPage.vue`)
- Pricing page shell (`PricingPage.vue`)

[Examples index](/margin/examples/)
