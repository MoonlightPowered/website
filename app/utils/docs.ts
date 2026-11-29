import type { ContentNavigationItem } from '@nuxt/content'

/** URL prefix of every documentation page. */
export const DOCS_ROOT = '/docs'

/** Path of a project's documentation home, e.g. `/docs/selenium`. */
export function docsProjectPath(projectKey: string): string {
  return `${DOCS_ROOT}/${projectKey}`
}

/** True when `path` is the project's docs home or a page below it. */
export function isInDocsProject(path: string | null | undefined, projectKey: string): boolean {
  if (!path) return false
  const root = docsProjectPath(projectKey)
  return path === root || path.startsWith(`${root}/`)
}

/** Project key of a docs path (`/docs/selenium/dev/api` → `selenium`), or `null` outside a project. */
export function docsProjectKey(path: string): string | null {
  const match = /^\/docs\/([^/]+)/.exec(path)
  return match?.[1] ?? null
}

/** Depth-first search for the navigation node with exactly this path. */
export function findNavigationNode(
  navigation: readonly ContentNavigationItem[] | null | undefined,
  path: string
): ContentNavigationItem | undefined {
  for (const node of navigation ?? []) {
    if (node.path === path && node.children) return node
    const found = findNavigationNode(node.children, path)
    if (found) return found
  }
  return undefined
}

/**
 * The project folders of the docs navigation. `queryCollectionNavigation('docs')` returns a
 * single `/docs` root (from the `content/docs/` folder) whose children are the projects.
 */
export function docsProjectNodes(navigation: readonly ContentNavigationItem[] | null | undefined): ContentNavigationItem[] {
  return findNavigationNode(navigation, DOCS_ROOT)?.children ?? []
}

/** The sidebar tree of one project: the children of its `/docs/<key>` folder node. */
export function projectNavigation(
  navigation: readonly ContentNavigationItem[] | null | undefined,
  projectKey: string
): ContentNavigationItem[] {
  return findNavigationNode(navigation, docsProjectPath(projectKey))?.children ?? []
}

/**
 * Keeps previous/next links inside one project: a neighbour from another project becomes `null`,
 * so `UContentSurround` shows nothing on that side. Positions are kept (`[previous, next]`).
 */
export function filterProjectSurround<T extends { path?: string } | null | undefined>(
  surround: readonly T[] | null | undefined,
  projectKey: string
): (T | null)[] {
  return (surround ?? []).map(item => (item && isInDocsProject(item.path, projectKey) ? item : null))
}

/**
 * Marks every link of a navigation tree as `exact`. All docs pages share one catch-all route, so Vue Router's
 * non-exact `isActive` would highlight the project home (`/docs/<key>`) on every page of the project.
 */
export function withExactLinks(items: readonly ContentNavigationItem[]): ContentNavigationItem[] {
  return items.map(item => ({
    ...item,
    exact: true,
    ...(item.children ? { children: withExactLinks(item.children) } : {})
  }))
}

/** Sidebar label of a section's own page. */
export const SECTION_INDEX_TITLE = 'Overview'

/**
 * A folder with an `index.md` becomes a group node whose first child is that page, with the same path. `UContentNavigation`
 * renders a group as a toggle without a link, so the page stays reachable only through that child; it is labelled
 * "Overview" so the section name is not listed twice in a row.
 */
export function labelSectionIndexes(items: readonly ContentNavigationItem[]): ContentNavigationItem[] {
  return items.map((item) => {
    if (!item.children) return item
    const children = labelSectionIndexes(item.children).map((child, i) =>
      i === 0 && child.path === item.path && !child.children ? { ...child, title: SECTION_INDEX_TITLE } : child
    )
    return { ...item, children }
  })
}
