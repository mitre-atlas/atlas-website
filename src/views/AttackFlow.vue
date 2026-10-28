<template>
  <div>
    <PageSectionTitle :pageTitle="title" />

    <p>
      ATLAS is now available in
      <a href="https://center-for-threat-informed-defense.github.io/attack-flow/">Attack Flow</a>!
      You can now use the
      <a :href="ATTACK_FLOW_BUILDER_URL">Attack Flow Builder</a>
      to build Flows using ATLAS TTPs.
    </p>

    <p>
      The Attack Flow project helps defenders move from tracking individual adversary behaviors to
      tracking the sequences of behaviors that adversaries employ to move towards their goals. By
      looking at combinations of behaviors, defenders learn the relationships between them: how some
      techniques set up other techniques, or how adversaries handle uncertainty and recover from
      failure. The project supports a wide variety of use cases: from blue team to red team, from
      manual analysis to autonomous response, and from front-line worker to the C-suite. Attack Flow
      provides a common language and toolset for describing complex, adversarial behavior.
    </p>

    <p class="mt-6">
      Attack Flows for ATLAS case studies are automatically generated from attack chains. These
      generated flows include only actions, each representing a step in the attack chain, with
      connections preserving the documented sequence and branches.
    </p>

    <p class="mt-3">
      Custom flows can include additional Attack Flow elements to capture richer context.
      The embedded flow below expands on the
      <router-link :to="openClawRoute">OpenClaw Command & Control via Prompt Injection</router-link>
      case study, illustrating how those additional elements can complement the actions in an attack
      chain.
    </p>

    <div class="tool-embed-actions">
      <VAtlasBtnSecondary
        :href="openClawFlowUrl"
        target="_blank"
        rel="noopener noreferrer"
        append-icon="mdi-open-in-new"
        class="tool-embed-action"
      >
        Open OpenClaw Attack Flow full screen
      </VAtlasBtnSecondary>
    </div>
    <iframe
      :src="openClawFlowUrl"
      title="Custom OpenClaw Attack Flow example"
      class="tool-embed"
      allowfullscreen
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import PageSectionTitle from '@//components/PageSectionTitle.vue'
import { SHORT_NAME } from '@/config/env'
import { ATTACK_FLOW_BUILDER_URL } from '@/assets/attackFlow.js'

const title = ref(SHORT_NAME + ' in Attack Flow')
const openClawRoute = '/studies/AML.CS0051'
const openClawViewer = new URL(ATTACK_FLOW_BUILDER_URL)
openClawViewer.searchParams.set(
  'src',
  'https://center-for-threat-informed-defense.github.io/attack-flow/corpus/OpenClaw.afb'
)
const openClawFlowUrl = openClawViewer.href
</script>
