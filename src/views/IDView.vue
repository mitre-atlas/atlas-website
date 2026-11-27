<template>
  <div v-if="dataObject != undefined">
    <PageSectionTitle :pageTitle="title" />

    <v-row>
      <v-col :cols="mdAndUp ? 9 : 12">
        <TechniqueSubtechniques
          :subtechniques="subtechniquesList"
          :other-subtechniques="otherSubtechniquesList"
          :current-technique="dataObject"
        />
        <v-list-item>
          <AtlasMarkdown :text="descriptionWithCitations" />
        </v-list-item>
      </v-col>

      <v-col :cols="mdAndUp ? 3 : 12">
        <DataSidebar :data-object="dataObjectWithRelations" variant="outlined" />
      </v-col>
    </v-row>
    <AssociatedEntitiesTable
      v-if="dataObject['object-type'] === 'entity'"
      :items="dataObject['associated-entities'] || []"
      :references="dataObject.references || []"
    />
    <ProcedureExamplesTable
      v-if="dataObject['object-type'] === 'technique'"
      :items="procedureExamples"
      :parent-technique="subtechniquesList.length ? dataObject : undefined"
    />
    <RelationshipSections v-else :object="dataObject" />
    <div v-for="(entry, entryIndex) in displayObjects" :key="entryIndex">
      <DataSection
        v-for="(relatedObjs, objectType) in entry"
        :key="objectType"
        :itemType="objectType"
        :items="relatedObjs"
        :parentObject="dataObject"
      />
    </div>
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
import DataSection from '@/components/data-display/DataSection.vue'
import RelationshipSections from '@/components/data-display/RelationshipSections.vue'
import ProcedureExamplesTable from '@/components/data-display/ProcedureExamplesTable.vue'
import AssociatedEntitiesTable from '@/components/data-display/AssociatedEntitiesTable.vue'
import { aggregateProcedureExamples } from '@/assets/procedureExamples.js'
import DataSidebar from '@/components/data-display/DataSidebar.vue'
import TechniqueSubtechniques from '@/components/data-display/TechniqueSubtechniques.vue'

import PageSectionTitle from '@//components/PageSectionTitle.vue'
import ErrorNotFoundView from './ErrorNotFoundView.vue'
import { stringToSingular } from '@/assets/dataHelpers.js'
import PageReferences from '@/components/data-display/PageReferences.vue'
import { createCitationRegistry } from '@/assets/citations.js'
import { providePageCitations } from '@/assets/pageCitations.js'
import { getAssociatedEntities } from '@/assets/associatedEntities.js'
import { prepareTableDescription } from '@/assets/tableDescriptions.js'
import { useDisplay } from 'vuetify'

// mobile boolean for contitional rendering
const { mdAndUp } = useDisplay()

const mainStore = useMain()

// Collect the plural of the object type (tactics, techniques, etc) and the object ID from the URL
const route = useRoute()
const { id, objectTypePlural } = route.params

// Get the data for this element
const dataObject = computed(() => {
  const obj = mainStore.getDataObjectById(id)

  // Don't set object if the URL's object type is wrong -- should show 404
  if (!obj || obj['object-type'] !== stringToSingular(objectTypePlural)) return undefined

  return mainStore.getDataObjectById(id)
})

const dataObjectWithRelations = computed(() => {
  if (!dataObject.value) {
    return undefined
  }

  if (dataObject.value['object-type'] === 'case-study') {
    return dataObject.value
  }

  return {
    ...dataObject.value,
    relatedObjects: mainStore.getRelatedDataObjects(dataObject.value),
  }
})

const relatedObjects = computed(() => {
  const relatedObjectsArrays = {}
  const source = dataObjectWithRelations.value?.relatedObjects || {}
  Object.keys(source).forEach((key) => {
    if (Array.isArray(source[key]) && typeof source[key][0] !== 'string') {
      relatedObjectsArrays[key] = source[key]
    }
  })
  return relatedObjectsArrays
})

const subtechniquesList = computed(() => {
  return relatedObjects.value.subtechniques || []
})

const otherSubtechniquesList = computed(() => {
  return relatedObjects.value['other subtechniques'] || []
})

const resolvedDescription = computed(() => {
  const description = dataObject.value?.description || ''
  const references = dataObject.value?.references || []
  return citationRegistry.value.resolve(description, references)
})

const descriptionWithCitations = computed(() => resolvedDescription.value.description)

const mappedMitigations = computed(() => {
  if (!relatedObjects.value?.mitigation || !dataObject.value) {
    return undefined
  }

  return relatedObjects.value.mitigation.map((item) => ({
    ...item,
    label: item.name,
    description:
      mainStore
        .getDataObjectById(item.id)
        ?.mitigates?.find((rel) => rel.technique === dataObject.value.id)?.description ||
      item.description,
    descriptionReferences: mainStore.getDataObjectById(item.id)?.references || [],
    columnNames: ['description'],
  }))
})

