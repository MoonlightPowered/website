export type ProjectType = 'server' | 'plugin' | 'mod'
export type ProjectStatus = 'alpha' | 'beta' | 'stable' | 'eol'

export type ProjectColor = 'primary' | 'secondary' | 'neutral' | 'error' | 'warning' | 'success' | 'info'

export interface ProjectJavadoc {
  label: string
  /** Appended to the configured javadocs base URL. */
  path?: string
  /** Absolute URL; wins over `path`. */
  url?: string
}

export interface ProjectNotice {
  color?: ProjectColor
  title: string
  description: string
}

export interface ProjectFeature {
  icon: string
  title: string
  description: string
}

export interface Project {
  key: string
  name: string
  type: ProjectType
  platform?: string
  order?: number
  status: ProjectStatus
  tagline: string
  description: string
  logo?: string
  repository?: string
  /** Project key in Sandrone; omitted when the project has no builds there. */
  sandrone?: string
  docs?: boolean
  javadocs?: ProjectJavadoc[]
  notice?: ProjectNotice
  hero?: { headline?: string }
  features?: ProjectFeature[]
  seo?: { title?: string, description?: string }
}
