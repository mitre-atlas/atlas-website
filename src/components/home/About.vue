<template>
  <v-container class="home-panel about-panel" style="max-width: 750px">
    <v-row align="center" justify="center">
      <v-col>
        <v-card flat color="transparent">
          <v-card-title class="d-flex ga-5 justify-center">
            <AtlasSymbol style="max-width: 80px" />
            <AtlasWordmark max-width="400px" />
          </v-card-title>
          <v-card-text>
            <div class="about-description" style="font-size: 16px; margin-top: 40px">
              ATLAS is a globally accessible, living knowledge base of adversary tactics and techniques involving AI, including attacks against AI-enabled systems, abuse or manipulation of AI capabilities, and harmful autonomous behavior materially enabled by AI. ATLAS is based on empirical evidence from observations of real-world attacks as well as realistic demonstrations from AI red teams and security groups.
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
    <v-row align="center" justify="center">
      <v-col>
        <v-row>
          <v-col>
            <div class="text-center" style="font-size: 18px">
              Ready to Learn More?
            </div>
          </v-col>
        </v-row>
        <v-row justify="center">
          <v-col v-for="link in quickLinks" :key="link.title" :cols="linkColumnsOnMobile">
            <v-btn
              :prepend-icon="link.icon"
              rounded="xl"
              variant="outlined"
              :density="densityOnMobile"
              color="link"
              :class="`text-none ${smAndUp ? 'text-body-1' : 'text-body-2'}`"
              :size="linkSizeOnMobile"
              :to="link.link"
              block
              >{{ link.title }}</v-btn
            >
          </v-col>
        </v-row>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { computed } from 'vue'
import AtlasWordmark from '@/components/AtlasWordmark.vue'
import AtlasSymbol from '@/components/AtlasSymbol.vue'
import { useDisplay } from 'vuetify'

const { smAndUp, mdAndUp } = useDisplay()

// Quick links
const linkSizeOnMobile = computed(() => (mdAndUp.value ? 'large' : 'small'))
const linkColumnsOnMobile = computed(() => (mdAndUp.value ? 3 : 7))
const densityOnMobile = computed(() => (mdAndUp.value ? 'compact' : 'default'))

const quickLinks = [
  {
    icon: 'mdi-database',
    title: 'ATLAS Data',
    link: '/resources/info',
  },
  {
    icon: 'mdi-school',
    title: 'AI Security 101',
    link: '/resources/ai-security-101',
  },
  {
    icon: 'mdi-help-circle',
    title: 'ATLAS Glossary',
    link: { name: 'Glossary' },
  },
]
</script>

<style scoped>
.about-panel {
  color: rgb(var(--v-theme-on-background));
}

.about-description {
  color: rgb(var(--v-theme-on-background));
  line-height: 1.75;
  text-align: start;
}
</style>
