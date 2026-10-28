<template>
  <div
    class="markdown-content atlas-markdown"
    :class="{ 'atlas-markdown--dark': theme.global.current.value.dark }"
    v-html="rendered"
  />
</template>

<script setup>
import { computed, inject } from 'vue'
import { useMain } from '@/stores/main'
import { useTheme } from 'vuetify'

const props = defineProps({ text: { type: String, default: '' } })
const markdown = inject('markdownit')
const store = useMain()
const theme = useTheme()

const techniquePalette = [
  'red',
  'purple',
  'orange',
  'pink',
  'teal',
  'blue',
  'green',
  'gray',
  'amber',
  'violet',
  'cyan',
  'lime',
  'indigo',
  'rose',
  'emerald',
  'brown',
]

function techniqueColor(id) {
  // FNV-1a keeps each ID's palette choice stable across pages and themes.
  let hash = 2166136261
  for (let i = 0; i < id.length; i++) {
    hash = Math.imul(hash ^ id.charCodeAt(i), 16777619)
  }
  return techniquePalette[(hash >>> 0) % techniquePalette.length]
}

// Edge breaks can be inside nested technique elements as well as the example itself.
function trimExampleEdge(element, fromStart) {
  const children = [...element.childNodes]
  if (!fromStart) children.reverse()
  for (const node of children) {
    if (node.nodeType === Node.TEXT_NODE) {
      node.textContent = fromStart ? node.textContent.trimStart() : node.textContent.trimEnd()
      if (node.textContent) return true
      node.remove()
    } else if (node.nodeName === 'BR') {
      node.remove()
    } else if (node.nodeName === 'ATLAS-TECHNIQUE') {
      if (trimExampleEdge(node, fromStart)) return true
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      return true
    }
  }
  return false
}

const rendered = computed(() => {
  const template = document.createElement('template')
  template.innerHTML = markdown.render(props.text)
  // Older releases contain presentation CSS; layout and colors belong to the site.
  for (const element of template.content.querySelectorAll('[style]')) {
    element.removeAttribute('style')
  }
  for (const example of template.content.querySelectorAll('atlas-example')) {
    example.classList.add('atlas-example')
    trimExampleEdge(example, true)
    trimExampleEdge(example, false)
  }
  for (const span of template.content.querySelectorAll('atlas-technique[id]')) {
    const id = span.getAttribute('id')
    // The authored ID identifies a technique, not a unique document anchor.
    span.removeAttribute('id')
    span.setAttribute('data-atlas-technique', id)
    const technique = store.getDataObjectById(id)
    span.classList.add('atlas-technique-annotation')
    span.setAttribute('tabindex', '0')
    const color = techniqueColor(id)
    span.classList.add(`atlas-annotation-color-${color}`)
    const label = document.createElement(technique?.route ? 'a' : 'span')
    label.className = 'atlas-technique-label'
    label.textContent = technique ? `${id} · ${technique.label || technique.name}` : id
    span.setAttribute('aria-label', label.textContent)
    if (technique?.route) label.setAttribute('href', technique.route)
    span.prepend(label)
  }
  return template.innerHTML
})
</script>

