import { describe, expect, it } from 'vitest'
import { javadocRoot, resolveJavadocLink } from '../../app/utils/javadoc'
import { javadocsEnabled } from '../../shared/utils/javadocs-enabled'

const base = 'https://repo.example/javadoc/releases'
const selenium = {
  key: 'selenium',
  javadocs: [{ label: 'Selenium API', path: 'com/moonlightpowered/selenium/selenium-api/latest' }]
}
const external = { key: 'ext', javadocs: [{ label: 'Ext', url: 'https://docs.example/ext/', path: 'ignored' }] }
const none = { key: 'none' }
const projects = [selenium, external, none]
const root = `${base}/com/moonlightpowered/selenium/selenium-api/latest`

describe('javadocRoot', () => {
  it('appends path to the base, tolerating slashes', () => {
    expect(javadocRoot(selenium, `${base}/`)).toBe(root)
    expect(javadocRoot({ javadocs: [{ label: 'x', path: '/a/b' }] }, 'https://h/j/')).toBe('https://h/j/a/b')
  })

  it('lets an absolute url win and picks the requested entry', () => {
    expect(javadocRoot(external, base)).toBe('https://docs.example/ext/')
    const two = { javadocs: [{ label: 'a', path: 'a' }, { label: 'b', path: 'b' }] }
    expect(javadocRoot(two, base)).toBe(`${base}/a`)
    expect(javadocRoot(two, base, two.javadocs[1])).toBe(`${base}/b`)
  })

  it('returns null without entries', () => {
    expect(javadocRoot(none, base)).toBeNull()
  })
})

describe('resolveJavadocLink', () => {
  it('resolves a class', () => {
    expect(resolveJavadocLink('jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile', projects, base))
      .toBe(`${root}/com/moonlightpowered/selenium/combat/CombatProfile.html`)
  })

  it('turns $ into a dot for inner classes', () => {
    expect(resolveJavadocLink('jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile$Builder', projects, base))
      .toBe(`${root}/com/moonlightpowered/selenium/combat/CombatProfile.Builder.html`)
  })

  it('keeps the member anchor', () => {
    expect(resolveJavadocLink('jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#key()', projects, base))
      .toBe(`${root}/com/moonlightpowered/selenium/combat/CombatProfile.html#key()`)
  })

  it('resolves Paper classes served from the same jar', () => {
    expect(resolveJavadocLink('jd:selenium:org.bukkit.entity.LivingEntity#getCombatProfile()', projects, base))
      .toBe(`${root}/org/bukkit/entity/LivingEntity.html#getCombatProfile()`)
  })

  it('resolves the project root alone', () => {
    expect(resolveJavadocLink('jd:selenium', projects, base)).toBe(root)
  })

  it('uses an absolute url entry', () => {
    expect(resolveJavadocLink('jd:ext:a.B', projects, base)).toBe('https://docs.example/ext/a/B.html')
  })

  it('returns null for unknown projects, projects without javadocs and other schemes', () => {
    expect(resolveJavadocLink('jd:nope:a.B', projects, base)).toBeNull()
    expect(resolveJavadocLink('jd:none:a.B', projects, base)).toBeNull()
    expect(resolveJavadocLink('https://example.com', projects, base)).toBeNull()
    expect(resolveJavadocLink('jd:selenium:a.B', null, base)).toBeNull()
  })
})

describe('javadocs disabled (empty base url)', () => {
  it('javadocsEnabled is true only for a non-blank url', () => {
    expect(javadocsEnabled(base)).toBe(true)
    expect(javadocsEnabled('')).toBe(false)
    expect(javadocsEnabled('   ')).toBe(false)
    expect(javadocsEnabled(undefined)).toBe(false)
    expect(javadocsEnabled(null)).toBe(false)
  })

  it('javadocRoot is null for path and absolute url entries alike', () => {
    expect(javadocRoot(selenium, '')).toBeNull()
    expect(javadocRoot(external, '')).toBeNull()
    expect(javadocRoot(external, '  ')).toBeNull()
  })

  it('resolveJavadocLink resolves nothing', () => {
    expect(resolveJavadocLink('jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#key()', projects, '')).toBeNull()
    expect(resolveJavadocLink('jd:selenium', projects, '')).toBeNull()
    expect(resolveJavadocLink('jd:ext:a.B', projects, '')).toBeNull()
  })
})
