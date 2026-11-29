import { describe, expect, it } from 'vitest'
import { groupProjects } from '../../app/utils/project-types'

const base = { status: 'alpha', tagline: 't', description: 'd' } as const

describe('groupProjects', () => {
  it('groups by type in fixed order and sorts by order then name', () => {
    const groups = groupProjects([
      { ...base, key: 'p', name: 'Plug', type: 'plugin' },
      { ...base, key: 'b', name: 'B', type: 'server', order: 2 },
      { ...base, key: 'a', name: 'A', type: 'server', order: 2 },
      { ...base, key: 'c', name: 'C', type: 'server', order: 1 }
    ])
    expect(groups.map(g => g.type)).toEqual(['server', 'plugin'])
    expect(groups[0]!.projects.map(p => p.key)).toEqual(['c', 'a', 'b'])
    expect(groups[1]!.meta.label).toBe('Plugins')
  })
})
