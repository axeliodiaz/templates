---
pageClass: margin-scoped-guide
---
<script setup>
import ReportsDashboard from '../../.vitepress/theme/ReportsDashboard.vue'
import MarginDemoShell from '../../.vitepress/theme/margin-demos/MarginDemoShell.vue'
const usage = '<ReportsDashboard language="margin" />'
</script>

# Reports and analytics

Reports and analytics is a composition example: a full screen built from several Margin-adaptable modules and dashboard chrome. Fictitious data only.

<MarginDemoShell :copy="usage">
  <ReportsDashboard language="margin" />
</MarginDemoShell>

## Components used

- KPI row, response-time line chart, and sortable jobs table (`ReportsDashboard.vue`)
- Reports dashboard shell (`ReportsDashboard.vue`)

[Examples index](/margin/examples/)
