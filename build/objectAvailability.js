import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import yaml from 'js-yaml'

export const AVAILABILITY_FILE = 'atlas-object-availability.json'

export async function generateObjectAvailability(dataDirectory) {
  const manifest = yaml.load(await readFile(resolve(dataDirectory, 'manifest.yaml'), 'utf8'))
  const releases = []
  // Process one release at a time; full historical exports never reach the browser.
  for (const entry of manifest) {
    const path = entry.versions?.find((version) => version.path?.startsWith('v6/'))?.path
    if (!entry.release || !path) continue
    const data = yaml.load(await readFile(resolve(dataDirectory, path), 'utf8'))
    const objects = {}
    for (const collection of [
      'tactics',
      'techniques',
      'mitigations',
      'case-studies',
      'entities',
      'software',
    ]) {
      for (const object of Object.values(data[collection] || {})) {
        ;(objects[object['object-type']] ||= []).push(object.id)
      }
    }
    releases.push({ release: String(entry.release), objects })
  }
  return { releases }
}

export function objectAvailabilityPlugin() {
  let directory
  let basePath
  let cached
  const load = () =>
    (cached ||= generateObjectAvailability(directory).catch((error) => {
      cached = undefined
      throw error
    }))
  return {
    name: 'atlas-object-availability',
    configResolved(config) {
      directory = resolve(config.publicDir, 'atlas-data/dist')
      basePath = new URL(config.base, 'http://localhost').pathname
    },
    async generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: AVAILABILITY_FILE,
        source: JSON.stringify(await load()),
      })
    },
    configureServer(server) {
      server.watcher.on('all', (_event, path) => {
        if (path.startsWith(directory)) cached = undefined
      })
      server.middlewares.use(async (request, response, next) => {
        const path = request.url?.split('?')[0]
        if (path !== `/${AVAILABILITY_FILE}` && path !== `${basePath}${AVAILABILITY_FILE}`)
          return next()
        try {
          const index = await load()
          response.setHeader('Content-Type', 'application/json')
          response.end(JSON.stringify(index))
        } catch (error) {
          next(error)
        }
      })
    },
  }
}
