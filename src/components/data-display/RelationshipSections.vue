<template>
  <section v-for="section in sections" :key="section.key" class="my-8">
    <h2 class="text-h5 mb-4">{{ section.title }}</h2>
    <v-table class="relationship-table">
      <thead>
        <tr>
          <th scope="col">ID</th>
          <th scope="col">Name</th>
          <th v-if="section.showSoftwareType" scope="col">Type</th>
          <th v-if="section.showPurpose" scope="col">
            <span>
              Activity Purpose
              <v-tooltip
                :text="getAtlasGroupDescription('activity-purpose')"
                location="top"
                max-width="260"
              >
                <template #activator="{ props }">
                  <v-icon
                    v-bind="props"
                    icon="mdi-information-outline"
                    size="small"
                    class="ml-1"
                    tabindex="0"
                    aria-label="About Activity Purpose"
                  />
                </template>
              </v-tooltip>
            </span>
          </th>
          <th v-if="section.showDescription" scope="col">Description</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in section.rows" :key="index">
          <td>
            <router-link :to="row.object.route">{{ row.object.id }}</router-link>
          </td>
          <td>
            <router-link :to="row.object.route">{{
              row.object.label || row.object.name
            }}</router-link>
          </td>
          <td v-if="section.showSoftwareType">{{ row.object['software-type'] }}</td>
          <td v-if="section.showPurpose">
            <span v-if="row.relationship['activity-purpose']">
              <ActivityPurposeIcon :purpose="row.relationship['activity-purpose']" class="mr-2" />
              {{ row.relationship['activity-purpose'] }}
            </span>
          </td>
          <td v-if="section.showDescription">
            <AtlasMarkdown :text="row.description" />
          </td>
        </tr>
      </tbody>
    </v-table>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import AtlasMarkdown from '@/components/AtlasMarkdown.vue'
import { useMain } from '@/stores/main'
import { usePageCitations } from '@/assets/pageCitations.js'
import { getAtlasGroupDescription } from '@/config/atlasTermCatalog'
import ActivityPurposeIcon from './ActivityPurposeIcon.vue'

const props = defineProps(['object'])
const resolveDescriptionCitations = usePageCitations()
const mainStore = useMain()
const sections = computed(() =>
  mainStore
    .getRelationshipSections(props.object)
    .filter((section) => section.showInBody)
    .map((section) => ({
      ...section,
      rows: section.rows.map((row) => ({
        ...row,
        ...resolveDescriptionCitations(row.relationship.description, row.references),
      })),
    }))
)
</script>

<style scoped>
.relationship-table td {
  vertical-align: top;
  padding-top: 12px !important;
  padding-bottom: 12px !important;
  min-width: 120px;
}
</style>
