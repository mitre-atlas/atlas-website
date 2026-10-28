const API_COLLECTIONS = {
  tactic: 'tactics',
  technique: 'techniques',
  mitigation: 'mitigations',
  'case-study': 'case-studies',
  entity: 'entities',
  software: 'software',
}

export function adjacentReleases(releases, currentVersion) {
  // Release identifiers are numeric calendar versions. Numeric comparison also
  // handles unpadded months; do not depend on lexical or manifest ordering.
  const ordered = [...new Set(releases)].sort((a, b) =>
    b.localeCompare(a, undefined, { numeric: true })
  )
  const index = ordered.indexOf(currentVersion)
  if (index < 0) return []
  return [
    { direction: 'previous', version: ordered[index + 1] },
    { direction: 'newer', version: ordered[index - 1] },
  ].filter(({ version }) => version)
}

export function versionObjectRoute(route, version) {
  const path = String(route.path || '').replace(/^\/v\/[^/]+/, '') || '/'
  return { path: `/v/${encodeURIComponent(version)}${path}`, query: route.query, hash: route.hash }
}

export function createVersionNavigator({
  apiMode,
  loadManifest,
  indexUrl,
  fetch: fetchData = (...args) => fetch(...args),
}) {
  let indexPromise
  let manifestPromise
  const checks = new Map()
  async function loadIndex() {
    if (!indexPromise) {
      indexPromise = (async () => {
        const response = await fetchData(indexUrl)
        if (!response.ok) throw new Error('Unable to load object availability')
        const index = await response.json()
        if (!Array.isArray(index?.releases)) throw new Error('Invalid object availability index')
        return index.releases
      })().catch((error) => {
        indexPromise = undefined
        throw error
      })
    }
    return indexPromise
  }
  function hasApiObject(version, object) {
    const collection = API_COLLECTIONS[object['object-type']]
    if (!collection) return Promise.resolve(false)
    const key = `${version}/${collection}/${object.id}`
    if (!checks.has(key)) {
      const request = (async () => {
        const response = await fetchData(
          `/api/${encodeURIComponent(version)}/${collection}/${encodeURIComponent(object.id)}`
        )
        if (response.status === 404) return false
        if (!response.ok) throw new Error('Unable to check object availability')
        const result = await response.json()
        return result.id === object.id && result['object-type'] === object['object-type']
      })().catch((error) => {
        checks.delete(key)
        throw error
      })
      checks.set(key, request)
    }
    return checks.get(key)
  }
  return {
    async getAdjacentVersions(object, currentVersion) {
      if (!object?.id || !currentVersion) return []
      if (!apiMode) {
        const releases = await loadIndex()
        return adjacentReleases(
          releases.map((entry) => entry.release),
          currentVersion
        ).filter(({ version }) =>
          releases
            .find((entry) => entry.release === version)
            ?.objects?.[object['object-type']]?.includes(object.id)
        )
      }
      manifestPromise ||= Promise.resolve()
        .then(loadManifest)
        .catch((error) => {
          manifestPromise = undefined
          throw error
        })
      const entries = await manifestPromise
      const releases = entries
        .filter((entry) => entry.versions?.some((v) => v.path?.startsWith('v6/')))
        .map((entry) => String(entry.release))
      const neighbors = adjacentReleases(releases, currentVersion)
      const available = await Promise.all(
        neighbors.map(async (neighbor) => {
          try {
            return (await hasApiObject(neighbor.version, object)) ? neighbor : null
          } catch {
            // A failed check is not evidence of absence and is retried next time.
            return null
          }
        })
      )
      return available.filter(Boolean)
    },
  }
}
