---
pageClass: margin-scoped-guide
---
<script setup>
import ProjectWorkspace from '../../.vitepress/theme/ProjectWorkspace.vue'
import MarginDemoShell from '../../.vitepress/theme/margin-demos/MarginDemoShell.vue'
const usage = '<ProjectWorkspace scenario="launch" />'
</script>

# Project workspaces

Project workspaces is a composition example: a full screen built from several Margin-adaptable modules and dashboard chrome. Fictitious data only.

<MarginDemoShell :copy="usage">
  <ProjectWorkspace scenario="launch" />
</MarginDemoShell>

## Components used

- Tabbed workspace (Overview / List / Board), completion progress, milestones, and workload list (`ProjectWorkspace.vue`)
- Project workspace shell (`ProjectWorkspace.vue`)

[Examples index](/margin/examples/)
