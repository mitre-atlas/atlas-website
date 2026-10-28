<template>
  <v-app-bar class="atlas-header" dark clipped-left elevate-on-scroll color="navy">
    <v-app-bar-nav-icon
      v-if="doesPageHaveSideNav"
      color="white"
      aria-label="Open section navigation"
      @click.prevent="toggle()"
    />

    <div class="header-brand pa-2 pa-sm-3">
      <router-link :to="homeRoute" aria-label="MITRE ATLAS home">
        <img src="../assets/graphics/MITRE_ATLAS_light.svg" class="header-logo" alt="MITRE ATLAS" />
      </router-link>
    </div>

    <v-menu v-if="showVersionBadge">
      <template #activator="{ props }">
        <v-btn
          v-bind="props"
          size="small"
          color="white"
          variant="outlined"
          class="header-version mr-2"
          :aria-label="`ATLAS version ${displayVersion}. Open version menu`"
        >
          v{{ displayVersion }}
        </v-btn>
      </template>
      <v-list>
        <v-list-subheader>Current version: v{{ displayVersion }}</v-list-subheader>
        <v-list-item
          :to="latestVersionRoute"
          title="Latest version"
          :subtitle="latestVersion ? `v${latestVersion}` : undefined"
        />
        <v-list-item :to="{ name: 'AtlasVersions' }" title="Version history" />
      </v-list>
    </v-menu>

    <v-spacer />
    <template v-if="inlineLinks.length">
      <template v-for="link in inlineLinks" :key="link.name">
        <AtlasSearch v-if="link.name === 'Tools' && navigationMode === 'full'" />
        <v-menu
          v-if="link.name === 'Tools' && navigationMode === 'searchCompact'"
          v-model="searchMenuOpen"
          :close-on-content-click="false"
          location="bottom end"
        >
          <template #activator="{ props }">
            <v-btn v-bind="props" icon="mdi-magnify" aria-label="Search ATLAS" />
          </template>
          <v-sheet class="header-search-dropdown pa-3" rounded elevation="8">
            <AtlasSearch v-if="searchMenuOpen" autofocus @navigate="searchMenuOpen = false" />
          </v-sheet>
        </v-menu>
        <v-toolbar-items class="header-nav-items">
          <v-divider
            v-if="link.name === 'Tools'"
            vertical
            color="white"
            :opacity="0.35"
            class="mx-2 my-auto"
            style="height: 24px; align-self: center"
            aria-hidden="true"
          />
          <v-menu v-if="link.isDropdown" close-on-click>
            <template #activator="{ props }">
              <v-btn v-bind="props" class="header-nav-button text-capitalize" variant="text">
                {{ link.name }}
                <v-icon right> mdi-menu-down </v-icon>
              </v-btn>
            </template>
            <v-list>
              <v-item-group>
                <v-list-item
                  v-for="(childLink, j) in link.links"
                  :key="j"
                  :to="childLink.to"
                  :href="childLink.href"
                  class="px-6 text-button text-capitalize"
                >
                  {{ childLink.name }}
                </v-list-item>
              </v-item-group>
            </v-list>
          </v-menu>
          <VAtlasBtnPrimary
            v-else-if="link.name === 'Contribute'"
            :to="link.to"
            class="header-nav-button my-auto mx-2"
            stacked
          >
            {{ link.name }}
          </VAtlasBtnPrimary>
          <v-btn v-else :to="link.to" class="header-nav-button text-capitalize" stacked>{{
            link.name
          }}</v-btn>
        </v-toolbar-items>
      </template>
    </template>
    <v-menu
      v-if="navigationMode === 'partial'"
      v-model="searchMenuOpen"
      :close-on-content-click="false"
      location="bottom end"
    >
      <template #activator="{ props }">
        <v-btn v-bind="props" icon="mdi-magnify" aria-label="Search ATLAS" />
      </template>
      <v-sheet class="header-search-dropdown pa-3" rounded elevation="8">
        <AtlasSearch v-if="searchMenuOpen" autofocus @navigate="searchMenuOpen = false" />
      </v-sheet>
    </v-menu>
    <v-toolbar-items v-if="overflowLinks.length" class="header-nav-items">
      <v-divider
        v-if="navigationMode === 'partial'"
        vertical
        color="white"
        :opacity="0.35"
        class="mx-2 my-auto"
        style="height: 24px; align-self: center"
        aria-hidden="true"
      />
      <v-menu v-model="mobileMenuOpen" :close-on-content-click="false">
        <template #activator="{ props }">
          <v-btn
            v-if="navigationMode === 'partial'"
            v-bind="props"
            class="header-nav-button text-capitalize"
            aria-label="More navigation"
            append-icon="mdi-chevron-down"
          >
            More
          </v-btn>
          <v-btn v-else icon v-bind="props" aria-label="Open main navigation">
            <v-icon>mdi-dots-vertical</v-icon>
          </v-btn>
        </template>
        <v-list>
          <template v-for="(link, index) in overflowLinks" :key="link.name">
            <div
              v-if="navigationMode === 'compact' && link.name === 'Tools'"
              class="compact-search px-2 py-2"
            >
              <AtlasSearch @navigate="mobileMenuOpen = false" />
            </div>
            <v-divider v-if="link.name === 'Tools' && index > 0" class="my-2" aria-hidden="true" />
            <v-list-group v-if="link.isDropdown" :value="link.name" class="mobile-nav-group">
              <template #activator="{ props }">
                <v-list-item
                  v-bind="props"
                  :title="link.name"
                  class="text-button text-capitalize"
                />
              </template>
              <v-list-item
                v-for="childLink in link.links"
                :key="childLink.name"
                :to="childLink.to"
                :href="childLink.href"
                :title="childLink.name"
                class="mobile-nav-child text-button text-capitalize"
                @click="mobileMenuOpen = false"
              />
            </v-list-group>
            <div v-else-if="link.name === 'Contribute'" class="px-4 py-2">
              <VAtlasBtnPrimary :to="link.to" block @click="mobileMenuOpen = false">
                {{ link.name }}
              </VAtlasBtnPrimary>
            </div>
            <v-list-item
              v-else
              :to="link.to"
              :title="link.name"
              class="text-button text-capitalize"
              @click="mobileMenuOpen = false"
            />
          </template>
          <v-list-item
            :prepend-icon="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
            :title="isDark ? 'Light mode' : 'Dark mode'"
            :aria-label="themeToggleLabel"
            @click="toggleTheme"
          />
        </v-list>
      </v-menu>
    </v-toolbar-items>
    <v-btn
      v-if="navigationMode === 'full' || navigationMode === 'searchCompact'"
      class="mx-1 flex-shrink-0"
      :icon="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
      :aria-label="themeToggleLabel"
      :title="themeToggleLabel"
      color="white"
      @click="toggleTheme"
    />
  </v-app-bar>
