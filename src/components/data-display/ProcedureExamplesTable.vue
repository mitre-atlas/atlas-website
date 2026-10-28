<template>
  <section v-if="rows.length" class="my-8">
    <h2 class="text-h5 mb-4">Procedure Examples</h2>
    <v-table class="procedure-examples-table">
      <thead>
        <tr>
          <th scope="col">ID</th>
          <th scope="col">Source Name</th>
          <th scope="col">Description</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.key">
          <td class="source-id">
            <router-link :to="row.source.route">{{ row.source.id }}</router-link>
          </td>
          <td class="source-name">
            <router-link :to="row.source.route">{{
              row.source.name || row.source.label || row.source.id
            }}</router-link>
          </td>
          <td class="procedure-description">
            <AtlasMarkdown v-if="row.description.trim()" :text="row.description" />
            <span v-else class="text-medium-emphasis">No procedure description provided</span>
          </td>
        </tr>
      </tbody>
    </v-table>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import AtlasMarkdown from '@/components/AtlasMarkdown.vue'
import { resolveDescriptionCitations } from '@/assets/tools.js'

const props = defineProps({ items: { type: Array, default: () => [] } })
const rows = computed(() =>
  props.items.map((row) => ({
    ...row,
    ...resolveDescriptionCitations(row.description, row.references),
  }))
)
</script>

<style scoped>
.procedure-examples-table td {
  vertical-align: top;
  padding-top: 12px !important;
  padding-bottom: 12px !important;
}
.source-id {
  white-space: nowrap;
}
.source-name {
  min-width: 160px;
  width: 25%;
}
.procedure-description {
  min-width: 280px;
  overflow-wrap: anywhere;
}
.procedure-description :deep(p + p) {
  margin-top: 10px;
}
.procedure-description :deep(ul),
.procedure-description :deep(ol) {
  padding-left: 20px;
}
.procedure-description :deep(img) {
  max-width: 100%;
  height: auto;
}
</style>
