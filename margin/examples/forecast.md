---
pageClass: margin-scoped-guide
---
<script setup>
import ForecastDash from '../../.vitepress/theme/ForecastDash.vue'
import MarginDemoShell from '../../.vitepress/theme/margin-demos/MarginDemoShell.vue'
const usage = '<ForecastDash theme="margin" />'
</script>

# Forecast

Forecast is a composition example: a full screen built from several Margin-adaptable modules and dashboard chrome. Fictitious data only.

<MarginDemoShell :copy="usage">
  <ForecastDash theme="margin" />
</MarginDemoShell>

## Components used

- Tomorrow's covers forecast card, prep checklist, and confidence note (`ForecastDash.vue`)
- Forecast dashboard shell (`ForecastDash.vue`)

[Examples index](/margin/examples/)
