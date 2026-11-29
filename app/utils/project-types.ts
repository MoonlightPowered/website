export interface ProjectTypeMeta {
  /** Group heading, e.g. "Server software". */
  label: string
  /** Singular name for badges, e.g. "Server". */
  singular: string
  icon: string
}

export interface ProjectStatusMeta {
  label: string
  color: 'primary' | 'secondary' | 'neutral' | 'error' | 'warning' | 'success' | 'info'
}

export interface ProjectGroup {
  type: ProjectType
  meta: ProjectTypeMeta
  projects: Project[]
}

export const PROJECT_TYPE_META: Record<ProjectType, ProjectTypeMeta> = {
  server: { label: 'Server software', singular: 'Server', icon: 'i-mdi-server' },
  plugin: { label: 'Plugins', singular: 'Plugin', icon: 'i-mdi-puzzle' },
  mod: { label: 'Mods', singular: 'Mod', icon: 'i-mdi-cube-outline' }
}

export const PROJECT_STATUS_META: Record<ProjectStatus, ProjectStatusMeta> = {
  alpha: { label: 'Alpha', color: 'warning' },
  beta: { label: 'Beta', color: 'info' },
  stable: { label: 'Stable', color: 'success' },
  eol: { label: 'End of life', color: 'neutral' }
}

/** Display order of the type groups. */
export const PROJECT_TYPE_ORDER: ProjectType[] = ['server', 'plugin', 'mod']

/** Groups projects by type (empty groups omitted); projects sorted by `order`, then name. */
export function groupProjects(projects: readonly Project[] | null | undefined): ProjectGroup[] {
  const list = projects ?? []
  return PROJECT_TYPE_ORDER
    .map(type => ({
      type,
      meta: PROJECT_TYPE_META[type],
      projects: list
        .filter(p => p.type === type)
        .sort((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER) || a.name.localeCompare(b.name))
    }))
    .filter(group => group.projects.length > 0)
}

/** Resolves a javadocs entry to an absolute URL: `url` wins, otherwise `path` is appended to the base. */
export function resolveJavadocUrl(entry: ProjectJavadoc, baseUrl: string): string {
  if (entry.url) return entry.url
  return `${baseUrl.replace(/\/+$/, '')}/${(entry.path ?? '').replace(/^\/+/, '')}`
}