</template>
<script setup>
/**
 * Header navigation bar, present on every page.
 * Included in the layout files.
 */

import { useMain } from '@/stores/main'
import AtlasSearch from '@/components/AtlasSearch.vue'
import { dataObjectToPluralTitle } from '@/assets/dataHelpers.js'
import { getStoreObjectCollectionKey } from '@/assets/objectTypes.js'
import { capitalize } from '@/assets/tools.js'
import { useDisplay, useTheme } from 'vuetify'
import { savePreferredTheme } from '@/plugins/theme'
import { useRoute } from 'vue-router'
import { computed, ref, watch } from 'vue'

const route = useRoute()
const mainStore = useMain()
const { width } = useDisplay()
const mobileMenuOpen = ref(false)
const searchMenuOpen = ref(false)
const theme = useTheme()
const isDark = computed(() => theme.global.current.value.dark)
const themeToggleLabel = computed(() => `Switch to ${isDark.value ? 'light' : 'dark'} mode`)

function toggleTheme() {
  const dark = !isDark.value
  theme.change(dark ? 'darkTheme' : 'mainTheme')
  savePreferredTheme(dark)
}

const activeVersion = computed(() => mainStore.getActiveNavigationVersion)
const latestVersion = computed(() => mainStore.getCanonicalLatestVersion)
const displayVersion = computed(() => activeVersion.value || latestVersion.value)
const showVersionBadge = computed(
  () =>
    Boolean(displayVersion.value) &&
    (Boolean(route.params.version) ||
      (Boolean(latestVersion.value) && displayVersion.value !== latestVersion.value))
)

const latestVersionRoute = computed(() => {
  // Unversioned data routes load the latest release and clear the version preference.
  if (route.params.version && route.meta?.section !== 'error') {
    return {
      path: route.path.replace(/^\/v\/[^/]+/, '') || '/',
      query: route.query,
      hash: route.hash,
    }
  }
  return { name: 'Home' }
})

function withVersion(name, params = {}) {
  if (activeVersion.value) {
    return { name, params: { ...params, version: activeVersion.value } }
  }
  return { name, params }
}

/**
 * Matrices link in navbar
 * @returns {Array}
 */
const linksBeginning = computed(() => {
  const matrixId = mainStore.getFirstMatrixId
  const matrixRoute = matrixId
    ? withVersion(activeVersion.value ? 'VersionedMatrix' : 'Matrix', {
        id: matrixId,
      })
    : { name: 'Home' }

  return [
    {
      name: 'Matrix',
      to: matrixRoute,
    },
  ]
})

const homeRoute = computed(() => {
  if (activeVersion.value) {
    return { name: 'VersionedHome', params: { version: activeVersion.value } }
  }
  return { name: 'Home' }
})

/**
 * Array of objects of the dropdown menus in the navigation bar
 * @type {Array}
 */
