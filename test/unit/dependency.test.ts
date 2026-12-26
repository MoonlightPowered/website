import { describe, expect, it } from 'vitest'
import type { ReleaseSummary } from '../../shared/types/sandrone'
import { buildPrefix, dependencyMarkdown, MOONLIGHT_REPOSITORY_URL, releaseVersion } from '../../app/utils/dependency'

const coordinates = { group: 'com.moonlightpowered.selenium', artifact: 'selenium-api', version: '26.3.build.42-alpha' }

describe('buildPrefix', () => {
  it('cuts the build number and channel', () => {
    expect(buildPrefix('26.4.1.build.12-alpha')).toBe('26.4.1.build')
    expect(buildPrefix('26.3.build.42')).toBe('26.3.build')
    expect(buildPrefix('1.2.0')).toBeNull()
  })
})

describe('dependencyMarkdown', () => {
  const markdown = dependencyMarkdown(coordinates)

  it('wraps three labelled fences in a code group', () => {
    expect(markdown.startsWith('::code-group\n')).toBe(true)
    expect(markdown.endsWith('\n::')).toBe(true)
    expect(markdown).toContain('```kotlin [Gradle (Kotlin)]')
    expect(markdown).toContain('```groovy [Gradle (Groovy)]')
    expect(markdown).toContain('```xml [Maven]')
  })

  it('fills in the repository and the newest build of the version in every snippet', () => {
    expect(markdown.split(MOONLIGHT_REPOSITORY_URL)).toHaveLength(4)
    expect(markdown).toContain('compileOnly("com.moonlightpowered.selenium:selenium-api:26.3.build.+")')
    expect(markdown).toContain('compileOnly \'com.moonlightpowered.selenium:selenium-api:26.3.build.+\'')
    expect(markdown).toContain('<version>[26.3.build,)</version>')
    expect(markdown).toContain('<scope>provided</scope>')
  })

  it('keeps a version without a build part as it is', () => {
    const plain = dependencyMarkdown({ ...coordinates, version: '1.2.0' })
    expect(plain).toContain('selenium-api:1.2.0")')
    expect(plain).toContain('<version>1.2.0</version>')
  })

  it('accepts another repository', () => {
    expect(dependencyMarkdown({ ...coordinates, repository: 'https://repo.example/x' })).not.toContain(MOONLIGHT_REPOSITORY_URL)
  })

  it('leaves the repository out with dependencyOnly', () => {
    const dependencyOnly = dependencyMarkdown({ ...coordinates, dependencyOnly: true })
    expect(dependencyOnly).not.toContain(MOONLIGHT_REPOSITORY_URL)
    expect(dependencyOnly).not.toContain('repositories')
    expect(dependencyOnly).toContain('```kotlin [Gradle (Kotlin)]\ndependencies {')
    expect(dependencyOnly).toContain('<scope>provided</scope>')
  })
})

describe('releaseVersion', () => {
  const summaries = [
    { key: 'selenium', version: '26.3', build: { number: 42, channel: 'ALPHA', createdAt: '2026-11-01T00:00:00Z', artifactVersion: '26.3.build.42-alpha' } },
    { key: 'down', error: true },
    { key: 'empty', version: null, build: null },
    { key: 'noartifact', version: '1.0', build: { number: 1, channel: 'STABLE', createdAt: '2026-11-01T00:00:00Z', artifactVersion: null } }
  ] as ReleaseSummary[]

  it('reads the version key or the artifact version', () => {
    expect(releaseVersion(summaries, 'selenium', 'version', 'x')).toBe('26.3')
    expect(releaseVersion(summaries, 'selenium', 'artifact', 'x')).toBe('26.3.build.42-alpha')
  })

  it('falls back when Sandrone failed, the project is missing or the field is empty', () => {
    expect(releaseVersion(null, 'selenium', 'artifact', '26.3.build.1-alpha')).toBe('26.3.build.1-alpha')
    expect(releaseVersion([], 'selenium', 'artifact', 'fb')).toBe('fb')
    expect(releaseVersion(summaries, 'down', 'version', 'fb')).toBe('fb')
    expect(releaseVersion(summaries, 'empty', 'version', 'fb')).toBe('fb')
    expect(releaseVersion(summaries, 'noartifact', 'artifact', 'fb')).toBe('fb')
    expect(releaseVersion(summaries, 'noartifact', 'version', 'fb')).toBe('1.0')
  })
})
