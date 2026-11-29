/** Maven repository that hosts every Moonlight artifact. */
export const MOONLIGHT_REPOSITORY_URL = 'https://repo.moonlightpowered.com/releases'

export interface DependencyCoordinates {
  group: string
  artifact: string
  version: string
  /** Repository URL; defaults to {@link MOONLIGHT_REPOSITORY_URL}. */
  repository?: string
  /** Repository id/name used in the snippets. */
  repositoryName?: string
}

/**
 * Markdown for a `::code-group` with Gradle (Kotlin DSL), Gradle (Groovy DSL) and Maven snippets that add the
 * repository and a compile-only (`provided`) dependency. Rendered through `<MDC>` so it is highlighted like
 * every other code block in the docs.
 */
export function dependencyMarkdown(coordinates: DependencyCoordinates): string {
  const { group, artifact, version } = coordinates
  const repository = coordinates.repository ?? MOONLIGHT_REPOSITORY_URL
  const name = coordinates.repositoryName ?? 'moonlight'
  const notation = `${group}:${artifact}:${version}`

  const kotlin = [
    'repositories {',
    `    maven("${repository}") {`,
    `        name = "${name}"`,
    '    }',
    '}',
    '',
    'dependencies {',
    `    compileOnly("${notation}")`,
    '}'
  ]

  const groovy = [
    'repositories {',
    '    maven {',
    `        name = '${name}'`,
    `        url = '${repository}'`,
    '    }',
    '}',
    '',
    'dependencies {',
    `    compileOnly '${notation}'`,
    '}'
  ]

  const maven = [
    '<repositories>',
    '    <repository>',
    `        <id>${name}</id>`,
    `        <url>${repository}</url>`,
    '    </repository>',
    '</repositories>',
    '',
    '<dependencies>',
    '    <dependency>',
    `        <groupId>${group}</groupId>`,
    `        <artifactId>${artifact}</artifactId>`,
    `        <version>${version}</version>`,
    '        <scope>provided</scope>',
    '    </dependency>',
    '</dependencies>'
  ]

  const fence = (lang: string, label: string, lines: string[]) => ['```' + `${lang} [${label}]`, ...lines, '```'].join('\n')

  return [
    '::code-group',
    fence('kotlin', 'Gradle (Kotlin)', kotlin),
    '',
    fence('groovy', 'Gradle (Groovy)', groovy),
    '',
    fence('xml', 'Maven', maven),
    '::'
  ].join('\n')
}

/**
 * The value `LatestVersion`/`Dependency` show for a project: its default version key (`version`) or the latest
 * build's `artifactVersion` (`artifact`) from `GET /api/downloads`, else the fallback (Sandrone failed, the project
 * is unknown, has no versions or builds, or the build has no artifact version).
 */
export function releaseVersion(
  summaries: readonly ReleaseSummary[] | null | undefined,
  project: string,
  field: 'version' | 'artifact',
  fallback: string
): string {
  const summary = summaries?.find(entry => entry.key === project)
  if (!summary || 'error' in summary) return fallback
  const value = field === 'artifact' ? summary.build?.artifactVersion : summary.version
  return value || fallback
}
