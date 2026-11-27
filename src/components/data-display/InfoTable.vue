<template>
  <div>
    <v-row class="mb-3" v-if="userInput">
      <v-col :cols="smAndDown ? 12 : ''" class="table-control">
        <v-text-field
          v-if="includeSearch"
          v-model="search"
          label="Search for Keywords"
          append-inner-icon="mdi-magnify"
          hide-details
        />
        <v-row v-else no-gutters>
          <v-spacer />
          <v-col>
            <v-text-field
              v-if="extendSearch"
              v-model="search"
              density="compact"
              label="Search for Keywords"
            />
          </v-col>
          <v-col sm="1">
            <v-btn :variant="extendSearch === false ? 'outlined' : 'text'" @click="toggleSearch">
              <v-icon>mdi-magnify</v-icon>
              Search
            </v-btn>
          </v-col>
        </v-row>
      </v-col>
      <v-col
        v-for="filter in availableFilters"
        :key="filter.key"
        :cols="smAndDown ? 12 : ''"
        class="table-control"
      >
        <TableFilter
          :model-value="filters[filter.key] || []"
          :label="filter.label"
          :options="filter.options"
          @update:model-value="filters[filter.key] = $event"
        />
      </v-col>
    </v-row>
    <v-data-table
      :items="filteredItems"
      :headers="headers"
      :sortBy="objectTypePlural === 'studies' ? [{ key: 'id', order: 'desc' }] : []"
      :search="search"
      :custom-key-filter="associationFilters"
      filter-mode="union"
      items-per-page="-1"
    >
      <template #[`header.name`]="{ column, isSorted, getSortIcon }">
        <span>
          {{ column.title }}
          <!-- Display an info tooltip for ATT&CK-adapted objects -->
          <AttackIconTooltip :items="items" />
        </span>
        <v-icon v-if="isSorted(column)" :icon="getSortIcon(column)"></v-icon>
      </template>
      <template #[`header.entity-type`]="{ column }">
        <span>
          {{ column.title }}
          <v-tooltip
            text="Entity classification and associated activity. Icons indicate activity purposes, Case Study reporting, and Software use. Hover over each icon for details."
            location="top"
            max-width="320"
          >
            <template #activator="{ props }">
              <v-icon
                v-bind="props"
                icon="mdi-information-outline"
                size="small"
                tabindex="0"
                aria-label="About Entity Type and Activity"
                class="ml-1"
              />
            </template>
          </v-tooltip>
        </span>
      </template>
      <template #[`item.id`]="{ item, value }">
        <router-link :to="item.route">
          {{ value }}
        </router-link>
      </template>
      <template #[`item.name`]="{ item, value }">
        <router-link :to="item.route" class="name-link-with-marker">
          <span v-if="'label' in item">{{ item.label }}</span>
          <span v-else>{{ value }}</span>
          <span v-if="'attack-reference' in item" class="attack-and">&</span>
        </router-link>
      </template>
      <template v-for="col in customTableCol" #[`item.${col}`]="{ item, value }" :key="col">
        <div v-if="col === 'entity-type'" class="d-flex align-center ga-2 flex-wrap">
          <span class="w-100">{{ value }}</span>
          <ActivityPurposeIcon
            v-for="purpose in entityActivity[item.id]?.purposes || []"
            :key="purpose"
            :purpose="purpose"
          />
          <v-tooltip
            v-if="entityActivity[item.id]?.hasReported"
            text="Reported a case study"
            location="top"
          >
            <template #activator="{ props }">
              <span v-bind="props" tabindex="0" role="img" aria-label="Reported a case study">
                <v-icon
                  icon="mdi-file-document-check-outline"
                  color="#00796B"
                  size="small"
                  aria-hidden="true"
                />
              </span>
            </template>
          </v-tooltip>
          <v-tooltip
            v-if="entityActivity[item.id]?.usesSoftware"
            text="Uses software"
            location="top"
          >
            <template #activator="{ props }">
              <span v-bind="props" tabindex="0" role="img" aria-label="Uses software">
                <v-icon
                  icon="mdi-application-brackets-outline"
                  color="#7B1FA2"
                  size="small"
                  aria-hidden="true"
                />
              </span>
            </template>
          </v-tooltip>
        </div>
        <AssociatedEntities
          v-else-if="col === 'associated-entities'"
          :items="Array.isArray(value) ? value : []"
        />
        <Tag
          v-else-if="col === 'software-categories' && Array.isArray(value)"
          :tags="value"
          term-group="software-categories"
        />
        <div
          v-else-if="typeof value === 'string'"
          :class="{ 'description-cell': col === 'description' }"
          v-html="renderCell(value, item, col)"
        />
        <span v-else-if="Array.isArray(value)">{{ value.join(', ') }}</span>
        <div v-else-if="value && typeof value === 'object'">
          <router-link :to="value.route">
            {{ value.name }}
          </router-link>
        </div>
      </template>
      <template v-slot:bottom> </template>
    </v-data-table>
  </div>
</template>

<script setup>
/**
 * Table containing an organized list of items of one object type.
 */
import { computed, inject, ref, reactive, watch } from 'vue'
import AttackIconTooltip from '@/components/AttackIconToolTip.vue'
import TableFilter from './TableFilter.vue'
import Tag from './Tag.vue'
import AssociatedEntities from './AssociatedEntities.vue'
import ActivityPurposeIcon from './ActivityPurposeIcon.vue'
import { filterAssociatedEntities } from '@/assets/associatedEntities.js'
import { useRoute } from 'vue-router'
import { capitalize } from '@/assets/tools.js'
import { isDataRouteTypeKey } from '@/assets/objectTypes.js'
import { useDisplay } from 'vuetify'
import { useMain } from '@/stores/main'
import {
  prepareTableDescription,
  resolveTableDescription,
  truncateTableText,
} from '@/assets/tableDescriptions.js'
import { usePageCitations } from '@/assets/pageCitations.js'

