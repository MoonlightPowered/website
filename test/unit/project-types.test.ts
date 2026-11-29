import { describe, expect, it } from 'vitest'
import { flattenProjects, groupProjects } from '../../app/utils/project-types'
import { carouselFits } from '../../app/utils/project-carousel'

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

describe('flattenProjects', () => {
  it('flattens in the order of the grouped view', () => {
    const list = flattenProjects([
      { ...base, key: 'm', name: 'Mod', type: 'mod' },
      { ...base, key: 'p', name: 'Plug', type: 'plugin' },
      { ...base, key: 'b', name: 'B', type: 'server', order: 2 },
      { ...base, key: 'c', name: 'C', type: 'server', order: 1 }
    ])
    expect(list.map(p => p.key)).toEqual(['c', 'b', 'p', 'm'])
    expect(flattenProjects(null)).toEqual([])
  })
})

describe('carouselFits', () => {
  it('fits while cards plus gaps are within the container', () => {
    expect(carouselFits(0, 304, 24, 100)).toBe(true)
    expect(carouselFits(1, 304, 24, 358)).toBe(true)
    expect(carouselFits(3, 304, 24, 960)).toBe(true)
    expect(carouselFits(4, 304, 24, 960)).toBe(false)
    expect(carouselFits(2, 304, 24, 358)).toBe(false)
  })
})
