<template>
  <v-img :src="theme.global.current.value.dark ? lightLogo : darkLogo" alt="MITRE ATLAS" />
</template>

<script setup>
import { useTheme } from 'vuetify'
import lightLogo from '@/assets/graphics/MITRE_ATLAS_light.svg'
import darkLogo from '@/assets/graphics/MITRE_ATLAS_dark.svg'

const theme = useTheme()
</script>
