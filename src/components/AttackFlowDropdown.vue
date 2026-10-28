<template>
  <CaseStudyActionDropdown title="Attack Flow" icon="mdi-vector-polyline" :items="options" />
</template>

<script setup>
import { computed } from 'vue'
import { getLatestAttackFlowUrls } from '@/assets/attackFlow.js'
import CaseStudyActionDropdown from './CaseStudyActionDropdown.vue'

const props = defineProps({ study: { type: Object, required: true } })
const options = computed(() => {
  const urls = getLatestAttackFlowUrls(props.study.id)
  return [
    {
      title: 'View in the Attack Flow Builder',
      icon: 'mdi-open-in-new',
      href: urls.viewerUrl,
      target: '_blank',
      rel: 'noopener noreferrer',
    },
    {
      title: 'Download Attack Flow (.json)',
      icon: 'mdi-download',
      href: urls.downloadUrl,
    },
  ]
})
</script>
