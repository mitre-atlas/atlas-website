<template>
  <div :class="isVisible ? 'pb-4' : ''">
    <span v-if="doShowKey" class="font-weight-bold d-inline-flex align-center mr-1">
      <v-tooltip
        v-if="tooltipText"
        location="top"
        content-class="data-sidebar-tooltip"
        max-width="260"
      >
        <template #activator="{ props }">
          <v-icon v-bind="props" size="small" class="mr-1">mdi-information-outline</v-icon>
        </template>
        <span>{{ tooltipText }}</span>
      </v-tooltip>
      {{ key }}:
    </span>

    <AssociatedEntities
      v-if="isAssociatedEntities"
      :items="relatedObjs"
    />
    <!-- Link to ATT&CK -->
    <a v-else-if="isUrlObject" :href="relatedObjs.url" target="_blank" rel="noreferrer">
      {{ relatedObjs.id }}
      <v-icon x-small> mdi-open-in-new </v-icon>
    </a>

    <!-- Display numbers as-is -->
    <span v-else-if="isValueNumber">
      {{ value }}
    </span>

    <!-- Display enum-like strings as single badges with value-level tooltips -->
    <span v-else-if="enumTagGroup">
      <Tag :tags="[String(value)]" :term-group="enumTagGroup" />
    </span>

    <!-- Display strings with first letter capitilized -->
    <span v-else-if="isValueString">
      {{ capitilizedValueString }}
    </span>

    <!-- Link to data objects -->
    <span v-else-if="isThisObjectArray">
      <span v-for="(v, i) in value" :key="i">
        <!-- Comma-separated -->
        <span v-if="i > 0">, </span>
        <!-- Display link with full label as text if available -->
        <router-link :to="v.route">
          <span v-if="'label' in v">
            {{ v.label }}
          </span>
          <span v-else>
            {{ v.name }}
          </span>
        </router-link>
      </span>
    </span>

    <span v-else-if="objectType === 'aliases' && isStringArray">{{ value.join(', ') }}</span>
    <span v-else-if="isStringArray">
      <!-- Sort in alphabetical order -->
      <Tag :tags="sortedStringArray" :term-group="termGroup" />
    </span>

    <!-- Otherwise, is tabular format - do not render as data side entry but rather in page contents -->
  </div>
</template>

<script setup lang="ts">
/**
 * Displays counts of or short lists of links of related objects, or primitive properties
 * on the right-hand sidebar of individual data pages
 * @see {DataSidebar.vue} for the wrapper
 */
import { capitalizeSidebar } from '@/assets/tools.js'

import Tag from '@/components/data-display/Tag.vue'
import AssociatedEntities from './AssociatedEntities.vue'
import { getAssociatedEntities } from '@/assets/associatedEntities.js'
import { getSidebarCountDescription, isSidebarCount } from '@/assets/sidebarFields.js'

import {
  dataObjectToPluralTitle,
  isDataObjectArray,
  isJavascriptObject,
} from '@/assets/dataHelpers.js'
import {
  getAtlasGroupDescription,
  getAtlasGroupLabel,
  isAtlasTermGroupKey,
} from '@/config/atlasTermCatalog'

import { computed } from 'vue'

const { objectType, relatedObjs } = defineProps([
  /**
   * Data object type for `relatedObjs`, the key
   * @type {String}
   */
  'objectType',
  /**
   * Value of the data object key. which can be an array of data objects,
   * or primitive values
   * @type {Object[] or string}
   */
  'relatedObjs',
  'references',
])

const isCount = computed(() => isSidebarCount(String(objectType), relatedObjs))
const isAssociatedEntities = computed(
  () => objectType === 'associated-entities' && getAssociatedEntities(relatedObjs).length > 0
)

/**
 * Whether to display this piece of data in the sidebar.
 * Used to apply bottom padding to the container div if so
 */
const isVisible = computed(() => {
  if (objectType === 'associated-entities') return isAssociatedEntities.value
  // Same conditions as if-else statements in template
  return (
    objectType === 'attack-reference' ||
    isValueNumber.value ||
    isValueString.value ||
    isThisObjectArray.value ||
    isStringArray.value
  )
})

/**
 * Whether to show indivdual values or summarize counts
 * @type {Boolean}
 */
const doShowDataObjLinks = computed(() => {
  // Display items if the number of data objects fall below the defined threshold
  return isThisObjectArray.value && !isCount.value
})

