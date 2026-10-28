<template>
  <div class="technique-cell">
    <v-tooltip
      location="top"
      :open-delay="300"
      :max-width="360"
      content-class="matrix-preview-overlay"
      open-on-focus
      :open-on-click="false"
    >
      <template #activator="{ props: tooltipProps }">
        <router-link
          v-bind="tooltipProps"
          :to="props.technique.route || `/techniques/${props.technique.id}`"
        >
          <template v-if="subtechniqueCount > 0 || 'attack-reference' in props.technique"
            >{{ nameParts.prefix
            }}<span class="matrix-name-ending"
              >{{ nameParts.lastWord
              }}<span v-if="'attack-reference' in props.technique" class="attack-and">&amp;</span
              ><sub v-if="subtechniqueCount > 0" class="matrix-subtechnique-count"
                >({{ subtechniqueCount }})</sub
              ></span
            ></template
          >
          <template v-else>{{ props.technique.name }}</template>
        </router-link>
      </template>
      <div class="matrix-technique-tooltip">
        <div class="tooltip-identifiers">
          <span class="tooltip-id">{{ props.technique.id }}</span>
          <span
            v-if="fullTechnique['attack-reference']?.id"
            class="tooltip-attack-reference"
            :aria-label="`Adapted from MITRE ATT&CK ${fullTechnique['attack-reference'].id}`"
          >
            <span class="tooltip-attack-marker" aria-hidden="true">&amp;</span>
            ATT&amp;CK
            <span class="tooltip-attack-id">{{ fullTechnique['attack-reference'].id }}</span>
          </span>
        </div>
        <div class="tooltip-title">{{ fullName }}</div>
        <p v-if="descriptionPreview" class="tooltip-description">{{ descriptionPreview }}</p>
        <dl v-if="fullTechnique.maturity || platforms.length" class="tooltip-metadata">
          <div v-if="fullTechnique.maturity" class="tooltip-fact">
            <dt>Maturity</dt>
            <dd>
              <span class="tooltip-badge tooltip-maturity">{{ fullTechnique.maturity }}</span>
            </dd>
          </div>
          <div v-if="platforms.length" class="tooltip-fact">
            <dt>Platforms</dt>
            <dd class="tooltip-badges">
              <span v-for="platform in platforms" :key="platform" class="tooltip-badge">{{
                platform
              }}</span>
            </dd>
          </div>
        </dl>
      </div>
    </v-tooltip>
  </div>
</template>

<script setup>
/**
 * Adds linking to the technique boxes
 */
import { computed } from 'vue'
import { splitMatrixName } from '@/assets/matrixLayout.js'
import { useMain } from '@/stores/main'
import { getMatrixDescriptionPreview } from '@/assets/matrixTooltip.js'

const props = defineProps({
  /**
   * Object containing information about the technique to render
   * @type {Object}
   */
  technique: Object,
  subtechniqueCount: { type: Number, default: 0 },
})

const mainStore = useMain()
const fullTechnique = computed(
  () => mainStore.getDataObjectById(props.technique.id) || props.technique
)
const fullName = computed(() => {
  const technique = fullTechnique.value
  if (technique.label) return technique.label
  const parent = mainStore.getDataObjectById(technique['subtechnique-of'])
  return parent ? `${parent.name}: ${technique.name}` : technique.name || props.technique.name
})
const descriptionPreview = computed(() =>
  getMatrixDescriptionPreview(fullTechnique.value.description)
)
const platforms = computed(() =>
  (fullTechnique.value.platforms || []).filter(
    (platform) => typeof platform === 'string' && platform.trim()
  )
)

const nameParts = computed(() => splitMatrixName(props.technique.name))
</script>

<style scoped src="@/assets/matrix.css"></style>

<style scoped>
:global(.v-tooltip > .v-overlay__content.matrix-preview-overlay) {
  width: min(360px, calc(100vw - 32px));
  padding: 16px;
  background: #142d43;
  color: #f5f8fc;
  border: 1px solid #3e5a72;
  border-radius: 10px;
  box-shadow: 0 8px 24px #0d213333;
}
.matrix-technique-tooltip {
  line-height: 1.5;
  white-space: normal;
  overflow-wrap: anywhere;
}
.tooltip-id {
  color: #a9cde8;
  font-family: monospace;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
}
.tooltip-identifiers {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 12px;
}
.tooltip-attack-reference {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #dce6ef;
  font-size: 11px;
}
.tooltip-attack-marker {
  color: #ffb3b3;
  font-weight: 700;
}
.tooltip-attack-id {
  font-family: monospace;
}
.tooltip-title {
  margin-top: 5px;
  font-size: 16px;
  line-height: 1.4;
  font-weight: 600;
}
.tooltip-description {
  margin: 10px 0 0;
  color: #dce6ef;
  font-size: 13px;
  line-height: 1.6;
}
.tooltip-metadata {
  display: grid;
  gap: 9px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #3e5a72;
}
.tooltip-fact {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr);
  align-items: baseline;
  gap: 8px;
}
.tooltip-fact dt {
  color: #b4c9db;
  font-size: 11px;
  font-weight: 600;
}
.tooltip-fact dd {
  margin: 0;
}
.tooltip-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.tooltip-badge {
  display: inline-block;
  padding: 2px 7px;
  background: #263f55;
  border: 1px solid #496278;
  border-radius: 5px;
  color: #f0f5fa;
  font-size: 11px;
  line-height: 1.5;
}
.tooltip-maturity {
  background: #224c60;
  border-color: #43738a;
}
</style>
