import type { Build, GitRepository, Java, ProjectRelease, SandroneProjectType, Support } from '#shared/types/sandrone'
import { pickDefaultVersion } from '#shared/utils/versions'
import { gql } from './graphql'
import { sandroneGraphql } from './sandrone'

/*
 * The latest release of a Sandrone project, cached in Nitro's `cache` storage.
 *
 * Queries are derived from Sandrone UI's `PROJECT_QUERY` (without families) and `DOWNLOAD_BUILDS_QUERY` (only the
 * `newest` and `recommended` aliases, without the history), so the default version is the one the build explorer
 * shows.
 */

const JAVA_FIELDS = `
  fragment JavaFields on Java {
    version { minimum }
    flags { recommended }
  }
`

const BUILD_FIELDS = `
  fragment BuildFields on Build {
    id
    number
    createdAt
    channel
    artifactVersion
    commits { sha message url }
    downloads { name size url checksums { sha256 } }
  }
`

export interface ReleaseProjectVersion {
  key: string
  support: Support
  builds: { totalCount: number } | null
}

export interface ReleaseProjectQuery {
  project: {
    key: string
    name: string
    type: SandroneProjectType
    gitRepository: GitRepository | null
    versions: { totalCount: number, nodes: ReleaseProjectVersion[] } | null
  } | null
}

/** `project` is `null` when the key does not exist. Versions newest (created) first, each with its build count. */
export const RELEASE_PROJECT_QUERY = gql<ReleaseProjectQuery, { key: string, first: number }>`
  query ReleaseProject($key: String!, $first: Int!) {
    project(key: $key) {
      key
      name
      type
      gitRepository { forge name url }
      versions(first: $first, orderBy: { direction: DESC }) {
        totalCount
        nodes {
          key
          support { status end }
          builds(first: 1) { totalCount }
        }
      }
    }
  }
`

export interface ReleaseBuildsQuery {
  project: {
    version: {
      key: string
      support: Support
      java: Java | null
      family: { java: Java } | null
      newest: { nodes: Build[] } | null
      recommended: { nodes: Build[] } | null
    } | null
  } | null
}

/** Newest build and newest `RECOMMENDED` build of one version. */
export const RELEASE_BUILDS_QUERY = gql<ReleaseBuildsQuery, { project: string, version: string }>`
  query ReleaseBuilds($project: String!, $version: String!) {
    project(key: $project) {
      version(key: $version) {
        key
        support { status end }
        java { ...JavaFields }
        family { java { ...JavaFields } }
        newest: builds(first: 1, orderBy: { direction: DESC }) { nodes { ...BuildFields } }
        recommended: builds(first: 1, orderBy: { direction: DESC }, filterBy: { channels: [RECOMMENDED] }) { nodes { ...BuildFields } }
      }
    }
  }
  ${JAVA_FIELDS}
  ${BUILD_FIELDS}
`

/** Uncached: two GraphQL requests. `null` when Sandrone does not know the project. Throws when Sandrone fails. */
export async function fetchProjectRelease(sandroneKey: string): Promise<ProjectRelease | null> {
  const { project } = await sandroneGraphql(RELEASE_PROJECT_QUERY, { key: sandroneKey, first: 100 })
  if (!project) return null

  const base = {
    project: { key: project.key, name: project.name, type: project.type, gitRepository: project.gitRepository ?? null },
    fetchedAt: new Date().toISOString()
  }

  const chosen = pickDefaultVersion(project.versions?.nodes ?? [])
  if (!chosen) return { ...base, version: null, latest: null, recommended: null }

  const result = await sandroneGraphql(RELEASE_BUILDS_QUERY, { project: sandroneKey, version: chosen.key })
  const detail = result.project?.version
  if (!detail) {
    // the version disappeared between the two requests
    return { ...base, version: { key: chosen.key, support: chosen.support, java: null }, latest: null, recommended: null }
  }

  const latest = detail.newest?.nodes[0] ?? null
  const recommended = detail.recommended?.nodes[0] ?? null
  return {
    ...base,
    version: { key: detail.key, support: detail.support, java: detail.java ?? detail.family?.java ?? null },
    latest,
    recommended: recommended && recommended.id !== latest?.id ? recommended : null
  }
}

const MAX_AGE = 300
const STALE_MAX_AGE = 86400

export const RELEASE_CACHE_NAME = 'sandrone-release'
const RELEASE_CACHE_GROUP = 'nitro/functions'

/**
 * Cached `fetchProjectRelease`: fresh for 5 minutes, then served stale while a background request refreshes it.
 * A failed refresh keeps the stale entry (Nitro logs the error and leaves storage untouched). Nitro itself never
 * expires an `swr` entry, so `validate` enforces `staleMaxAge`: an entry older than maxAge + staleMaxAge is treated
 * as missing and the caller waits for (and sees the failure of) a new request.
 */
// The first line must not contain a comma: Nitro's export scanner (mlly) would read the option keys that follow as
// extra exported names and auto-import `validate` from this file into unrelated modules.
export const getProjectRelease = defineCachedFunction(
  fetchProjectRelease,
  {
    name: RELEASE_CACHE_NAME,
    group: RELEASE_CACHE_GROUP,
    getKey: (sandroneKey: string) => sandroneKey,
    maxAge: MAX_AGE,
    swr: true,
    staleMaxAge: STALE_MAX_AGE,
    validate: entry => entry.value !== undefined && Date.now() - (entry.mtime ?? 0) <= (MAX_AGE + STALE_MAX_AGE) * 1000
  }
)

/**
 * Storage key (in `useStorage('cache')`) of a project's cached release. Observed in dev after one call:
 * `nitro:functions:sandrone-release:<key>.json` (Nitro builds `/cache:<group>:<name>:<key>.json` and the storage
 * layer normalises `/` to `:`, the `cache` mount strips its prefix).
 */
export function projectReleaseCacheKey(sandroneKey: string): string {
  return `${RELEASE_CACHE_GROUP.replaceAll('/', ':')}:${RELEASE_CACHE_NAME}:${sandroneKey}.json`
}

/** Drops the cached release so the next call refetches from Sandrone. */
export async function invalidateProjectRelease(sandroneKey: string): Promise<void> {
  await useStorage('cache').removeItem(projectReleaseCacheKey(sandroneKey))
}