const resolveCitations = usePageCitations()
import { filterTableItems, getTableFilters } from '@/assets/tableFilters.js'
import { ATLAS_TERM_CATALOG } from '@/config/atlasTermCatalog'

const { smAndDown } = useDisplay()
const { mdAndUp } = useDisplay()

const md = inject('markdownit')
const mainStore = useMain()

const route = useRoute()

const objectTypePlural = computed(() => route.params.objectTypePlural)

const { items, itemType } = defineProps([
  /**
   * Data rows for table
   * @type {Array}
   */
  'items',
  /**
   * Data object type or a hyphen-delimited title
   * @type {String}
   */
  'itemType',
])

const filters = reactive({})

const hasItems = computed(() => Array.isArray(items) && items.length > 0)

const firstItem = computed(() => (hasItems.value ? items[0] : undefined))

const userInput = computed(() => {
  if (itemType == 'mitigation' || itemType == 'procedure_examples' || itemType == 'technique') {
    return false
  }
  return true
})

const filteredItems = computed(() => {
  if (!hasItems.value) {
    return []
  }
  return filterTableItems(
    displayItems.value,
    availableFilters.value,
    filters,
    mainStore.getDataObjectById
  )
})

const shouldUseFirstParagraphDescriptions = computed(() => {
  const routeType = typeof objectTypePlural.value === 'string' ? objectTypePlural.value : ''
  return isDataRouteTypeKey(routeType) || (routeType === 'tactics' && itemType === 'technique')
})

const displayItems = computed(() => {
  if (!hasItems.value) {
    return []
  }

  return items.map((item) => {
    if (typeof item.description !== 'string') {
      return item
    }

    const prepared = prepareTableDescription(
      item,
      mainStore.getDataObjectById,
      shouldUseFirstParagraphDescriptions.value
    )
    return { ...prepared, description: prepared.displayDescription }
  })
})

const availableFilters = computed(() =>
  getTableFilters(
    hasItems.value ? items : [],
    !route.params.id && !itemType ? objectTypePlural.value : '',
    mainStore.getDataObjectById,
    ATLAS_TERM_CATALOG
  )
)

watch(
  () => [objectTypePlural.value, route.params.version],
  () => {
    Object.keys(filters).forEach((key) => delete filters[key])
  }
)

// Remove unavailable selections when the loaded dataset changes.
watch(availableFilters, (definitions) => {
  for (const key of Object.keys(filters)) {
    const options = definitions.find((definition) => definition.key === key)?.options || []
    filters[key] = filters[key].filter((value) => options.some((option) => option.value === value))
  }
})

const headers = computed(() => {
  const output = [
    { title: 'ID', key: 'id', align: mdAndUp.value ? 'start' : ' d-none' },
    { title: 'Name', key: 'name', align: 'start' },
  ]
  const col3 = customTableCol.value.map((columnName) => {
    return {
      value: columnName,
      title:
        columnName === 'entity-type'
          ? 'Entity Type & Activity'
          : columnName.split('-').map(capitalize).join(' '),
      sortable: false,
    }
  })
  return output.concat(col3)
})

const customTableCol = computed(() => {
  if (!firstItem.value || typeof firstItem.value !== 'object') {
    return ['description']
  }
  return 'columnNames' in firstItem.value ? firstItem.value.columnNames : ['description']
})

const entityActivity = computed(() => {
  if (!customTableCol.value.includes('entity-type')) return {}
  return Object.fromEntries(
    items.map((item) => {
      const sections = mainStore.getRelationshipSections(item)
      const purposes = sections.flatMap((section) =>
        section.rows.map((row) => row.relationship['activity-purpose']).filter(Boolean)
      )
      return [
        item.id,
        {
          purposes: [...new Set(purposes)],
          hasReported: sections.some((section) => section.relationshipType === 'reported-by'),
          usesSoftware: sections.some((section) => section.key === 'uses-entity-software'),
        },
      ]
    })
  )
})

const search = ref('')
// Union keeps name/ID/description matches valid when this field does not match.
const associationFilters = computed(() =>
  customTableCol.value.includes('associated-entities')
    ? { 'associated-entities': filterAssociatedEntities }
    : {}
)

const includeSearch = computed(() => {
  if (!firstItem.value || typeof firstItem.value !== 'object') {
    return true
  }
  if (firstItem.value.columnNames) {
    return firstItem.value.columnNames[0] !== 'use'
  }
  return true
})

const extendSearch = ref(false)

function toggleSearch() {
  extendSearch.value = !extendSearch.value
  search.value = ''
}

function renderCell(value, item, column) {
  const maxLength = mdAndUp.value ? Infinity : 150
  const text =
    column === 'description'
      ? resolveTableDescription(
          value,
          item,
          mainStore.getDataObjectById,
          Infinity,
          resolveCitations
        ).description
      : truncateTableText(value, maxLength)
  return md.render(text)
}
</script>

<style scoped>
.description-cell {
  overflow-wrap: anywhere;
}

.table-control {
  min-width: min(220px, 100%);
}
.name-link-with-marker .attack-and {
  display: inline-block;
  margin-left: 2px;
  white-space: nowrap;
}
</style>
