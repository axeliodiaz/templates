---
pageClass: margin-scoped-guide
---
<script setup>
import ProjectDash from '../../.vitepress/theme/ProjectDash.vue'
import MarginDemoShell from '../../.vitepress/theme/margin-demos/MarginDemoShell.vue'
const usage = '<ProjectDash theme="margin" />'
</script>

# Project dashboard

Project dashboard is a composition example: a full screen built from several Margin-adaptable modules and dashboard chrome. Fictitious data only.

<MarginDemoShell :copy="usage">
  <ProjectDash theme="margin" />
</MarginDemoShell>

## Components used

- Donut status breakdown and project KPI cards (`ProjectDash.vue`)
- Project dashboard shell (`ProjectDash.vue`)

[Examples index](/margin/examples/)
