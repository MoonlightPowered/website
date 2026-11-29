export type ProjectReleaseState = 'ok' | 'no-sandrone' | 'not-in-catalogue' | 'no-builds' | 'unavailable'

type ReleaseTarget = string | Pick<Project, 'key' | 'sandrone'>

/** The `reason` that `/api/downloads/[project]` puts in an error's `data`. */
function errorReason(error: unknown): string | undefined {
  const value = error as { data?: { data?: { reason?: unknown }, reason?: unknown, statusMessage?: unknown }, statusMessage?: unknown } | null
  const reason = value?.data?.data?.reason ?? value?.data?.reason
  if (typeof reason === 'string') return reason
  const message = value?.data?.statusMessage ?? value?.statusMessage
  return message === 'Project not in catalogue' ? 'not-in-catalogue' : undefined
}

/**
 * Latest release of a registry project from `/api/downloads/<key>`, plus the state the downloads page shows.
 * Pass the registry project (no request is made when it has no `sandrone` key) or just its key. Never throws:
 * a failing Sandrone ends up as `state: 'unavailable'`.
 */
export async function useProjectRelease(target: MaybeRefOrGetter<ReleaseTarget>) {
  const key = computed(() => {
    const value = toValue(target)
    return typeof value === 'string' ? value : value.key
  })
  const enabled = computed(() => {
    const value = toValue(target)
    return typeof value === 'string' || Boolean(value.sandrone)
  })

  const { data: release, error, status, refresh } = await useFetch<ProjectRelease>(() => `/api/downloads/${key.value}`, {
    key: computed(() => `release:${key.value}`),
    immediate: enabled.value,
    watch: false
  })

  const state = computed<ProjectReleaseState>(() => {
    if (!enabled.value) return 'no-sandrone'
    if (error.value) {
      const reason = errorReason(error.value)
      if (reason === 'not-in-catalogue') return 'not-in-catalogue'
      if (reason === 'not-found') return 'no-sandrone'
      return 'unavailable'
    }
    if (!release.value) return 'unavailable'
    return release.value.latest ? 'ok' : 'no-builds'
  })

  return { release, state, status, refresh }
}
