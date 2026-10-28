import { reactive, ref } from 'vue'

/** Reflect only parents with children available under the current matrix filters. */
export function getMatrixVisibility(tactics, isExpanded) {
  const states = tactics.flatMap((tactic) =>
    (tactic.techniques || [])
      .filter((technique) => technique.subtechniques?.length)
      .map((technique) => isExpanded(tactic.id, technique.id))
  )
  if (!states.length) return 'none'
  if (states.every(Boolean)) return 'expand'
  if (states.every((expanded) => !expanded)) return 'collapse'
  return 'mixed'
}

/** Expansion is independent of layout and survives temporary filtering of rows. */
export function createMatrixExpansion() {
  const defaultExpanded = ref(false)
  const overrides = reactive(new Map())
  const keyFor = (tacticId, techniqueId) => JSON.stringify([tacticId, techniqueId])

  function isExpanded(tacticId, techniqueId) {
    return overrides.get(keyFor(tacticId, techniqueId)) ?? defaultExpanded.value
  }

  function toggle(tacticId, techniqueId) {
    overrides.set(keyFor(tacticId, techniqueId), !isExpanded(tacticId, techniqueId))
  }

  function setAll(expanded) {
    defaultExpanded.value = expanded
    overrides.clear()
  }

  return { isExpanded, toggle, setAll }
}
