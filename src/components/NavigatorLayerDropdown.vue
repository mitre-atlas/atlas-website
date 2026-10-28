<template>
  <CaseStudyActionDropdown title="Navigator Layer" :image="navigatorIcon" :items="options" />
</template>

<script setup>
import { computed } from 'vue'
import CaseStudyActionDropdown from './CaseStudyActionDropdown.vue'
import navigatorIcon from '@/assets/nav-layer-icon.png'
import {
  downloadNavigatorLayer,
  constructNavigatorLayerUrl,
  constructNavigatorUrlToLayer,
} from '@/assets/tools.js'

const props = defineProps({ study: { type: Object, required: true } })
const options = computed(() => [
  {
    title: 'View on ATLAS Navigator',
    icon: 'mdi-open-in-new',
    action: () =>
      window.open(
        constructNavigatorUrlToLayer(constructNavigatorLayerUrl(props.study.id)),
        '_blank',
        'noopener,noreferrer'
      ),
  },
  {
    title: 'Download Navigator Layer (.json)',
    icon: 'mdi-download',
    action: () => downloadNavigatorLayer(props.study.id),
  },
])
</script>
