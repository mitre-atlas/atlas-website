<template>
  <div class="pb-4">
    <span class="font-weight-bold d-inline-flex align-center mr-1">
      <v-tooltip :text="getAtlasGroupDescription(field)" location="top" max-width="260">
        <template #activator="{ props }">
          <v-icon
            v-bind="props"
            icon="mdi-information-outline"
            size="small"
            class="mr-1"
            tabindex="0"
            :aria-label="`About ${label}`"
          />
        </template>
      </v-tooltip>
      {{ label }}:
    </span>
    <template v-for="(entity, index) in entities" :key="entity.object.id">
      <span v-if="index > 0">, </span>
      <span>
        <router-link :to="entity.object.route">{{ entity.object.name }}</router-link>
        <ActivityPurposeIcon
          v-for="purpose in entity.purposes"
          :key="purpose"
          :purpose="purpose"
          class="ml-2"
        />
      </span>
    </template>
    <template v-if="study[field]">
      <span v-if="entities.length">, </span>
      <span>{{ study[field] }}</span>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useMain } from '@/stores/main'
import ActivityPurposeIcon from './ActivityPurposeIcon.vue'
import { getAtlasGroupDescription } from '@/config/atlasTermCatalog'

import { getCaseStudyParticipants } from '@/assets/caseStudyParticipants'

const props = defineProps({ study: Object, field: { type: String, default: 'actor' } })
const mainStore = useMain()
const label = computed(() => (props.field === 'reporter' ? 'Reporter' : 'Actor'))
const entities = computed(() =>
  getCaseStudyParticipants(mainStore.getRelationshipSections(props.study), props.field)
)
</script>
