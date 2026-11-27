import { inject, provide } from 'vue'
import { resolveDescriptionCitations } from './citations.js'

const pageCitationsKey = Symbol('pageCitations')

export function providePageCitations(registry) {
  provide(pageCitationsKey, registry)
}

export function usePageCitations() {
  const registry = inject(pageCitationsKey, null)
  return (description, references) =>
    registry
      ? registry.value.resolve(description, references)
      : resolveDescriptionCitations(description, references)
}
