<template>
  <ul v-if="entries.length" class="associated-entities">
    <li v-for="(entry, index) in entries" :key="index">
      <span class="font-weight-medium">{{ entry.name }}</span>
    </li>
  </ul>
  <span v-else>—</span>
</template>

<script setup>
import { computed } from 'vue'
import { getAssociatedEntities } from '@/assets/associatedEntities.js'

const props = defineProps({
  items: { type: Array, default: () => [] },
})
const entries = computed(() => getAssociatedEntities(props.items))
</script>

<style scoped>
.associated-entities {
  list-style: none;
  margin: 0;
  padding: 0;
  overflow-wrap: anywhere;
}
.associated-entities > li + li {
  margin-top: 12px;
}
</style>
