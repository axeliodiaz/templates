---
pageClass: margin-scoped-guide
---
<script setup>
import WorkflowOps from '../../.vitepress/theme/WorkflowOps.vue'
import MarginDemoShell from '../../.vitepress/theme/margin-demos/MarginDemoShell.vue'
const usage = '<WorkflowOps theme="margin" />'
</script>

# Workflow operations

Workflow operations is a composition example: a full screen built from several Margin-adaptable modules and dashboard chrome. Fictitious data only.

<MarginDemoShell :copy="usage">
  <WorkflowOps theme="margin" />
</MarginDemoShell>

## Components used

- KPI tick progress meters (`TickProgress.vue` in `WorkflowOps.vue`)
- Workflow operations shell (`WorkflowOps.vue`)

[Examples index](/margin/examples/)
