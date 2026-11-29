import type { SupportStatus } from '../types/sandrone'

/*
 * Ordering of Minecraft version keys and the choice of the version a visitor is shown first. Copied from Sandrone UI
 * (`projects/ui/app/utils/versions.ts`) so the website picks the same default version as the build explorer.
 * The API returns versions in creation order, which is not release order, so they are sorted here.
 */

const SEGMENT = /\d+|\D+/g
/** What follows a release to make it a pre-release: `-pre1`, `-rc1`, ` Pre-Release 1`, `a`. */
const PRE_RELEASE = /^(?:-|\s|[a-z])/i

/**
 * Natural order of version keys: digit runs compare as numbers (`1.21.10` > `1.21.9`), other runs as text. A key that
 * continues past the other's end is newer (`1.21.1` > `1.21`) unless the rest is a pre-release suffix
 * (`1.21-pre1`, `1.21 RC1` < `1.21`). Ascending.
 */
export function compareVersionKeys(a: string, b: string): number {
  const left = a.match(SEGMENT) ?? []
  const right = b.match(SEGMENT) ?? []
  for (let index = 0; index < Math.max(left.length, right.length); index++) {
    const x = left[index]
    const y = right[index]
    if (x === undefined) return PRE_RELEASE.test(y!) ? 1 : -1
    if (y === undefined) return PRE_RELEASE.test(x) ? -1 : 1
    const numeric = /^\d/.test(x) && /^\d/.test(y)
    const difference = numeric ? Number(x) - Number(y) : x.localeCompare(y)
    if (difference !== 0) return Math.sign(difference)
  }
  return 0
}

/** Newest version key first. */
export function sortVersionsDescending<T extends { key: string }>(versions: readonly T[]): T[] {
  return [...versions].sort((a, b) => compareVersionKeys(b.key, a.key))
}

const SUPPORT_RANK: Record<SupportStatus, number> = { SUPPORTED: 0, DEPRECATED: 1, UNSUPPORTED: 2 }

/**
 * The version to show by default: the newest one that has builds, preferring supported over deprecated over
 * unsupported versions; without any builds anywhere, the newest version. `builds.totalCount` must be selected.
 */
export function pickDefaultVersion<T extends { key: string, support: { status: SupportStatus }, builds?: { totalCount: number } | null }>(
  versions: readonly T[]
): T | undefined {
  const withBuilds = versions.filter(version => (version.builds?.totalCount ?? 0) > 0)
  const pool = withBuilds.length ? withBuilds : versions
  return [...pool].sort((a, b) =>
    SUPPORT_RANK[a.support.status] - SUPPORT_RANK[b.support.status] || compareVersionKeys(b.key, a.key))[0]
}
