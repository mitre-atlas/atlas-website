<template>
  <article
    ref="card"
    class="chain-step nodrag nopan"
    :class="{ 'chain-step--active': active }"
    :style="{ width: width ? `${width}px` : undefined }"
    tabindex="0"
    :aria-label="`${step.step || 'Step'}: ${technique.label || technique.name || step.technique}`"
    @focusin="$emit('activate', step.id)"
    @mouseenter="$emit('activate', step.id)"
    @mouseleave="$emit('activate', null)"
    @focusout="$emit('activate', null)"
  >
    <header>
      <div class="step-metadata">
        <span class="step-id">{{ step.step || 'Step' }}</span>
        <router-link
          v-if="step.tactic"
          :to="tactic.route || `/tactics/${step.tactic}`"
          class="tactic-badge"
          >{{ tactic.name || step.tactic }}</router-link
        >
      </div>
      <router-link :to="technique.route || `/techniques/${step.technique}`" class="step-title">{{
        technique.label || technique.name || step.technique
      }}</router-link>
    </header>
    <div class="step-description">
      <AtlasMarkdown :text="resolvedDescription.description" />
      <div v-if="resolvedDescription.citedReferences.length" class="step-references">
        <strong>Step references</strong>
        <ol>
          <li
            v-for="(reference, index) in resolvedDescription.citedReferences"
            :key="index"
            :value="resolvedDescription.citedReferenceNumbers[index]"
          >
            <a
              v-if="reference.url"
              :href="reference.url"
              target="_blank"
              rel="noopener noreferrer"
              >{{ getReferenceDisplayText(reference) }}</a
            >
            <span v-else>{{ getReferenceDisplayText(reference) }}</span>
          </li>
        </ol>
      </div>
    </div>
    <slot />
  </article>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import AtlasMarkdown from '@/components/AtlasMarkdown.vue'
import { useMain } from '@/stores/main'
import { getReferenceDisplayText } from '@/assets/tools'
import { usePageCitations } from '@/assets/pageCitations.js'

const resolveDescriptionCitations = usePageCitations()

const props = defineProps({
  step: { type: Object, required: true },
  references: { type: Array, default: () => [] },
  active: Boolean,
  width: Number,
})
const emit = defineEmits(['measure', 'activate'])
const store = useMain()
const technique = computed(() => store.getDataObjectById(props.step.technique) || {})
const tactic = computed(() => store.getDataObjectById(props.step.tactic) || {})
const resolvedDescription = computed(() =>
  resolveDescriptionCitations(props.step.description || '', props.references)
)
const card = ref(null)
let observer
onMounted(() => {
  observer = new ResizeObserver(() => {
    emit('measure', props.step.id, card.value.offsetHeight)
  })
  observer.observe(card.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<style scoped>
.chain-step {
  /* Non-draggable, non-selectable Vue Flow wrappers disable pointer events. */
  pointer-events: auto;
  -webkit-user-select: text;
  user-select: text;
  cursor: text;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  border: 1px solid #cbd5e1;
  border-top: 3px solid #537da5;
  border-radius: 10px;
  padding: 18px;
  box-shadow: 0 2px 5px #18344d0d;
  font-size: 14px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.chain-step--active,
.chain-step:focus-visible {
  outline: 2px solid #23669c;
  outline-offset: 2px;
}
header {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 7px;
  margin-bottom: 14px;
}
.step-metadata {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 100%;
}
.step-id {
  flex-shrink: 0;
  font: 600 12px monospace;
  color: rgb(var(--v-theme-muted));
}
.step-title {
  color: rgb(var(--v-theme-link));
  font-size: 16px;
  line-height: 1.4;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.step-title:hover,
.tactic-badge:hover {
  color: rgb(var(--v-theme-mediumNavy));
}
.chain-step a:focus-visible {
  outline: 2px solid #23669c;
  outline-offset: 3px;
}
.chain-step :deep(a) {
  cursor: pointer;
}
.tactic-badge {
  min-width: 0;
  background: rgb(var(--v-theme-backgroundBlue));
  color: rgb(var(--v-theme-link));
  border-radius: 4px;
  padding: 2px 7px;
  font-size: 12px;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.step-description :deep(p + p),
.step-description :deep(ul),
.step-description :deep(ol) {
  margin-top: 10px;
}
.step-description :deep(ul),
.step-description :deep(ol) {
  padding-left: 22px;
}
.step-description :deep(img) {
  max-width: 100%;
  height: auto;
}
.step-description :deep(pre),
.step-description :deep(table) {
  max-width: 100%;
  overflow: auto;
  display: block;
}
.step-references {
  margin-top: 14px;
  font-size: 12px;
}
</style>
