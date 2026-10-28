<template>
  <BaseEdge
    :id="id"
    :path="roundedPath(data.points)"
    :marker-end="markerEnd"
    :style="{ stroke: data.active ? '#155d96' : '#7893aa', strokeWidth: data.active ? 3 : 2 }"
  />
</template>

<script setup>
import { BaseEdge } from '@vue-flow/core'
import { roundedPath } from '@/assets/attackChainGraph'
defineProps({ id: String, data: Object, markerEnd: String })
</script>
