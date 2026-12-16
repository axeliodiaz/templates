---
pageClass: margin-scoped-guide
---
<script setup>
import WasteDashboard from '../../.vitepress/theme/WasteDashboard.vue'
import MarginDemoShell from '../../.vitepress/theme/margin-demos/MarginDemoShell.vue'
const usage = '<WasteDashboard theme="margin" />'
</script>

# Waste dashboard

Waste dashboard is a composition example: a full screen built from several Margin-adaptable modules and dashboard chrome. Fictitious data only.

<MarginDemoShell :copy="usage">
  <WasteDashboard theme="margin" />
</MarginDemoShell>

## Components used

- Dashboard shell (`WasteDashboard.vue`)
- [Patterns · KPI](/margin/patterns/kpi)

[Examples index](/margin/examples/)
