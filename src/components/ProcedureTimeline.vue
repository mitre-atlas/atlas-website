<template>
  <AttackChain :study="study" :compact="compact" />
</template>

<script setup>
import { defineAsyncComponent } from 'vue'

defineProps({ study: { type: Object, required: true }, compact: Boolean })
const AttackChain = defineAsyncComponent(() => import('./attack-chain/AttackChain.vue'))
</script>
