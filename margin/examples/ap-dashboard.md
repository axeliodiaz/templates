---
pageClass: margin-scoped-guide
---
<script setup>
import ClearbillDash from '../../.vitepress/theme/ClearbillDash.vue'
import MarginDemoShell from '../../.vitepress/theme/margin-demos/MarginDemoShell.vue'
const usage = '<ClearbillDash theme="margin" />'
</script>

# Accounts payable dashboard

Accounts payable dashboard is a composition example: a full screen built from several Margin-adaptable modules and dashboard chrome. Fictitious data only.

<MarginDemoShell :copy="usage">
  <ClearbillDash theme="margin" />
</MarginDemoShell>

## Components used

- First-pass acceptance strip, exception action list, and channel breakdown (`ClearbillDash.vue`)
- AP dashboard shell (`ClearbillDash.vue`)

[Examples index](/margin/examples/)
