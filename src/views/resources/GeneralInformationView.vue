<template>
  <div class="getting-started">
    <PageSectionTitle pageTitle="General Information" />
    <p>
      ATLAS is a globally accessible, living knowledge base of adversary tactics and techniques
      involving AI, including attacks against AI-enabled systems, abuse or manipulation of AI
      capabilities, and harmful autonomous behavior materially enabled by AI. ATLAS is based on
      empirical evidence from observations of real-world attacks as well as realistic demonstrations
      from AI red teams and security groups.
    </p>
    <div class="d-flex flex-wrap align-center ga-3 mt-4">
      <span class="font-weight-medium">New to AI security?</span>
      <v-btn
        :to="{ name: 'AiSecurity101' }"
        variant="outlined"
        prepend-icon="mdi-school"
        class="text-none"
        >AI Security 101</v-btn
      >
      <v-btn
        :to="{ name: 'Glossary' }"
        variant="outlined"
        prepend-icon="mdi-book-open-variant"
        class="text-none"
        >Glossary</v-btn
      >
    </div>

    <section aria-labelledby="use-atlas" class="mt-8">
      <h2 id="use-atlas" class="text-h5 mb-4">Use ATLAS</h2>
      <v-list>
        <v-list-item
          :to="matrixRoute"
          title="Explore the threat matrix"
          subtitle="Browse tactics and techniques across the AI attack lifecycle."
        />
        <v-list-item
          to="/studies"
          title="Learn from case studies"
          subtitle="See how techniques have been used in incidents, demonstrations, and research."
        />
        <v-list-item
          to="/mitigations"
          title="Find mitigations"
          subtitle="Explore defensive measures and the techniques they address."
        />
        <v-list-item
          to="/navigator"
          title="Use ATLAS Navigator"
          subtitle="Visualize and annotate techniques in customizable matrix layers."
        />
        <v-list-item
          to="/knowledge-graph"
          title="Explore the knowledge graph"
          subtitle="Investigate relationships between ATLAS objects."
        />
      </v-list>
      <p class="mt-3">
        Use <strong>Search ATLAS</strong> in the header to find objects by ID, name, or content. Put
        a phrase in quotation marks to search for those words together.
      </p>
    </section>

    <section aria-labelledby="get-data" class="mt-8">
      <h2 id="get-data" class="text-h5 mb-4">Get the data</h2>
      <p class="mb-4">
        Downloads below target the latest ATLAS release, regardless of which version you were
        browsing. For historical releases, visit
        <router-link to="/resources/versions">Version History</router-link>.
      </p>
      <v-alert v-if="!latestVersion" type="info" variant="tonal" class="mb-4">
        The latest release version is unavailable. Browse
        <a :href="`${ATLAS_DATA_GITHUB_URL}/releases/latest`">the latest release on GitHub</a>
        for downloads.
      </v-alert>
      <div v-for="group in downloadGroups" :key="group.title" class="mb-6">
        <h3 class="text-h6">{{ group.title }}</h3>
        <p class="mb-2">{{ group.description }}</p>
        <v-list v-if="latestVersion" density="compact">
          <v-list-item
            v-for="file in group.files"
            :key="file.filename"
            :href="releaseAssetUrl(file.filename)"
            :title="file.label"
            :subtitle="file.filename"
            prepend-icon="mdi-download"
          />
        </v-list>
      </div>
    </section>

    <section aria-labelledby="atlas-repositories" class="mt-8">
      <h2 id="atlas-repositories" class="text-h5 mb-4">ATLAS GitHub repositories</h2>
      <v-list>
        <v-list-item
          href="https://github.com/mitre-atlas/atlas-website"
          title="ATLAS Website"
          subtitle="Source code for the ATLAS website."
        />
        <v-list-item
          :href="ATLAS_DATA_GITHUB_URL"
          title="ATLAS Data"
          subtitle="Editable source data, schemas, and tools for generating data exports."
        />
      </v-list>
    </section>

    <section aria-labelledby="contribute-cite" class="mt-8">
      <h2 id="contribute-cite" class="text-h5 mb-4">Contribute and cite</h2>
      <p>
        Help improve ATLAS by sharing case studies, proposing techniques, or correcting existing
        content. See <router-link to="/contribute">Contribute</router-link> for guidance.
      </p>
      <p class="mt-3">
        When referencing ATLAS, include the release you used, the relevant object IDs, and your
        access date. Link to a versioned page so readers can find the same content.
      </p>
      <p class="mt-3">Suggested citation format:</p>
      <blockquote class="citation my-3 pa-4">
        MITRE. ATLAS: Adversarial Threat Landscape for Artificial-Intelligence Systems. Release
        [version]. https://atlas.mitre.org/v/[version]. Accessed [date].
      </blockquote>
      <p>See the <router-link to="/terms">Terms of Use</router-link> for licensing information.</p>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import PageSectionTitle from '@/components/PageSectionTitle.vue'