<style>
.atlas-markdown {
  --atlas-color-red: 153, 27, 27;
  --atlas-color-purple: 107, 33, 168;
  --atlas-color-orange: 154, 52, 18;
  --atlas-color-pink: 157, 23, 77;
  --atlas-color-teal: 17, 94, 89;
  --atlas-color-blue: 30, 64, 175;
  --atlas-color-green: 22, 101, 52;
  --atlas-color-gray: 55, 65, 81;
  --atlas-color-amber: 113, 63, 18;
  --atlas-color-violet: 91, 33, 182;
  --atlas-color-cyan: 21, 94, 117;
  --atlas-color-lime: 63, 98, 18;
  --atlas-color-indigo: 55, 48, 163;
  --atlas-color-rose: 159, 18, 57;
  --atlas-color-emerald: 6, 95, 70;
  --atlas-color-brown: 109, 76, 65;
}
.atlas-markdown--dark {
  --atlas-color-red: 252, 165, 165;
  --atlas-color-purple: 216, 180, 254;
  --atlas-color-orange: 253, 186, 116;
  --atlas-color-pink: 249, 168, 212;
  --atlas-color-teal: 94, 234, 212;
  --atlas-color-blue: 147, 197, 253;
  --atlas-color-green: 134, 239, 172;
  --atlas-color-gray: 209, 213, 219;
  --atlas-color-amber: 253, 230, 138;
  --atlas-color-violet: 196, 181, 253;
  --atlas-color-cyan: 103, 232, 249;
  --atlas-color-lime: 190, 242, 100;
  --atlas-color-indigo: 165, 180, 252;
  --atlas-color-rose: 253, 164, 175;
  --atlas-color-emerald: 110, 231, 183;
  --atlas-color-brown: 215, 181, 158;
}
.atlas-markdown .atlas-example {
  display: block;
  max-width: 100%;
  margin: 1rem 0;
  padding: 1rem;
  font-family: monospace;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  border: 1px solid rgba(var(--v-theme-on-surface), 0.3);
  border-radius: 6px;
}
.atlas-markdown .atlas-technique-annotation {
  position: relative;
  color: rgb(var(--atlas-annotation-color));
  background: color-mix(
    in srgb,
    rgb(var(--atlas-annotation-color)) 10%,
    rgb(var(--v-theme-surface))
  );
  border-bottom: 2px solid rgba(var(--atlas-annotation-color), 0.7);
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}
.atlas-technique-label {
  position: absolute;
  bottom: 100%;
  left: 0;
  z-index: 10;
  width: max-content;
  max-width: min(360px, 80vw);
  white-space: normal;
  visibility: hidden;
  opacity: 0;
  pointer-events: none;
  font:
    600 0.75rem / 1.5 Roboto,
    sans-serif;
  color: rgb(var(--v-theme-on-surface));
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--atlas-annotation-color), 0.7);
  border-radius: 4px;
  padding: 1px 5px;
  margin: 0;
  vertical-align: baseline;
}
.atlas-technique-annotation:hover > .atlas-technique-label,
.atlas-technique-annotation:focus-within > .atlas-technique-label {
  visibility: visible;
  opacity: 1;
  pointer-events: auto;
}
.atlas-technique-annotation:focus-visible {
  outline: 2px solid rgb(var(--v-theme-link));
  outline-offset: 2px;
}
.atlas-technique-label:hover {
  text-decoration: underline;
}
.atlas-annotation-color-red {
  --atlas-annotation-color: var(--atlas-color-red);
}
.atlas-annotation-color-purple {
  --atlas-annotation-color: var(--atlas-color-purple);
}
.atlas-annotation-color-orange {
  --atlas-annotation-color: var(--atlas-color-orange);
}
.atlas-annotation-color-pink {
  --atlas-annotation-color: var(--atlas-color-pink);
}
.atlas-annotation-color-teal {
  --atlas-annotation-color: var(--atlas-color-teal);
}
.atlas-annotation-color-blue {
  --atlas-annotation-color: var(--atlas-color-blue);
}
.atlas-annotation-color-green {
  --atlas-annotation-color: var(--atlas-color-green);
}
.atlas-annotation-color-gray {
  --atlas-annotation-color: var(--atlas-color-gray);
}
.atlas-annotation-color-amber {
  --atlas-annotation-color: var(--atlas-color-amber);
}
.atlas-annotation-color-violet {
  --atlas-annotation-color: var(--atlas-color-violet);
}
.atlas-annotation-color-cyan {
  --atlas-annotation-color: var(--atlas-color-cyan);
}
.atlas-annotation-color-lime {
  --atlas-annotation-color: var(--atlas-color-lime);
}
.atlas-annotation-color-indigo {
  --atlas-annotation-color: var(--atlas-color-indigo);
}
.atlas-annotation-color-rose {
  --atlas-annotation-color: var(--atlas-color-rose);
}
.atlas-annotation-color-emerald {
  --atlas-annotation-color: var(--atlas-color-emerald);
}
.atlas-annotation-color-brown {
  --atlas-annotation-color: var(--atlas-color-brown);
}
</style>
