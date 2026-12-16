---
pageClass: margin-scoped-guide
---
<script setup>
import DecisionTree from '../.vitepress/theme/DecisionTree.vue'
import { sampleDecisions } from '../.vitepress/theme/decision-tree.sample.ts'
import MarginStudioComponentDoc from '../.vitepress/theme/margin-studio/MarginStudioComponentDoc.vue'
const usage = '<DecisionTree :decisions="sampleDecisions" />'
</script>

# Decision tree

Margin component · `/margin/decision-tree`

<MarginStudioComponentDoc slug="decision-tree" :usage="usage">
  <DecisionTree :decisions="sampleDecisions" />
</MarginStudioComponentDoc>

[Components & Examples](/margin/examples/)
