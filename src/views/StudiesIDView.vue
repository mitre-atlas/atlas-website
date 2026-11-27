<template>
  <div v-if="study != undefined">
    <h1 class="text-h4 text-sm-h3 my-5">{{ title }}</h1>

    <v-row align="start">
      <v-col cols="12" md="9">
        <AtlasMarkdown class="pl-3 ml-6" :text="descriptionWithCitations" />
      </v-col>
      <v-col cols="12" md="3">
        <DataSidebar :data-object="studyWithRelations" variant="outlined" />
        <div class="mt-4 text-md-right">
          <DownloadDataDropdown :study="study" />
        </div>
      </v-col>
    </v-row>

    <br />
    <v-divider class="pb-10" />

    <v-row align="center">
      <v-col>
        <div class="text-h5 ml-6 text-capitalize">Attack Chain</div>
      </v-col>
      <v-col cols="12" md="auto" class="d-flex flex-wrap justify-end ga-2">
        <NavigatorLayerDropdown v-if="!hide_layers_for_studies.includes(study.id)" :study="study" />
        <AttackFlowDropdown :study="study" />
      </v-col>
    </v-row>

    <v-row>
      <ProcedureTimeline :study="study" />
    </v-row>

    <RelationshipSections :object="study" />

    <PageReferences
      :references="citationRegistry.orderedReferences"
      :additional-references="citationRegistry.additionalReferences"
    />
  </div>
  <div v-else>
    <!-- Display ErrorNotFound if ID is not found -->
    <ErrorNotFoundView />
  </div>
</template>

<script setup>
import { useMain } from '@/stores/main'
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import AtlasMarkdown from '@/components/AtlasMarkdown.vue'
import ErrorNotFoundView from './ErrorNotFoundView.vue'
import PageReferences from '@/components/data-display/PageReferences.vue'
import { createCitationRegistry } from '@/assets/citations.js'
import { providePageCitations } from '@/assets/pageCitations.js'
import ProcedureTimeline from '@/components/ProcedureTimeline.vue'
import DownloadDataDropdown from '@/components/DownloadDataDropdown.vue'
import DataSidebar from '@/components/data-display/DataSidebar.vue'
import RelationshipSections from '@/components/data-display/RelationshipSections.vue'
import NavigatorLayerDropdown from '@/components/NavigatorLayerDropdown.vue'
import AttackFlowDropdown from '@/components/AttackFlowDropdown.vue'
import { useHead } from '@unhead/vue'

const mainStore = useMain()

// Collect the plural of the object type (tactics, techniques, etc) and the object ID from the URL
const route = useRoute()
const { id } = route.params

const study = computed(() => {
  return mainStore.getDataObjectById(id)
})

const studyWithRelations = computed(() => {
  if (!study.value) {
    return undefined
  }

  const relatedObjects = mainStore.getRelatedDataObjects(study.value)
  const excludedFields = new Set(['date', 'reporter', 'actor', 'target'])
  const filteredRelatedObjects = Object.fromEntries(
    Object.entries(relatedObjects).filter(([key]) => !excludedFields.has(key))
  )

  return {
    ...study.value,
    relatedObjects: filteredRelatedObjects,
  }
})

const citationRegistry = computed(() => {
  const references = study.value?.references || []
  const entries = [
    { description: study.value?.description, references },
    ...(study.value?.attack_chain || []).map((step) => ({
      description: step.description,
      references,
    })),
  ]
  for (const section of mainStore.getRelationshipSections(study.value)) {
    if (!section.showInBody || !section.showDescription) continue
    entries.push(
      ...section.rows.map((row) => ({
        description: row.relationship.description,
        references: row.references,
      }))
    )
  }
  return createCitationRegistry(entries, references)
})
providePageCitations(citationRegistry)

const resolvedDescription = computed(() => {
  const description = study.value?.description || ''
  const references = study.value?.references || []
  return citationRegistry.value.resolve(description, references)
})

const descriptionWithCitations = computed(() => resolvedDescription.value.description)

const title = computed(() => study.value.name)
useHead({
  title,
})

// Hide layer dropdowns for selected case studies until data is published
const hide_layers_for_studies = []
</script>
