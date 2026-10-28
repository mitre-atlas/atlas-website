<template>
  <div>
    <div class="matrix-columns">
      <div class="matrix-controls-group">
        <div class="matrix-filter">
          <fieldset class="fieldset-border matrix-display-controls">
            <legend class="fieldset-legend">
              <span class="legend-with-info">
                <v-tooltip
                  :text="subtechniquesTooltip"
                  location="top"
                  content-class="matrix-filter-tooltip"
                  max-width="260"
                >
                  <template #activator="{ props }">
                    <v-icon
                      v-bind="props"
                      size="small"
                      class="legend-info-icon"
                      tabindex="0"
                      aria-label="About subtechnique controls"
                      >mdi-information-outline</v-icon
                    >
                  </template>
                </v-tooltip>
                Subtechniques
              </span>
            </legend>
            <div class="matrix-display-option">
              <span class="matrix-control-label">Layout</span>
              <v-btn-toggle
                v-model="layout"
                mandatory
                variant="flat"
                density="compact"
                class="matrix-layout-toggle matrix-visibility-toggle"
                selected-class="matrix-visibility-selected"
                aria-label="Matrix layout"
              >
                <v-btn value="side" size="small" class="text-capitalize">Side</v-btn>
                <v-btn value="flat" size="small" class="text-capitalize">Flat</v-btn>
              </v-btn-toggle>
            </div>
            <div class="matrix-display-option matrix-visibility-controls">
              <span class="matrix-control-label"
                >Visibility
                <span v-if="visibility === 'mixed'" class="matrix-mixed-label" role="status"
                  >Mixed</span
                ></span
              >
              <v-btn-toggle
                :model-value="visibilitySelection"
                :disabled="visibility === 'none'"
                variant="flat"
                density="compact"
                class="matrix-visibility-toggle"
                selected-class="matrix-visibility-selected"
                aria-label="Subtechnique visibility"
                @update:model-value="applyVisibility"
              >
                <v-btn
                  value="expand"
                  size="small"
                  class="text-capitalize"
                  aria-label="Expand all subtechniques"
                  @click="expansion.setAll(true)"
                  >Expand</v-btn
                >
                <v-btn
                  value="collapse"
                  size="small"
                  class="text-capitalize"
                  aria-label="Collapse all subtechniques"
                  @click="expansion.setAll(false)"
                  >Collapse</v-btn
                >
              </v-btn-toggle>
            </div>
          </fieldset>
        </div>
        <div class="matrix-filter">
          <Fieldset class="fieldset-border">
            <legend class="fieldset-legend">
              <span class="legend-with-info">
                <v-tooltip
                  :text="getAtlasGroupDescription('platforms')"
                  location="top"
                  content-class="matrix-filter-tooltip"
                  max-width="260"
                >
                  <template #activator="{ props }">
                    <v-icon v-bind="props" size="small" class="legend-info-icon"
                      >mdi-information-outline</v-icon
                    >
                  </template>
                </v-tooltip>
                Filter by Platforms
              </span>
            </legend>
            <div
              class="platform-chip-group"
              role="group"
              aria-label="Filter techniques by platform"
            >
              <v-tooltip
                v-for="platform in platformOptions"
                :key="platform"
                :text="getAtlasTermDescription('platforms', platform)"
                location="top"
                content-class="matrix-filter-tooltip"
                max-width="260"
              >
                <template #activator="{ props }">
                  <v-chip
                    v-bind="props"
                    :variant="isPlatformSelected(platform) ? 'flat' : 'outlined'"
                    :color="isPlatformSelected(platform) ? 'navy' : 'muted'"
                    class="platform-chip"
                    @click="togglePlatform(platform)"
                  >
                    <v-icon
                      :icon="isPlatformSelected(platform) ? 'mdi-check' : 'mdi-close'"
                      size="small"
                      start
                    />
                    {{ platform }}
                  </v-chip>
                </template>
              </v-tooltip>
            </div>
          </Fieldset>
        </div>
        <div class="matrix-filter">
          <Fieldset class="fieldset-border">
            <legend class="fieldset-legend">
              <span class="legend-with-info">
                <v-tooltip
                  :text="getAtlasGroupDescription('maturity')"
                  location="top"
                  content-class="matrix-filter-tooltip"
                  max-width="260"
                >
                  <template #activator="{ props }">
                    <v-icon v-bind="props" size="small" class="legend-info-icon"
                      >mdi-information-outline</v-icon
                    >
                  </template>
                </v-tooltip>
                Filter by Maturity
              </span>
            </legend>
            <v-tooltip
              :text="maturityLevelDescriptions[selectedCategoryIndex]"
              location="top"
              content-class="matrix-filter-tooltip"
              max-width="260"
            >
              <template #activator="{ props }">
                <v-slider
                  v-bind="props"
                  v-model="selectedCategoryIndex"
                  :max="maturityLevels.length - 1"
                  :ticks="maturityTicks"
                  show-ticks="always"
                  tick-size="3"
                  step="1"
                  class="slider-width"
                  thumb-color="mediumNavy"
                  track-color="silver"
                  track-fill-color="mediumNavy"
                />
              </template>
            </v-tooltip>
          </Fieldset>
        </div>
      </div>
    </div>
    <div class="matrix-scroll-hint text-caption mb-2">
      <v-icon aria-hidden="true" size="small">mdi-gesture-swipe-horizontal</v-icon>
      <span>Swipe horizontally to explore the matrix</span>
    </div>
    <MatrixAttackStyle
      :tactics="tactics"
      :is-expanded="expansion.isExpanded"
      :flat="layout === 'flat'"
      @toggle="expansion.toggle"
      class="matrix-scroll-container"
      role="region"
      aria-label="ATLAS threat matrix, horizontally scrollable"
      tabindex="0"
    ></MatrixAttackStyle>
    <div class="text-right mt-2">
      <span class="attack-and">&amp;</span>&nbsp;indicates a tactic or technique is adapted from
      <a href="https://attack.mitre.org/" target="_blank" rel="noreferrer">MITRE ATT&CK®</a>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useMain } from '@/stores/main'
