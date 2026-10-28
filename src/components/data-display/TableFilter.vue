<template>
  <v-select
    :model-value="modelValue"
    clearable
    chips
    :label="label"
    :items="options"
    multiple
    hide-details
    @update:model-value="$emit('update:modelValue', $event || [])"
  />
</template>

<script setup>
defineProps({
  modelValue: { type: Array, default: () => [] },
  label: { type: String, required: true },
  options: { type: Array, default: () => [] },
})
defineEmits(['update:modelValue'])
</script>
