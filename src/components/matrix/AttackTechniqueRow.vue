<template>
  <tr class="technique-row" :class="{ 'flat-parent-row': flat }">
    <td :colspan="!flat && !showSubtechniques ? 2 : undefined">
      <MatrixTechniqueCard
        :technique="technique"
        :expanded="expanded"
        :flat="flat"
        @toggle="$emit('toggle')"
      />
    </td>
    <td v-if="!flat && showSubtechniques" class="side-subtechniques">
      <div class="matrix-subtechnique-stack">
        <div
          v-for="subtechnique in technique.subtechniques"
          :key="subtechnique.id"
          class="matrix-subtechnique"
        >
          <AttackTechniqueCell :technique="subtechnique" />
        </div>
      </div>
    </td>
  </tr>
  <tr v-if="flat && showSubtechniques" class="flat-subtechnique-row">
    <td>
      <div class="flat-subtechnique-cell matrix-subtechnique-stack">
        <div
          v-for="subtechnique in technique.subtechniques"
          :key="subtechnique.id"
          class="matrix-subtechnique"
        >
          <AttackTechniqueCell :technique="subtechnique" />
        </div>
      </div>
    </td>
  </tr>
</template>

<script setup>
import { computed } from 'vue'
import AttackTechniqueCell from './AttackTechniqueCell.vue'
import MatrixTechniqueCard from './MatrixTechniqueCard.vue'

const props = defineProps({
  technique: { type: Object, required: true },
  flat: Boolean,
  expanded: Boolean,
})
defineEmits(['toggle'])
const showSubtechniques = computed(
  () => props.expanded && Boolean(props.technique.subtechniques?.length)
)
</script>

<style scoped src="@/assets/matrix.css"></style>
