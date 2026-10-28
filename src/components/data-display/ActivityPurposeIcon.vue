<template>
  <v-tooltip :text="purpose" location="top">
    <template #activator="{ props }">
      <span
        v-bind="props"
        class="activity-purpose-icon"
        tabindex="0"
        role="img"
        :aria-label="purpose"
      >
        <v-icon :icon="appearance.icon" :color="appearance.color" size="small" aria-hidden="true" />
      </span>
    </template>
  </v-tooltip>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ purpose: { type: String, required: true } })
const appearances = {
  'Adversarial Operation': { icon: 'mdi-sword-cross', color: '#B71C1C' },
  'Security Evaluation': { icon: 'mdi-shield-search', color: '#1565C0' },
  'Unintended Consequence': { icon: 'mdi-alert-outline', color: '#8D5A00' },
}
const appearance = computed(
  () =>
    appearances[props.purpose] || {
      icon: 'mdi-help-circle-outline',
      color: '#555555',
    }
)
</script>

<style scoped>
.activity-purpose-icon {
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
}

.activity-purpose-icon:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
  border-radius: 2px;
}
</style>