import MatrixAttackStyle from './MatrixAttackStyle.vue'
import { createMatrixExpansion, getMatrixVisibility } from '@/assets/matrixExpansion.js'
import {
  getAtlasTermValues,
  getAtlasTermDescription,
  getAtlasGroupDescription,
} from '@/config/atlasTermCatalog'

const mainStore = useMain()

const maturityLevels = getAtlasTermValues('maturity')
const maturityTicks = Object.fromEntries(maturityLevels.map((value, index) => [index, value]))
const maturityLevelDescriptions = maturityLevels.map((value) =>
  getAtlasTermDescription('maturity', value)
)
const knownPlatforms = getAtlasTermValues('platforms')
const knownPlatformSet = new Set(knownPlatforms)
const subtechniquesTooltip =
  'Side shows children beside their parents; Flat stacks them below. Expand and Collapse apply to all techniques. Mixed means only some available techniques are expanded. Switching layouts preserves your selections.'

const selectedCategoryIndex = ref(0)
const layout = ref('side')
const expansion = createMatrixExpansion()
const selectedPlatforms = ref([])
const hasInitializedPlatforms = ref(false)

const selectedCategory = computed(() => maturityLevels[selectedCategoryIndex.value])

const matrixId = computed(() => mainStore.getFirstMatrixId)

const platformOptions = computed(() => {
  return [...knownPlatforms]
})

watch(
  platformOptions,
  (options) => {
    if (!hasInitializedPlatforms.value && options.length > 0) {
      selectedPlatforms.value = [...options]
      hasInitializedPlatforms.value = true
    }
  },
  { immediate: true }
)

const shouldShowTechniqueForPlatforms = (technique) => {
  const techniquePlatforms = (technique.platforms || []).filter((platform) =>
    knownPlatformSet.has(platform)
  )
  if (techniquePlatforms.length === 0) {
    return true
  }

  return selectedPlatforms.value.some((platform) => techniquePlatforms.includes(platform))
}

const isPlatformSelected = (platform) => selectedPlatforms.value.includes(platform)

const togglePlatform = (platform) => {
  if (isPlatformSelected(platform)) {
    if (selectedPlatforms.value.length <= 1) {
      return
    }
    selectedPlatforms.value = selectedPlatforms.value.filter((value) => value !== platform)
    return
  }

  selectedPlatforms.value = [...selectedPlatforms.value, platform].sort((a, b) =>
    a.localeCompare(b)
  )
}

const tactics = computed(() => {
  const filterByPlatforms = (tacticList) => {
    return tacticList
      .map((tactic) => {
        const techniques = tactic.techniques
          .map((technique) => {
            const subtechniques = (technique.subtechniques || []).filter(
              shouldShowTechniqueForPlatforms
            )
            return { ...technique, subtechniques }
          })
          .filter((technique) => {
            return shouldShowTechniqueForPlatforms(technique) || technique.subtechniques.length > 0
          })
        return { ...tactic, techniques }
      })
      .filter((tactic) => tactic.techniques.length > 0)
  }

  if (selectedCategory.value === 'Feasible') {
    return filterByPlatforms(mainStore.getDataObjectsByType('tactics', matrixId.value))
  } else if (selectedCategory.value === 'Demonstrated') {
    return filterByPlatforms(
      mainStore.getDataObjectsFilteredbyNestedKeyValue(
        'tactics',
        'techniques',
        'maturity',
        ['Demonstrated', 'Realized'],
        matrixId.value
      )
    )
  } else if (selectedCategory.value === 'Realized') {
    return filterByPlatforms(
      mainStore.getDataObjectsFilteredbyNestedKeyValue(
        'tactics',
        'techniques',
        'maturity',
        ['Realized'],
        matrixId.value
      )
    )
  }

  return []
})

const visibility = computed(() => getMatrixVisibility(tactics.value, expansion.isExpanded))
const visibilitySelection = computed(() =>
  ['expand', 'collapse'].includes(visibility.value) ? visibility.value : undefined
)
function applyVisibility(value) {
  if (value === 'expand' || value === 'collapse') expansion.setAll(value === 'expand')
}
</script>

<style scoped src="@/assets/matrix.css"></style>