const linksEnding = computed(() => [
  {
    name: 'Threat Intel',
    isDropdown: true,
    links: [
      { name: 'Case Studies', objectTypePlural: 'studies' },
      { name: 'Entities', objectTypePlural: 'entities' },
      { name: 'Software', objectTypePlural: 'software' },
    ]
      .filter(
        ({ objectTypePlural }) =>
          objectTypePlural === 'studies' ||
          mainStore.getDataObjectsByType(objectTypePlural).length > 0
      )
      .map(({ name, objectTypePlural }) => ({
        name,
        to: withVersion(activeVersion.value ? 'VersionedDataObjectList' : 'DataObjectList', {
          objectTypePlural,
        }),
      })),
  },
  {
    name: 'Tools',
    isDropdown: true,
    links: [
      {
        name: 'ATLAS Navigator',
        to: { name: 'Navigator' },
      },
      {
        name: 'ATLAS Knowledge Graph',
        to: { name: 'KnowledgeGraph' },
      },
      {
        name: 'ATLAS Knowledge Base Agent',
        to: { name: 'Agent' },
      },
      {
        name: 'ATLAS in Attack Flow',
        to: { name: 'AttackFlow' },
      },
    ],
  },
  {
    name: 'Resources',
    isDropdown: true,
    links: [
      {
        name: 'General Information',
        to: { name: 'GeneralInformation' },
      },
      {
        name: 'Updates',
        to: '/resources/updates',
      },
      {
        name: 'Version History',
        to: { name: 'AtlasVersions' },
      },
      {
        name: 'Contact Us',
        to: { name: 'Contact' },
      },
      {
        name: 'AI Security 101',
        to: { name: 'AiSecurity101' },
      },
      {
        name: 'Glossary',
        to: { name: 'Glossary' },
      },
    ],
  },
  {
    name: 'Contribute',
    to: { name: 'Contribute' },
  },
])

/**
 * Add the Header names and links
 * @returns {Object}
 */
const linksModded = computed(() => {
  // Add data object links
  const dataKeys = mainStore.getDataObjectTypes
  // Threat intelligence collections are listed in their own dropdown.
  const studiesCollectionKey = getStoreObjectCollectionKey('studies')
  const dynamicDataKeys = dataKeys.filter(
    (k) => ![studiesCollectionKey, 'entities', 'software'].includes(k)
  )
  const dataLinks = dynamicDataKeys.map((objectType) => {
    return {
      name: capitalize(dataObjectToPluralTitle(objectType)), // Plural version
      to: withVersion(activeVersion.value ? 'VersionedDataObjectList' : 'DataObjectList', {
        objectTypePlural: dataObjectToPluralTitle(objectType, true),
      }),
    }
  })

  return linksBeginning.value.concat(dataLinks).concat(linksEnding.value)
})

const routeMeta = computed(() => route.meta || {})

const doesPageHaveSideNav = computed(() => {
  const metaValue = routeMeta.value.showSideNav
  if (typeof metaValue === 'boolean') {
    return metaValue
  }

  return false
})

// Reserve room for fixed branding and optional controls before showing more links.
const navigationMode = computed(() => {
  const sectionButtonWidth = doesPageHaveSideNav.value ? 48 : 0
  const versionBadgeWidth = showVersionBadge.value ? 110 : 0
  const themeToggleWidth = 56
  const searchWidth = 200
  if (width.value >= 1160 + sectionButtonWidth + versionBadgeWidth + themeToggleWidth + searchWidth)
    return 'full'
  if (width.value >= 1160 + sectionButtonWidth + versionBadgeWidth + themeToggleWidth + 48)
    return 'searchCompact'
  if (width.value >= 860 + sectionButtonWidth + versionBadgeWidth + 48) return 'partial'
  return 'compact'
})
const secondaryLinkNames = new Set(['Tools', 'Resources', 'Contribute'])
const inlineLinks = computed(() => {
  if (navigationMode.value === 'full' || navigationMode.value === 'searchCompact')
    return linksModded.value
  if (navigationMode.value === 'partial')
    return linksModded.value.filter((link) => !secondaryLinkNames.has(link.name))
  return []
})
const overflowLinks = computed(() => {
  if (navigationMode.value === 'full' || navigationMode.value === 'searchCompact') return []
  if (navigationMode.value === 'partial')
    return linksModded.value.filter((link) => secondaryLinkNames.has(link.name))
  return linksModded.value
})
watch(navigationMode, () => {
  mobileMenuOpen.value = false
  searchMenuOpen.value = false
})

function toggle() {
  mainStore.TOGGLE_NAV_DRAWER()
}
</script>

<style scoped>
.header-brand {
  flex: 0 0 auto;
}
.header-version {
  flex: 0 0 auto;
  text-transform: none;
}
.header-nav-items {
  flex: 0 0 auto;
}
.header-nav-button {
  padding-inline: 10px;
}

.header-search-dropdown {
  width: 400px;
  max-width: calc(100vw - 24px);
}
.compact-search {
  width: 280px;
  max-width: calc(100vw - 32px);
}

.header-logo {
  display: block;
  width: 150px;
  max-width: none;
  height: auto;
}

.mobile-nav-group :deep(.v-list-group__items .mobile-nav-child) {
  padding-inline-start: 48px !important;
}

@media (min-width: 600px) {
  .header-logo {
    width: 200px;
  }
}

@media (max-width: 399px) {
  .header-logo {
    width: 64px;
  }
  .atlas-header :deep(.v-btn--icon) {
    width: 36px;
    min-width: 36px;
  }
}
</style>
