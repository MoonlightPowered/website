import type { ReleaseSummary } from '#shared/types/sandrone'

/**
 * Version and latest build of every registry project with a `sandrone` key. Failures are per project
 * (`{ key, error: true }`); the response itself never fails because Sandrone does.
 */
export default defineEventHandler(async (event): Promise<ReleaseSummary[]> => {
  const projects = (await registryProjects(event)).filter(project => project.sandrone)

  return Promise.all(projects.map(async (project): Promise<ReleaseSummary> => {
    try {
      const release = await getProjectRelease(project.sandrone!)
      const build = release?.latest
      return {
        key: project.key,
        version: release?.version?.key ?? null,
        build: build
          ? { number: build.number, channel: build.channel, createdAt: build.createdAt, artifactVersion: build.artifactVersion }
          : null
      }
    } catch (error) {
      console.warn(`[downloads] Sandrone unavailable for ${project.sandrone}: ${error instanceof Error ? error.message : String(error)}`)
      return { key: project.key, error: true }
    }
  }))
})
