<template>
  <section v-if="rows.length" class="my-8">
    <h2 class="text-h5 mb-4">Associated Entities</h2>
    <v-table class="associated-entities-table">
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Description</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in rows" :key="index">
          <td class="association-name">{{ row.name }}</td>
          <td class="association-description">
            <div v-if="row.description.trim()" v-html="markdown.render(row.description)" />
            <span v-else>—</span>
          </td>
        </tr>
      </tbody>
    </v-table>
  </section>
</template>

<script setup>
import { computed, inject } from 'vue'
import { getAssociatedEntities } from '@/assets/associatedEntities.js'
import { usePageCitations } from '@/assets/pageCitations.js'

const resolveDescriptionCitations = usePageCitations()

const props = defineProps({
  items: { type: Array, default: () => [] },
  references: { type: Array, default: () => [] },
})
const markdown = inject('markdownit')
const rows = computed(() =>
  getAssociatedEntities(props.items).map((entry) => ({
    name: entry.name,
    description: resolveDescriptionCitations(entry.description, props.references).description,
  }))
)
</script>

<style scoped>
.associated-entities-table td {
  vertical-align: top;
  padding-top: 12px !important;
  padding-bottom: 12px !important;
  overflow-wrap: anywhere;
}
.association-name {
  min-width: 160px;
  width: 25%;
}
.association-description {
  min-width: 240px;
}
.association-description :deep(p + p) {
  margin-top: 8px;
}
.association-description :deep(ul),
.association-description :deep(ol) {
  padding-left: 20px;
}
.association-description :deep(img) {
  max-width: 100%;
  height: auto;
}
</style>
