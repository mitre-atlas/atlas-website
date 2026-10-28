<template>
  <v-menu>
    <template #activator="{ props }">
      <v-btn color="inherit" v-bind="props" append-icon="mdi-menu-down">
        <template #prepend>
          <img v-if="image" :src="image" width="24" height="24" class="dropdown-image" alt="" />
          <v-icon v-else :icon="icon" size="24" />
        </template>
        {{ title }}
      </v-btn>
    </template>
    <v-list density="default" class="case-study-dropdown-list">
      <v-list-item
        v-for="(item, index) in items"
        :key="item.title"
        :value="index"
        :title="item.title"
        :href="item.href"
        :target="item.target"
        :rel="item.rel"
        :prepend-icon="item.icon"
        @click="item.action"
      >
        <template v-if="item.image" #prepend>
          <img :src="item.image" width="24" height="24" class="dropdown-image" alt="" />
        </template>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  icon: String,
  image: String,
  items: { type: Array, required: true },
})
</script>

<style scoped>
.case-study-dropdown-list {
  --v-list-prepend-gap: 8px;
}

.dropdown-image {
  display: block;
  object-fit: contain;
}
</style>
