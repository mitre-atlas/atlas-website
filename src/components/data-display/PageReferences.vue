<template>
  <section v-if="references.length" class="mt-8">
    <h2 class="text-h5 mb-3">References</h2>
    <ol class="pl-6">
      <li v-for="(reference, index) in references" :key="index" class="mb-2">
        <a v-if="reference.url" :href="reference.url" target="_blank" rel="noopener noreferrer">
          {{ getReferenceDisplayText(reference) }}
          <v-icon icon="mdi-open-in-new" size="small" />
        </a>
        <span v-else>{{ getReferenceDisplayText(reference) }}</span>
      </li>
    </ol>
  </section>
  <section v-if="additionalReferences.length" class="mt-8">
    <h2 class="text-h5 mb-3">Additional references</h2>
    <ul class="pl-6">
      <li v-for="(reference, index) in additionalReferences" :key="index" class="mb-2">
        <a v-if="reference.url" :href="reference.url" target="_blank" rel="noopener noreferrer">
          {{ getReferenceDisplayText(reference) }}
          <v-icon icon="mdi-open-in-new" size="small" />
        </a>
        <span v-else>{{ getReferenceDisplayText(reference) }}</span>
      </li>
    </ul>
  </section>
</template>

<script setup>
import { getReferenceDisplayText } from '@/assets/tools.js'

defineProps({
  references: { type: Array, default: () => [] },
  additionalReferences: { type: Array, default: () => [] },
})
</script>
