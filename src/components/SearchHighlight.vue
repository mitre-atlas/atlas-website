<template>
  <template v-for="(part, index) in parts" :key="index">
    <mark v-if="part.matched" class="search-match">{{ part.text }}</mark>
    <template v-else>{{ part.text }}</template>
  </template>
</template>

<script setup>
import { computed } from 'vue'
import { highlightSearchTerms } from '@/assets/atlasSearch.js'

const props = defineProps({
  text: { type: String, required: true },
  query: { type: String, default: '' },
})
const parts = computed(() => highlightSearchTerms(props.text, props.query))
</script>

<style scoped>
.search-match {
  font-weight: 700;
  color: inherit;
  background-color: rgba(var(--v-theme-primary), 0.18);
  border-radius: 2px;
}
</style>
