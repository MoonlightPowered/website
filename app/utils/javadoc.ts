import { joinURL } from 'ufo'
import { javadocsEnabled } from '../../shared/utils/javadocs-enabled'

/**
 * Root URL of one javadocs entry of a project. An absolute `url` wins, otherwise `path`
 * is appended to `baseUrl`. Defaults to the project's first entry; `null` when it has none, and always `null`
 * while javadocs are disabled (empty `baseUrl`), absolute `url` entries included: the switch is global.
 */
export function javadocRoot(
  project: Pick<Project, 'javadocs'>,
  baseUrl: string,
  entry: ProjectJavadoc | undefined = project.javadocs?.[0]
): string | null {
  if (!javadocsEnabled(baseUrl) || !entry) return null
  if (entry.url) return entry.url
  if (!entry.path) return null
  return joinURL(baseUrl, entry.path)
}

/**
 * Resolves `jd:<project>[:<fully.qualified.Class[$Inner]>[#member]]` to an absolute URL.
 * Returns `null` for anything that is not a `jd:` link, an unknown project, or a project
 * without javadocs, and always while javadocs are disabled (empty `baseUrl`).
 */
export function resolveJavadocLink(
  href: string,
  projects: readonly Pick<Project, 'key' | 'javadocs'>[] | null | undefined,
  baseUrl: string
): string | null {
  if (!javadocsEnabled(baseUrl) || !href.startsWith('jd:')) return null

  const hashIndex = href.indexOf('#')
  const member = hashIndex === -1 ? '' : href.slice(hashIndex + 1)
  const reference = href.slice(3, hashIndex === -1 ? undefined : hashIndex)

  const colonIndex = reference.indexOf(':')
  const key = colonIndex === -1 ? reference : reference.slice(0, colonIndex)
  const className = colonIndex === -1 ? '' : reference.slice(colonIndex + 1)

  const project = projects?.find(p => p.key === key)
  if (!project) return null
  const root = javadocRoot(project, baseUrl)
  if (!root) return null
  if (!className) return root

  const page = `${className.replaceAll('.', '/').replaceAll('$', '.')}.html`
  // `$` became `.` after the slash conversion, so inner classes end up as `Outer.Inner.html`.
  const url = joinURL(root, page)
  return member ? `${url}#${member}` : url
}
