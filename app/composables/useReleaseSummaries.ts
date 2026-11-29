/**
 * `GET /api/downloads`: version and latest build of every registry project with a `sandrone` key. Never fails
 * because Sandrone does (per-project errors come back as `{ key, error: true }`), so pages and content components
 * can use it without turning a Sandrone outage into a failed request. Shared fetch key: one request per render.
 */
export function useReleaseSummaries() {
  return useFetch<ReleaseSummary[]>('/api/downloads', { key: 'release-summaries', default: () => [] })
}
