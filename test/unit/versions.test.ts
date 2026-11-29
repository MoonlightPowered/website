import { describe, expect, it } from 'vitest'
import { compareVersionKeys, pickDefaultVersion, sortVersionsDescending } from '../../shared/utils/versions'
import type { SupportStatus } from '../../shared/types/sandrone'

function version(key: string, builds: number, status: SupportStatus = 'SUPPORTED') {
  return { key, support: { status }, builds: { totalCount: builds } }
}

describe('compareVersionKeys', () => {
  it('compares digit runs numerically', () => {
    expect(compareVersionKeys('1.21.10', '1.21.9')).toBe(1)
    expect(compareVersionKeys('1.21.9', '1.21.10')).toBe(-1)
  })

  it('orders a release after its pre-releases', () => {
    expect(compareVersionKeys('1.21', '1.21-pre1')).toBe(1)
    expect(compareVersionKeys('1.21-pre1', '1.21')).toBe(-1)
    expect(compareVersionKeys('1.21 RC1', '1.21')).toBe(-1)
  })

  it('orders a longer release key after its prefix', () => {
    expect(compareVersionKeys('1.21.1', '1.21')).toBe(1)
  })

  it('orders the new year-based scheme after 1.x', () => {
    expect(compareVersionKeys('26.3', '1.21.11')).toBe(1)
  })

  it('treats equal keys as equal', () => {
    expect(compareVersionKeys('26.3', '26.3')).toBe(0)
  })

  it('sorts descending', () => {
    expect(sortVersionsDescending([{ key: '1.21.9' }, { key: '26.3' }, { key: '1.21.10' }, { key: '1.21-pre1' }, { key: '1.21' }]).map(v => v.key))
      .toEqual(['26.3', '1.21.10', '1.21.9', '1.21', '1.21-pre1'])
  })
})

describe('pickDefaultVersion', () => {
  it('picks the newest version with builds', () => {
    expect(pickDefaultVersion([version('26.4', 0), version('26.3', 5), version('1.21.11', 9)])?.key).toBe('26.3')
  })

  it('prefers supported over deprecated over unsupported', () => {
    expect(pickDefaultVersion([version('26.3', 2, 'DEPRECATED'), version('1.21.11', 3)])?.key).toBe('1.21.11')
    expect(pickDefaultVersion([version('26.3', 2, 'UNSUPPORTED'), version('1.21.11', 3, 'DEPRECATED')])?.key).toBe('1.21.11')
  })

  it('falls back to the newest version when nothing has builds', () => {
    expect(pickDefaultVersion([version('1.21.11', 0), version('26.3', 0)])?.key).toBe('26.3')
  })

  it('returns undefined without versions', () => {
    expect(pickDefaultVersion([])).toBeUndefined()
  })
})
