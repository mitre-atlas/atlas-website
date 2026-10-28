<!-- Translated from https://github.com/mitre-attack/attack-website/blob/master/attack-theme/templates/macros/matrix.html#L155-L226 -->
<template>
  <div>
    <table class="matrix" :class="flat ? 'flat' : 'side'">
      <thead>
        <tr>
          <td v-for="(tactic, i) in displayedTactics" :key="tactic.id || i" class="tactic name">
            <router-link :to="tactic.route || `/tactics/${tactic.id}`">
              <template v-if="'attack-reference' in tactic"
                >{{ splitMatrixName(tactic.name).prefix
                }}<span class="matrix-name-ending"
                  >{{ splitMatrixName(tactic.name).lastWord
                  }}<span class="attack-and">&amp;</span></span
                ></template
              >
              <template v-else>{{ tactic.name }}</template>
            </router-link>
          </td>
        </tr>
        <tr>
          <td v-for="(tactic, i) in displayedTactics" :key="tactic.id || i" class="tactic count">
            {{
              tactic.techniques.length +
              ' ' +
              (tactic.techniques.length == 1 ? 'technique' : 'techniques')
            }}
          </td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td v-for="(tactic, i) in displayedTactics" :key="tactic.id || i" class="tactic">
            <table class="techniques-table">
              <tbody v-for="(technique, j) in tactic.techniques" :key="technique.id || j">
                <attack-technique-row
                  :technique="technique"
                  :expanded="isExpanded(tactic.id, technique.id)"
                  :flat="flat"
                  @toggle="$emit('toggle', tactic.id, technique.id)"
                />
              </tbody>
            </table>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
/**
 * Attack style matrix that contains the ATLAS data. This matrix appears on the home page and the matrices page.
 */
import AttackTechniqueRow from '@/components/matrix/AttackTechniqueRow.vue'
import { computed } from 'vue'
import { getFlatMatrixTechniques, splitMatrixName } from '@/assets/matrixLayout.js'

const props = defineProps({
  /**
   * List of tactics to create columns for the matrix
   * @type {Object}
   */
  tactics: { type: Array, default: () => [] },
  flat: Boolean,
  isExpanded: { type: Function, default: () => false },
})
defineEmits(['toggle'])

const displayedTactics = computed(() =>
  props.tactics.map((tactic) => {
    const techniques = props.flat ? getFlatMatrixTechniques(tactic.techniques) : tactic.techniques
    return {
      ...tactic,
      techniques,
    }
  })
)
</script>

<style scoped src="@/assets/matrix.css"></style>
