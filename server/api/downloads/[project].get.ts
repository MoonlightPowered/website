import type { ProjectRelease } from '#shared/types/sandrone'

/**
 * Latest release of one registry project (website key). 404 when the key is unknown or the project has no
 * `sandrone` key, 404 `Project not in catalogue` when Sandrone does not know it, 503 when Sandrone fails and
 * nothing is cached (a cached entry is served stale instead, see `getProjectRelease`).
 */
export default defineEventHandler(async (event): Promise<ProjectRelease> => {
  const key = getRouterParam(event, 'project') ?? ''
  const project = await registryProject(event, key)
  if (!project?.sandrone) {
    throw createError({ statusCode: 404, statusMessage: 'Project not found', data: { reason: 'not-found' } })
  }

  let release: ProjectRelease | null
  try {
    release = await getProjectRelease(project.sandrone)
  } catch (error) {
    console.warn(`[downloads] Sandrone unavailable for ${project.sandrone}: ${error instanceof Error ? error.message : String(error)}`)
    throw createError({ statusCode: 503, statusMessage: 'Sandrone unavailable', data: { reason: 'unavailable' } })
  }

  if (!release) {
    throw createError({ statusCode: 404, statusMessage: 'Project not in catalogue', data: { reason: 'not-in-catalogue' } })
  }
  return release
})
