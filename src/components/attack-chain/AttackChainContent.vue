<template>
  <section class="attack-chain" :aria-label="`Attack chain for ${study.name || study.id}`">
    <div class="chain-toolbar">
      <v-btn-toggle
        v-model="view"
        mandatory
        density="compact"
        variant="outlined"
        aria-label="Attack chain view"
      >
        <v-btn value="graph" :disabled="!graph.valid" prepend-icon="mdi-graph-outline">Graph</v-btn>
        <v-btn value="list" prepend-icon="mdi-format-list-bulleted">List</v-btn>
      </v-btn-toggle>
      <v-btn-toggle
        v-if="view === 'graph'"
        v-model="direction"
        mandatory
        density="compact"
        variant="outlined"
        aria-label="Graph direction"
      >
        <v-btn value="TB" prepend-icon="mdi-arrow-down">Top to bottom</v-btn>
        <v-btn value="LR" prepend-icon="mdi-arrow-right">Left to right</v-btn>
      </v-btn-toggle>
      <v-checkbox
        v-if="view === 'graph' && direction === 'LR'"
        v-model="wrap"
        label="Wrap to width"
        hide-details
        density="compact"
        class="wrap-control"
      />
      <v-btn
        v-if="!fullscreen"
        ref="fullscreenButton"
        prepend-icon="mdi-fullscreen"
        variant="text"
        size="small"
        @click="$emit('fullscreen')"
        >Fullscreen</v-btn
      >
    </div>
    <p v-if="!graph.nodes.length" class="pa-4">No attack chain steps are available.</p>
    <p v-else-if="!graph.valid" role="status" class="chain-notice">
      {{ graph.issues.join(' ') }} Showing the recorded steps in list view.
    </p>
    <template v-else>
      <p class="chain-legend">
        Arrows show recorded “leads to” relationships. Branches do not necessarily indicate
        simultaneous events.
      </p>
      <div v-if="view === 'graph'" class="graph-view">
        <section
          v-for="(component, index) in graph.components"
          :key="component.id"
          class="component-group"
        >
          <h3 v-if="graph.components.length > 1" class="component-heading">
            Connected group {{ index + 1 }} <span>{{ component.nodes.length }} steps</span>
          </h3>
          <AttackChainGraph
            :component="component"
            :direction="direction"
            :compact="compact && !fullscreen"
            :wrap="wrap"
            :references="study.references || []"
            :flow-id="`${instanceId}-graph-${index}`"
            :label="`Connected group ${index + 1}`"
          />
        </section>
      </div>
    </template>
    <div class="chain-list" :class="{ 'chain-list--print-only': view === 'graph' && graph.valid }">
      <div
        v-for="(step, index) in graph.nodes"
        :id="`${instanceId}-list-${index}`"
        :key="index"
        class="list-step"
      >
        <AttackChainStep :step="step" :references="study.references || []" />
        <p v-if="Array.isArray(step.leadsTo)" class="step-connections">
          <template v-if="step.leadsTo.length"
            >Leads to:
            <template v-for="(target, targetIndex) in step.leadsTo" :key="targetIndex">
              <span v-if="targetIndex">, </span>
              <a v-if="stepIndex(target) >= 0" :href="`#${instanceId}-list-${stepIndex(target)}`">{{
                target
              }}</a>
              <span v-else>{{ target }} (unavailable)</span>
            </template>
          </template>
          <template v-else>No outgoing connections.</template>
        </p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, getCurrentInstance, ref, watch } from 'vue'
import { buildAttackGraph } from '@/assets/attackChainGraph'
import AttackChainStep from './AttackChainStep.vue'
import AttackChainGraph from './AttackChainGraph.vue'

const props = defineProps({
  study: { type: Object, required: true },
  compact: Boolean,
  fullscreen: Boolean,
})
defineEmits(['fullscreen'])
const fullscreenButton = ref(null)
defineExpose({ focusFullscreenButton: () => fullscreenButton.value?.$el.focus() })
const instanceId = `attack-chain-${getCurrentInstance().uid}`
const graph = computed(() => buildAttackGraph(props.study.attack_chain || []))
const view = defineModel('view', { default: 'graph' })
const direction = defineModel('direction', { default: 'TB' })
const wrap = defineModel('wrap', { default: true })
watch(
  graph,
  (value) => {
    if (!value.valid) view.value = 'list'
  },
  { immediate: true }
)
function stepIndex(id) {
  return graph.value.nodes.findIndex((node) => node.id === id)
}
</script>

<style scoped>
.attack-chain {
  width: 100%;
  min-width: 0;
  padding: 16px 12px;
}
.chain-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.wrap-control {
  flex: 0 0 auto;
}
.chain-legend,
.chain-notice {
  font-size: 13px;
  color: rgb(var(--v-theme-muted));
  margin: 12px 0;
}
.component-group {
  border: 1px solid #d8e0e8;
  border-radius: 9px;
  margin-bottom: 20px;
}
.component-heading {
  padding: 12px 16px;
  font-size: 15px;
}
.component-heading span {
  font-size: 12px;
  font-weight: 400;
  margin-left: 10px;
}
.chain-list {
  display: grid;
  gap: 20px;
}
.chain-list--print-only {
  display: none;
}
.list-step {
  scroll-margin-top: 100px;
}
.step-connections {
  padding: 8px 18px;
  font-size: 13px;
}
@media (max-width: 600px) {
  .attack-chain {
    padding: 12px 0;
  }
  .chain-toolbar {
    gap: 8px;
  }
}
@media print {
  .chain-toolbar,
  .graph-view,
  .chain-legend {
    display: none;
  }
  .chain-list--print-only {
    display: grid;
  }
  .list-step {
    break-inside: avoid;
  }
}
</style>
