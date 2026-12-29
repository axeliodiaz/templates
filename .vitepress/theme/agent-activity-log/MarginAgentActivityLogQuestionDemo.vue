<script setup>
import { ref } from 'vue'
import MarginAgentActivityLog from './MarginAgentActivityLog.vue'
import questionDef from './agent-activity-log-question.json'

const entries = ref(questionDef.entries.map((e) => ({ ...e })))

function onAnswer(entry, choice) {
  const idx = entries.value.findIndex((e) => e.id === entry.id)
  if (idx < 0) return
  const next = [...entries.value]
  next[idx] = {
    ...next[idx],
    answer: choice === 'approved' ? 'Approved · publish after legal signs' : 'Not now · wait for legal',
  }
  entries.value = next
}
</script>

<template>
  <MarginAgentActivityLog
    :agents="questionDef.agents"
    :task="questionDef.task"
    :title="questionDef.title"
    :entries="entries"
    @answer="onAnswer"
  />
</template>