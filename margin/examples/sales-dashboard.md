---
pageClass: margin-scoped-guide
---
<script setup>
import SalesDash from '../../.vitepress/theme/SalesDash.vue'
import MarginDemoShell from '../../.vitepress/theme/margin-demos/MarginDemoShell.vue'
const usage = '<SalesDash theme="margin" />'
</script>

# Sales dashboard

Sales dashboard is a composition example: a full screen built from several Margin-adaptable modules and dashboard chrome. Fictitious data only.

<MarginDemoShell :copy="usage">
  <SalesDash theme="margin" />
</MarginDemoShell>

## Components used

- [Number ticker](/margin/number-ticker)
- Sales dashboard shell (`SalesDash.vue`)

[Examples index](/margin/examples/)