const mitigationTechniques = computed(() => {
  if (dataObject.value?.['object-type'] !== 'mitigation') {
    return undefined
  }

  const mitigation = mainStore.getDataObjectById(dataObject.value.id)
  const techniques = (mitigation?.mitigates || [])
    .map((rel) => {
      const technique = mainStore.getDataObjectById(rel.technique)
      if (!technique) {
        return null
      }
      return {
        id: technique.id,
        name: technique.name,
        description: rel.description || '',
        descriptionReferences: mitigation.references || [],
        route: technique.route,
        'object-type': 'technique',
        ...('attack-reference' in technique
          ? { 'attack-reference': technique['attack-reference'] }
          : {}),
        columnNames: ['description'],
      }
    })
    .filter(Boolean)

  return techniques.length > 0 ? techniques : undefined
})

const procedureExamples = computed(() => {
  if (dataObject.value?.['object-type'] !== 'technique') return []
  const techniques = [
    dataObject.value,
    ...subtechniquesList.value.map((technique) => mainStore.getDataObjectById(technique.id)),
  ].filter(Boolean)
  return aggregateProcedureExamples(
    techniques.map((technique) => ({
      technique,
      caseStudies: (mainStore.getRelatedDataObjects(technique)['case-study'] || []).map((study) =>
        mainStore.getDataObjectById(study.id)
      ),
      sections: mainStore.getRelationshipSections(technique),
    }))
  )
})

const tacticTechniquesTableRows = computed(() => {
  if (dataObject.value?.['object-type'] !== 'tactic' || !relatedObjects.value?.technique) {
    return undefined
  }

  return relatedObjects.value.technique.map((technique) => ({
    ...technique,
    columnNames: ['description'],
  }))
})

const filteredRelatedObjects = computed(() => {
  const ignore = new Set([
    'tactic',
    'tactics',
    'subtechniques',
    'other subtechniques',
    'case-study',
    'parent-technique',
  ])

  const merged = {
    ...relatedObjects.value,
    ...(tacticTechniquesTableRows.value ? { technique: tacticTechniquesTableRows.value } : {}),
    ...(mappedMitigations.value ? { mitigation: mappedMitigations.value } : {}),
    ...(mitigationTechniques.value ? { technique: mitigationTechniques.value } : {}),
  }

  return Object.fromEntries(Object.entries(merged).filter(([key]) => !ignore.has(key)))
})

const orderedObjects = computed(() => {
  const order = ['case-study', 'mitigation', 'technique']
  const orderedObjs = []
  order.forEach((k) => {
    if (Object.keys(filteredRelatedObjects.value).includes(k)) {
      orderedObjs.push({ [k]: filteredRelatedObjects.value[k] })
    }
  })
  Object.keys(filteredRelatedObjects.value).forEach((k) => {
    if (!order.includes(k)) {
      orderedObjs.push({ [k]: filteredRelatedObjects.value[k] })
    }
  })
  return orderedObjs
})

// These exact excerpts feed both InfoTable and the citation registry.
const displayObjects = computed(() =>
  orderedObjects.value.map((group) =>
    Object.fromEntries(
      Object.entries(group).map(([type, rows]) => {
        if (
          !Array.isArray(rows) ||
          !rows[0]?.columnNames ||
          rows[0]['object-type'] === 'case-study'
        ) {
          return [type, rows]
        }
        return [
          type,
          rows.map((row) =>
            prepareTableDescription(
              row,
              mainStore.getDataObjectById,
              row.descriptionReferences === undefined
            )
          ),
        ]
      })
    )
  )
)

const citationRegistry = computed(() => {
  const object = dataObject.value
  const references = object?.references || []
  const entries = [{ description: object?.description, references }]
  if (object?.['object-type'] === 'entity') {
    entries.push(
      ...getAssociatedEntities(object['associated-entities'] || []).map((entry) => ({
        description: entry.description,
        references,
      }))
    )
  }
  if (object?.['object-type'] === 'technique') {
    entries.push(...procedureExamples.value)
  } else {
    for (const section of mainStore.getRelationshipSections(object)) {
      if (!section.showInBody || !section.showDescription) continue
      entries.push(
        ...section.rows.map((row) => ({
          description: row.relationship.description,
          references: row.references,
        }))
      )
    }
  }
  for (const group of displayObjects.value) {
    for (const rows of Object.values(group)) {
      if (
        !Array.isArray(rows) ||
        !rows[0]?.columnNames?.includes('description') ||
        rows[0]['object-type'] === 'case-study'
      )
        continue
      for (const row of rows) {
        entries.push({
          description: row.displayDescription,
          references: row.descriptionReferences,
        })
      }
    }
  }
  return createCitationRegistry(entries, references)
})
providePageCitations(citationRegistry)

// Page title is the element name
const title = computed(() => {
  // Prepend parent technique name for a subtechnique
  if (dataObject.value && 'subtechnique-of' in dataObject.value) {
    const parentTechnique = mainStore.getParent(dataObject.value)
    return `${parentTechnique.name}: ${dataObject.value.name}`
  }
  // Otherwise use the name
  return dataObject.value ? dataObject.value.name : 'No Title Found'
})
</script>
