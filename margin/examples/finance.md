---
pageClass: margin-scoped-guide
---
<script setup>
import FinanceDashboard from '../../.vitepress/theme/FinanceDashboard.vue'
import MarginDemoShell from '../../.vitepress/theme/margin-demos/MarginDemoShell.vue'
const usage = '<FinanceDashboard language="margin" />'
</script>

# Finance overview

Finance overview is a composition example: a full screen built from several Margin-adaptable modules and dashboard chrome. Fictitious data only.

<MarginDemoShell :copy="usage">
  <FinanceDashboard language="margin" />
</MarginDemoShell>

## Components used

- KPI summary cards, weekly income/expense SVG chart, and budget `<progress>` rows (`FinanceDashboard.vue`)
- Finance dashboard shell (`FinanceDashboard.vue`)

[Examples index](/margin/examples/)