import { ATLAS_DATA_GITHUB_URL } from '@/config/env'
import { constructReleaseArtifactUrl } from '@/assets/tools.js'
import { useMain } from '@/stores/main'

const store = useMain()
const latestVersion = computed(() => String(store.getCanonicalLatestVersion || '').trim())
// Unversioned navigation loads the latest data rather than retaining a historical release.
const matrixRoute = computed(() =>
  store.getFirstMatrixId ? `/matrices/${store.getFirstMatrixId}` : '/'
)

function releaseAssetUrl(filename) {
  return constructReleaseArtifactUrl(filename, latestVersion.value)
}

const downloadGroups = computed(() => [
  {
    title: 'YAML — source data',
    description: 'The complete ATLAS dataset for parsing and integration with your own tools.',
    files: [{ filename: `ATLAS-${latestVersion.value}.yaml`, label: 'Complete dataset' }],
  },
  {
    title: 'STIX 2.1 — threat intelligence integration',
    description:
      'Choose ATLAS alone or a bundle with ATT&CK Enterprise. Realized variants filter techniques to the realized maturity level.',
    files: [
      { filename: 'stix-atlas.json', label: 'ATLAS' },
      { filename: 'stix-atlas-attack-enterprise.json', label: 'ATLAS + ATT&CK Enterprise' },
      { filename: 'stix-atlas-realized.json', label: 'ATLAS — realized' },
      {
        filename: 'stix-atlas-realized-attack-enterprise.json',
        label: 'ATLAS + ATT&CK Enterprise — realized',
      },
    ],
  },
  {
    title: 'Excel — spreadsheet analysis',
    description: 'Download the combined workbook or individual workbooks for each content type.',
    files: [
      { filename: 'excel-atlas.xlsx', label: 'Combined workbook' },
      { filename: 'excel-atlas-case-studies.xlsx', label: 'Case studies' },
      { filename: 'excel-atlas-entities.xlsx', label: 'Entities' },
      { filename: 'excel-atlas-software.xlsx', label: 'Software' },
      { filename: 'excel-atlas-matrices.xlsx', label: 'Matrices' },
      { filename: 'excel-atlas-mitigations.xlsx', label: 'Mitigations' },
      { filename: 'excel-atlas-tactics.xlsx', label: 'Tactics' },
      { filename: 'excel-atlas-techniques.xlsx', label: 'Techniques' },
    ],
  },
])
</script>

<style scoped>
.getting-started p,
.citation {
  line-height: 1.7;
}
.citation {
  border-inline-start: 3px solid rgb(var(--v-theme-primary));
  background: rgb(var(--v-theme-surface));
  overflow-wrap: anywhere;
}
.getting-started :deep(.v-list-item-subtitle) {
  white-space: normal;
  -webkit-line-clamp: unset;
  overflow-wrap: anywhere;
}
</style>
