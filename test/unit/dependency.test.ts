import { describe, expect, it } from 'vitest'
import type { ReleaseSummary } from '../../shared/types/sandrone'
import { dependencyMarkdown, MOONLIGHT_REPOSITORY_URL, releaseVersion } from '../../app/utils/dependency'

const coordinates = { group: 'com.moonlightpowered.selenium', artifact: 'selenium-api', version: '26.3.build.42-alpha' }

describe('dependencyMarkdown', () => {
  const markdown = dependencyMarkdown(coordinates)

  it('wraps three labelled fences in a code group', () => {
    expect(markdown.startsWith('::code-group\n')).toBe(true)
    expect(markdown.endsWith('\n::')).toBe(true)
    expect(markdown).toContain('```kotlin [Gradle (Kotlin)]')
    expect(markdown).toContain('```groovy [Gradle (Groovy)]')
    expect(markdown).toContain('```xml [Maven]')
  })

  it('fills in the repository and the version in every snippet', () => {
    expect(markdown.split(MOONLIGHT_REPOSITORY_URL)).toHaveLength(4)
    expect(markdown).toContain('compileOnly("com.moonlightpowered.selenium:selenium-api:26.3.build.42-alpha")')
    expect(markdown).toContain('compileOnly \'com.moonlightpowered.selenium:selenium-api:26.3.build.42-alpha\'')
    expect(markdown).toContain('<version>26.3.build.42-alpha</version>')
    expect(markdown).toContain('<scope>provided</scope>')
  })

  it('accepts another repository', () => {
    expect(dependencyMarkdown({ ...coordinates, repository: 'https://repo.example/x' })).not.toContain(MOONLIGHT_REPOSITORY_URL)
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
