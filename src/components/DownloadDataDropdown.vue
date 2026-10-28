<template>
  <CaseStudyActionDropdown title="Download Data" icon="mdi-download" :items="options" />
</template>

<script setup>
import { downloadStudyFile, downloadNavigatorLayer } from '@/assets/tools.js'
import CaseStudyActionDropdown from './CaseStudyActionDropdown.vue'
import { useMain } from '@/stores/main'
import { formatCaseStudyParticipants } from '@/assets/caseStudyParticipants'
import { computed } from 'vue'
import { getLatestAttackFlowUrls } from '@/assets/attackFlow.js'
import navigatorIcon from '@/assets/nav-layer-icon.png'

const mainStore = useMain()

const { study } = defineProps([
  /**
   * Data object type (e.g. tactics)
   * @type {Object}
   */
  'study',
])

const options = computed(() => [
  {
    title: 'PowerPoint (.pptx)',
    icon: 'mdi-file-powerpoint-box-outline',
    action: () => downloadPPT(),
  },
  {
    title: 'Raw data (.yaml)',
    icon: 'mdi-file',
    action: () => downloadStudyFile({ study: study }, study.id),
  },
  {
    title: 'Navigator Layer (.json)',
    image: navigatorIcon,
    action: () => downloadNavigatorLayer(study.id),
  },
  {
    title: 'Attack Flow (.json)',
    icon: 'mdi-vector-polyline',
    href: getLatestAttackFlowUrls(study.id).downloadUrl,
  },
])

async function downloadPPT() {
  const { makePPT } = await import('@/assets/powerpointFunctions.js')
  const sections = mainStore.getRelationshipSections(study)
  makePPT({
    ...study,
    actor: formatCaseStudyParticipants(study, sections, 'actor'),
    reporter: formatCaseStudyParticipants(study, sections, 'reporter'),
    attack_chain: (study.attack_chain || []).map((procedure) => ({
      ...procedure,
      techniqueObject: mainStore.getDataObjectById(procedure.technique),
    })),
  })
}
</script>