/**
 * The key to display as a title
 * @type {String}
 */
const key = computed(() => {
  if (objectType === 'number-of-entities-using-this-technique') return 'Entities'
  if (objectType === 'number-of-software-implementing-this-technique') return 'Software'
  if (objectType === 'number-of-entities-using-this-software') return 'Entities'
  if (objectType === 'number-of-case-studies-using-this-software') return 'Case Studies'

  // Header
  const plural = dataObjectToPluralTitle(objectType)
  const pluralTitle = capitalizeSidebar(plural, ' ')

  if (isThisObjectArray.value && !doShowDataObjLinks.value) {
    // Summarize count

    return pluralTitle
  } else if (isThisObjectArray.value && Array.isArray(relatedObjs) && relatedObjs.length > 1) {
    // Multiple data objects
    return pluralTitle
  }

  // String property or singular item in list (if key happens to be singular)
  // Use centralized label when available; otherwise capitalize the key text.
  const groupLabel = getAtlasGroupLabel(String(objectType))
  if (groupLabel) {
    return groupLabel
  }

  // Capitalize the space-separated title, no auto-pluralization
  const labelKey = isCount.value ? String(objectType).replace(/^number-of-/, '') : objectType
  return capitalizeSidebar(labelKey, '-')
})

const tooltipText = computed(() => {
  if (isCount.value) {
    return (
      getAtlasGroupDescription(String(objectType)) ||
      getSidebarCountDescription(String(objectType))
    )
  }
  return getAtlasGroupDescription(String(objectType))
})

const termGroup = computed(() => {
  const group = String(objectType)
  return isAtlasTermGroupKey(group) ? group : ''
})

/**
 * The value to display, either the values themselves, or a summarizing count
 * @type {Object[] or String or Number}
 */
const value = computed(() => {
  if (isThisObjectArray.value && !doShowDataObjLinks.value) {
    // Summarize count for data objects over the display threshold
    return relatedObjs.length
  }

  // Otherwise use as-is
  return relatedObjs
})

/**
 * Whether the value is a number
 * @type {Boolean}
 */
const isValueNumber = computed(() => {
  const t = typeof value.value
  return t === 'number'
})

/**
 * Whether the value is a string
 * @type {Boolean}
 */
const isValueString = computed(() => {
  const t = typeof value.value
  return t === 'string'
})

const enumTagGroup = computed(() => {
  if (!isValueString.value) {
    return ''
  }

  if (objectType === 'maturity') {
    return 'maturity'
  }
  if (objectType === 'entity-type' || objectType === 'software-type') {
    return objectType
  }

  if (objectType === 'type') {
    return 'case-study-type'
  }

  return ''
})

/**
 * Captilize first letter in a string
 * @type {String}
 */

const capitilizedValueString = computed(() => {
  const valueString = value.value
  return valueString.charAt(0).toUpperCase() + valueString.slice(1)
})

const isUrlObject = computed(() => {
  return isJavascriptObject(relatedObjs) && typeof relatedObjs.url === 'string'
})

/**
 * Whether the relatedObjs is an array of data objects
 * @type {Boolean}
 */
const isThisObjectArray = computed(() => {
  return isDataObjectArray(relatedObjs)
})

/**
 * Whether the relatedObjs is an array of strings
 * @type {Boolean}
 */
const isStringArray = computed(() => {
  return Array.isArray(relatedObjs) && relatedObjs.every((o) => typeof o === 'string')
})

const sortedStringArray = computed(() => {
  if (!isStringArray.value) {
    return []
  }
  return [...value.value].sort((a, b) => a.localeCompare(b))
})

/**
 * Whether to display the key label
 * @type {Boolean}
 */
const doShowKey = computed(() => {
  if (objectType === 'associated-entities') return isAssociatedEntities.value
  const firstItem = Array.isArray(relatedObjs) ? relatedObjs[0] : undefined
  return (
    // Same conditions as the template rendering,
    // i.e. render key if value will also render
    objectType === 'attack-reference' ||
    isValueNumber.value ||
    isValueString.value ||
    isThisObjectArray.value ||
    isStringArray.value ||
    // Don't render mitigation uses
    (isJavascriptObject(firstItem) && !('use' in firstItem))
  )
})
</script>

<style scoped>
::v-deep(.data-sidebar-tooltip) {
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
  line-height: 1.35;
}
</style>
