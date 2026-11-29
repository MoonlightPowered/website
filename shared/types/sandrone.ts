/*
 * Types for what the Sandrone catalogue API returns, copied from Sandrone UI (`projects/ui/app/types/api.ts`,
 * catalogue section) and checked against `projects/server/src/main/resources/graphql/schema.graphqls`.
 * Only the subset the website reads. Sandrone's project type is called `SandroneProjectType` here because the
 * registry already has a `ProjectType` (`server | plugin | mod`).
 *
 * `DateTime` values are ISO-8601 instants, `Date` values are `YYYY-MM-DD`.
 */

export const SANDRONE_PROJECT_TYPES = ['SERVER', 'PAPER_PLUGIN', 'FABRIC_MOD', 'IGNITE_MOD'] as const
export type SandroneProjectType = typeof SANDRONE_PROJECT_TYPES[number]

/** In ascending order of maturity. */
export const BUILD_CHANNELS = ['ALPHA', 'BETA', 'STABLE', 'RECOMMENDED'] as const
export type BuildChannel = typeof BUILD_CHANNELS[number]

export const SUPPORT_STATUSES = ['SUPPORTED', 'DEPRECATED', 'UNSUPPORTED'] as const
export type SupportStatus = typeof SUPPORT_STATUSES[number]

export type GitForge = 'GITHUB'

export interface PageInfo {
  startCursor: string | null
  endCursor: string | null
  hasPreviousPage: boolean
  hasNextPage: boolean
}

/** Relay connection; `first`/`last` are mandatory and at most 100. */
export interface Connection<T> {
  nodes: T[]
  pageInfo: PageInfo
  totalCount: number
}

export interface GitRepository {
  forge: GitForge
  /** `owner/repository` */
  name: string
  /** Web URL of the repository. */
  url: string
}

export interface JavaVersion {
  minimum: number
}

export interface JavaFlags {
  recommended: string[]
}

export interface Java {
  version: JavaVersion
  flags: JavaFlags
}

export interface Support {
  status: SupportStatus
  /** End of support (or since when unsupported); `null` when not set. */
  end: string | null
}

export interface Checksums {
  sha256: string
}

export interface Download {
  /** File name, e.g. `selenium-26.3-42.jar`. */
  name: string
  checksums: Checksums
  /** Bytes. */
  size: number
  /** Absolute download URL (Sandrone's storage). */
  url: string
}

export interface Commit {
  /** 40 hex characters. */
  sha: string
  message: string
  /** Link to the commit on the forge; `null` when the project has no repository. */
  url: string | null
}

export interface Build {
  id: string
  number: number
  createdAt: string
  channel: BuildChannel
  /** The artifact's own version (e.g. `26.3.build.1-alpha`); optional for SERVER projects. */
  artifactVersion: string | null
  /** Newest first, as published. */
  commits: Commit[]
  downloads: Download[]
}

/* Website API (server/api/downloads) -------------------------------------------------------------------------- */

/** `GET /api/downloads/<project>`: the latest build of the project's default version. */
export interface ProjectRelease {
  project: { key: string, name: string, type: SandroneProjectType, gitRepository: GitRepository | null }
  /** `null` when the project has no versions. */
  version: { key: string, support: Support, java: Java | null } | null
  /** Newest build of the default version; `null` without builds. */
  latest: Build | null
  /** Newest `RECOMMENDED` build; `null` when absent or identical to `latest`. */
  recommended: Build | null
  /** ISO instant of the Sandrone request that produced this value. */
  fetchedAt: string
}

/** One entry of `GET /api/downloads`, keyed by the registry (website) key. */
export type ReleaseSummary
  = | {
    key: string
    /** Default version key; `null` without versions or when the project is not in Sandrone's catalogue. */
    version: string | null
    build: { number: number, channel: BuildChannel, createdAt: string, artifactVersion: string | null } | null
  }
  | { key: string, error: true }
