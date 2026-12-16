---
pageClass: margin-scoped-guide
---
<script setup>
import ShadcnBlocks from '../../.vitepress/theme/ShadcnBlocks.vue'
import MarginDemoShell from '../../.vitepress/theme/margin-demos/MarginDemoShell.vue'
const usage = '<ShadcnBlocks theme="margin" />'
</script>

# Dashboard blocks

Dashboard blocks is a composition example: a full screen built from several Margin-adaptable modules and dashboard chrome. Fictitious data only.

<MarginDemoShell :copy="usage">
  <ShadcnBlocks theme="margin" />
</MarginDemoShell>

## Components used

- Shadcn-style analytics blocks (weekly members, channel bars, funnel, MRR donut) (`ShadcnBlocks.vue`)
- Shadcn block grid (`ShadcnBlocks.vue`)

[Examples index](/margin/examples/)
