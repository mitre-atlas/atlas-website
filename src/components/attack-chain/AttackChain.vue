<template>
  <div class="attack-chain-container">
    <AttackChainContent
      v-if="!fullscreen"
      ref="inlineContent"
      v-model:view="view"
      v-model:direction="direction"
      v-model:wrap="wrap"
      :study="study"
      :compact="compact"
      @fullscreen="fullscreen = true"
    />
    <v-dialog
      v-model="fullscreen"
      fullscreen
      scrollable
      :aria-labelledby="titleId"
      transition="dialog-bottom-transition"
      @after-leave="inlineContent?.focusFullscreenButton()"
    >
      <v-card>
        <v-toolbar density="comfortable">
          <v-toolbar-title :id="titleId"
            >Attack chain — {{ study.name || study.id }}</v-toolbar-title
          >
          <v-btn prepend-icon="mdi-fullscreen-exit" @click="fullscreen = false">Close</v-btn>
        </v-toolbar>
        <v-card-text class="fullscreen-content">
          <AttackChainContent
            v-if="fullscreen"
            v-model:view="view"
            v-model:direction="direction"
            v-model:wrap="wrap"
            :study="study"
            fullscreen
          />
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { getCurrentInstance, ref } from 'vue'
import AttackChainContent from './AttackChainContent.vue'

defineProps({ study: { type: Object, required: true }, compact: Boolean })
const titleId = `attack-chain-dialog-${getCurrentInstance().uid}`
const fullscreen = ref(false)
const inlineContent = ref(null)
const view = ref('graph')
const direction = ref('TB')
const wrap = ref(true)
</script>

<style scoped>
.attack-chain-container {
  width: 100%;
  min-width: 0;
}
.fullscreen-content {
  padding: 12px 24px;
}
@media (max-width: 600px) {
  .fullscreen-content {
    padding: 12px;
  }
}
</style>
