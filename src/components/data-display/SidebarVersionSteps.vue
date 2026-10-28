<template>
  <nav
    v-if="links.length"
    aria-label="Adjacent object versions"
    class="mt-3 d-flex flex-column ga-2"
  >
    <router-link
      v-for="link in links"
      :key="link.direction"
      :to="versionObjectRoute(route, link.version)"
    >
      <template v-if="link.direction === 'previous'"
        >← Previous version (v{{ link.version }})</template
      >
      <template v-else>Newer version (v{{ link.version }}) →</template>
    </router-link>
  </nav>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useMain } from '@/stores/main'
import { versionObjectRoute } from '@/assets/versionNavigation.js'

const props = defineProps(['object'])
const route = useRoute()
const mainStore = useMain()
const links = ref([])

onMounted(() => {
  watch(
    () => [
      props.object?.id,
      props.object?.['object-type'],
      route.params.version,
      mainStore.getDataAttribute('version'),
    ],
    async (_value, _oldValue, onCleanup) => {
      let cancelled = false
      onCleanup(() => {
        cancelled = true
      })
      links.value = []
      const version =
        typeof route.params.version === 'string'
          ? route.params.version
          : String(mainStore.getDataAttribute('version') || '')
      try {
        const available = await mainStore.GET_ADJACENT_OBJECT_VERSIONS(props.object, version)
        if (!cancelled) links.value = available
      } catch {
        // Supplemental navigation must never prevent the current page rendering.
      }
    },
    { immediate: true }
  )
})
</script>
