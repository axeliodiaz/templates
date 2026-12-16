---
pageClass: margin-scoped-guide
---
<script setup>
import OpsDashboard from '../../.vitepress/theme/OpsDashboard.vue'
import MarginDemoShell from '../../.vitepress/theme/margin-demos/MarginDemoShell.vue'
const usage = '<OpsDashboard theme="margin" />'
</script>

# Operations dashboard

Operations dashboard is a composition example: a full screen built from several Margin-adaptable modules and dashboard chrome. Fictitious data only.

<MarginDemoShell :copy="usage">
  <OpsDashboard theme="margin" />
</MarginDemoShell>

## Components used

- [Gauges](/margin/gauges)
- [Module tables](/margin/modules/tables)
- Ops dashboard shell (`OpsDashboard.vue`)

[Examples index](/margin/examples/)
