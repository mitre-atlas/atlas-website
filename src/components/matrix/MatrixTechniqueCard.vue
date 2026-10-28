<template>
  <div
    class="matrix-technique-card"
    :class="[
      { 'is-expanded': hasSubtechniques && expanded },
      flat ? 'matrix-technique-card--flat' : 'matrix-technique-card--side',
    ]"
  >
    <AttackTechniqueCell
      v-if="!flat"
      :technique="technique"
      :subtechnique-count="subtechniqueCount"
    />
    <button
      v-if="hasSubtechniques"
      type="button"
      class="matrix-expand-button"
      :aria-label="`${expanded ? 'Collapse' : 'Expand'} ${subtechniqueCount} ${subtechniqueCount === 1 ? 'subtechnique' : 'subtechniques'} for ${technique.name}`"
      :aria-expanded="expanded"
      @click="$emit('toggle')"
    >
      <span class="matrix-expand-handle" aria-hidden="true">||</span>
    </button>
    <AttackTechniqueCell
      v-if="flat"
      :technique="technique"
      :subtechnique-count="subtechniqueCount"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import AttackTechniqueCell from './AttackTechniqueCell.vue'

const props = defineProps({
  technique: { type: Object, required: true },
  expanded: Boolean,
  flat: Boolean,
})
defineEmits(['toggle'])
const subtechniqueCount = computed(() => props.technique.subtechniques?.length || 0)
const hasSubtechniques = computed(() => subtechniqueCount.value > 0)
</script>

<style scoped src="@/assets/matrix.css"></style>
