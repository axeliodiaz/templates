---
aside: false
---

<script setup>
import QanunLog from '../.vitepress/theme/QanunLog.vue'
</script>

# Log an entry

pageClass: margin-scoped-guide const usage = '<QanunLog theme="margin" />'

<QanunLog theme="felix" />

## Anatomy

| Part | Notes |
|---|---|
| Tabs | One entry type at a time; the selected tab is marked with fill and `aria-selected` |
| Weight ruler | A range input over a tick scale; the active tick is highlighted and the value updates live |
| Unit switch | Kg or lb; the goal converts with it |
| Save | Adds the entry to today's logs and confirms with "Saved" |
| Today's logs | Type, summary, time and a delete button with an accessible name |
