<template>
  <v-autocomplete
    v-model="selected"
    v-model:search="query"
    v-model:menu="menuOpen"
    class="atlas-search mx-2"
    label="Search ATLAS"
    :items="results"
    :no-data-text="query?.trim() ? 'No matching ATLAS content' : 'Search by ID, name, or content'"
    :disabled="Boolean(mainStore.dataLoadError)"
    :menu-props="{ maxHeight: 440, maxWidth: 600 }"
    item-title="title"
    item-value="route"
    density="compact"
    variant="outlined"
    prepend-inner-icon="mdi-magnify"
    menu-icon=""
    hide-details
    clearable
    no-filter
    auto-select-first
    return-object
    @update:model-value="navigate"
  >
    <template #item="{ props, item }">
      <v-list-item v-bind="props" :title="item.raw.title">
        <template #title>
          <div class="search-result-heading">
            <span class="search-result-title">
              <SearchHighlight :text="item.raw.title" :query="query || ''" />
            </span>
            <span class="search-result-meta text-caption">
              <SearchHighlight :text="item.raw.id" :query="query || ''" /> ·
              <SearchHighlight :text="item.raw.typeLabel" :query="query || ''" />
            </span>
          </div>
        </template>
        <template #subtitle>
          <div class="search-snippet">
            <SearchHighlight :text="item.raw.snippet" :query="query || ''" />
          </div>
        </template>
      </v-list-item>
    </template>
  </v-autocomplete>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMain } from '@/stores/main'
import { createSearchIndex, searchAtlas } from '@/assets/atlasSearch.js'
import SearchHighlight from '@/components/SearchHighlight.vue'

const mainStore = useMain()
const emit = defineEmits(['navigate'])
const router = useRouter()
const route = useRoute()
const query = ref('')
const selected = ref(null)
const menuOpen = ref(false)
const index = computed(() =>
  createSearchIndex(
    [...mainStore.getDataObjects, ...(mainStore.data.matrices || [])],
    mainStore.data.relationshipIndex?.outgoingBySourceId
  )
)
const results = computed(() => searchAtlas(index.value, query.value || ''))

function reset() {
  menuOpen.value = false
  selected.value = null
  query.value = ''
}

function navigate(item) {
  if (!item?.route) return
  reset()
  emit('navigate')
  router.push(item.route)
}

watch(() => route.fullPath, reset)
watch(index, reset)
</script>

<style scoped>
.atlas-search {
  flex: 0 1 200px;
  min-width: 200px;
}

.search-result-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: 16px;
  row-gap: 2px;
  white-space: normal;
}

.search-result-title {
  flex: 1 1 220px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.search-result-meta {
  flex: 0 0 auto;
  color: rgb(var(--v-theme-on-surface));
  font-weight: 600;
}

.search-snippet {
  white-space: normal;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
