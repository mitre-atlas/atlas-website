<template>
  <div
    ref="container"
    class="graph-container"
    :style="{ height: `${canvasHeight}px` }"
    :aria-label="label"
  >
    <div v-if="error" role="status" class="pa-4">
      The graph could not be laid out. Use List view to read the steps.
    </div>
    <VueFlow
      v-else
      :id="flowId"
      :nodes="nodes"
      :edges="edges"
      :nodes-draggable="false"
      :nodes-connectable="false"
      :elements-selectable="false"
      :selection-key-code="null"
      :zoom-on-scroll="false"
      :zoom-on-double-click="false"
      :pan-on-scroll="false"
      :prevent-scrolling="false"
      :min-zoom="0.2"
      :max-zoom="1.5"
      :default-viewport="{ x: 16, y: 16, zoom: 1 }"
      @pane-click="active = null"
    >
      <template #node-step="{ data }">
        <AttackChainStep
          :step="data.step"
          :references="references"
          :width="cardWidth"
          :active="active === data.step.id"
          @measure="measure"
          @activate="active = $event"
        >
          <Handle type="target" :position="direction === 'LR' ? Position.Left : Position.Top" />
          <Handle type="source" :position="direction === 'LR' ? Position.Right : Position.Bottom" />
        </AttackChainStep>
      </template>
      <template #edge-chain="edgeProps"><AttackChainEdge v-bind="edgeProps" /></template>
    </VueFlow>
    <div class="graph-controls" aria-label="Graph zoom controls">
      <v-btn
        icon="mdi-minus"
        size="small"
        variant="flat"
        aria-label="Zoom out"
        @click="zoomOut()"
      />
      <v-btn icon="mdi-plus" size="small" variant="flat" aria-label="Zoom in" @click="zoomIn()" />
      <v-btn size="small" variant="flat" @click="fitView({ padding: 0.1 })">Fit overview</v-btn>
      <v-btn size="small" variant="flat" prepend-icon="mdi-restore" @click="resetView"
        >Reset view</v-btn
      >
    </div>
    <span class="graph-help">Drag the background to pan · Use + / − to zoom</span>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { VueFlow, Handle, Position, MarkerType, useVueFlow } from '@vue-flow/core'
import ELK from 'elkjs/lib/elk.bundled.js'
import AttackChainStep from './AttackChainStep.vue'
import AttackChainEdge from './AttackChainEdge.vue'
import { createLayoutGraph, wrapGraph } from '@/assets/attackChainGraph'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/core/dist/theme-default.css'

const props = defineProps({
  component: Object,
  direction: String,
  wrap: Boolean,
  references: Array,
  flowId: String,
  label: String,
  compact: Boolean,
})
const { fitView, zoomIn, zoomOut, setViewport } = useVueFlow({ id: props.flowId })
const elk = new ELK()
const container = ref(null)
const availableWidth = ref(1000)
const cardWidth = computed(() => Math.min(440, Math.max(180, availableWidth.value - 136)))
const canvasHeight = ref(650)
const nodes = ref([])
const rawEdges = ref([])
const active = ref(null)
const error = ref(false)
const sizes = new Map()
let observer
let timer
let generation = 0
let disposed = false
const edges = computed(() =>
  rawEdges.value.map((edge) => ({
    ...edge,
    data: { ...edge.data, active: active.value === edge.source || active.value === edge.target },
  }))
)

function resetView() {
  setViewport({ x: 16, y: 16, zoom: 1 })
}
function measure(id, height) {
  if (sizes.get(id) === height) return
  sizes.set(id, height)
  schedule()
}
function schedule() {
  generation++
  clearTimeout(timer)
  timer = setTimeout(layout, 60)
}
async function layout() {
  const version = generation
  const horizontal = props.direction === 'LR'
  const width = cardWidth.value
  const heights = new Map(props.component.nodes.map((node) => [node.id, sizes.get(node.id) || 360]))
  try {
    const graph = await elk.layout(
      createLayoutGraph(props.component, width, heights, props.direction)
    )
    if (disposed || version !== generation) return
    let positions = new Map(graph.children.map((node) => [node.id, { x: node.x, y: node.y }]))
    let routes = new Map(
      graph.edges.map((edge) => {
        const section = edge.sections?.[0]
        return [
          edge.id,
          section ? [section.startPoint, ...(section.bendPoints || []), section.endPoint] : [],
        ]
      })
    )
    let height = graph.height
    if (horizontal && props.wrap) {
      const wrapped = wrapGraph(
        props.component,
        positions,
        heights,
        availableWidth.value - 32,
        width
      )
      positions = wrapped.positions
      routes = wrapped.routes
      height = wrapped.height
    }
    nodes.value = props.component.nodes.map((step) => ({
      id: step.id,
      type: 'step',
      position: positions.get(step.id),
      data: { step },
      sourcePosition: horizontal ? Position.Right : Position.Bottom,
      targetPosition: horizontal ? Position.Left : Position.Top,
    }))
    rawEdges.value = props.component.edges.map((edge) => ({
      ...edge,
      type: 'chain',
      markerEnd: { type: MarkerType.ArrowClosed, color: '#7893aa', width: 18, height: 18 },
      data: { points: routes.get(edge.id) },
    }))
    canvasHeight.value = Math.max(
      420,
      props.compact
        ? Math.min(height + 90, 600)
        : horizontal && !props.wrap
          ? Math.min(height + 90, 900)
          : height + 90
    )
    error.value = false
  } catch (reason) {
    if (disposed || version !== generation) return
    console.error('Attack chain layout failed', reason)
    error.value = true
  }
}
watch(
  () => [props.component, props.direction, props.wrap, props.compact],
  () => {
    resetView()
    schedule()
  }
)
onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    if (Math.abs(availableWidth.value - entry.contentRect.width) < 1) return
    availableWidth.value = entry.contentRect.width
    schedule()
  })
  observer.observe(container.value)
  schedule()
})
onBeforeUnmount(() => {
  disposed = true
  clearTimeout(timer)
  observer?.disconnect()
})
</script>

<style scoped>
.graph-container {
  position: relative;
  width: 100%;
  background-color: rgb(var(--v-theme-lightSilver));
  background-image: radial-gradient(#cad5df 1px, transparent 1px);
  background-size: 20px 20px;
  border-radius: 8px;
  overflow: hidden;
}
.graph-controls {
  position: absolute;
  bottom: 12px;
  left: 12px;
  display: flex;
  gap: 2px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid #d8e0e8;
  border-radius: 6px;
  padding: 3px;
  z-index: 5;
}
.graph-help {
  position: absolute;
  top: 6px;
  right: 10px;
  font-size: 11px;
  color: rgb(var(--v-theme-muted));
  pointer-events: none;
}
:deep(.vue-flow__handle) {
  opacity: 0;
  pointer-events: none;
}
:deep(.vue-flow__node) {
  -webkit-user-select: text;
  user-select: text;
  cursor: text;
}
</style>
