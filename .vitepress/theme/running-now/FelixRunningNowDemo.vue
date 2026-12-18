<script setup>
import { computed, ref } from 'vue'
import MarginExampleTabs from '../MarginExampleTabs.vue'
import FelixGuidePreview from '../agent-flame-graph/FelixGuidePreview.vue'
import FelixRunningNow from './FelixRunningNow.vue'
import fixture from './running-now.json'
import { RUNNING_NOW_SCHEMA } from '../margin-example-schemas.mjs'
const scenario = ref('running')
const definition = computed(() => ({ ...fixture, run: { ...fixture.run, status: scenario.value } }))
</script>

<template>
  <MarginExampleTabs :definition="definition" json-path=".vitepress/theme/running-now/running-now.json" :schema-fields="RUNNING_NOW_SCHEMA" code-snippet='<FelixRunningNow :definition="definition" @open-queue="openQueue" @status-change="onStatusChange" />' structure-id="mg-rn-structure" tabs-aria-label="Running now example">
    <FelixGuidePreview label="Relay · Background activity">
      <div class="lab" data-tpl="margin">
        <div class="mg-rn-demo">
          <label>Preview state <select v-model="scenario"><option v-for="state in ['running', 'paused', 'blocked', 'completed', 'idle']" :key="state" :value="state">{{ state }}</option></select></label>
          <FelixRunningNow :definition="definition" />
          <p>One compact live-status pill. Open it to inspect the highlighted run.</p>
        </div>
      </div>
    </FelixGuidePreview>
  </MarginExampleTabs>
</template>
